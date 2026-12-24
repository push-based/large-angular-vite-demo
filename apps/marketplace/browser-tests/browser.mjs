/**
 * A real browser, driven over its own protocol, so the repository needs no
 * package for it. Uses `CHROME`, or the Chrome that is installed.
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

export const CHROME = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((path) => path && existsSync(path));

export async function openBrowser(flags = []) {
  const profile = mkdtempSync(join(tmpdir(), 'marketplace-'));
  const chrome = spawn(
    CHROME,
    [
      '--headless',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--hide-scrollbars',
      ...flags,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  const { host } = new URL(await addressIn(chrome.stderr));
  const tabs = await (await fetch(`http://${host}/json`)).json();
  const tab = await connect(
    tabs.find(({ type }) => type === 'page').webSocketDebuggerUrl,
  );
  await tab.send('Page.enable');

  return {
    resize: (width, height) =>
      tab.send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: false,
      }),
    /** Opens a page, and waits until it asks for nothing and stops growing. */
    async open(url) {
      await tab.send('Page.navigate', { url });
      let before;
      for (let calm = 0, tries = 0; calm < 4 && tries < 80; tries++) {
        await sleep(150);
        const now = await tab
          .evaluate(
            `document.readyState + document.documentElement.scrollHeight + '/' + performance.getEntriesByType('resource').length`,
          )
          .catch(() => undefined);
        calm = now?.startsWith('complete') && now === before ? calm + 1 : 0;
        before = now;
      }
    },
    evaluate: tab.evaluate,
    /** Anything else of https://chromedevtools.github.io/devtools-protocol */
    send: tab.send,
    screenshot: async (params = {}) =>
      Buffer.from(
        (await tab.send('Page.captureScreenshot', params)).data,
        'base64',
      ),
    async close() {
      tab.close();
      chrome.kill();
      await once(chrome, 'exit');
      rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}

async function addressIn(output) {
  let written = '';
  for await (const chunk of output) {
    written += chunk;
    const [address] = written.match(/ws:\/\/\S+/) ?? [];
    if (address) return address;
  }
  throw new Error(`Chrome didn't start: ${written}`);
}

async function connect(address) {
  const socket = new WebSocket(address);
  await once(socket, 'open');
  const waiting = new Map();
  let last = 0;
  socket.addEventListener('message', ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    const answer = waiting.get(id);
    waiting.delete(id);
    if (error) answer?.reject(new Error(error.message));
    else answer?.resolve(result);
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      waiting.set(++last, { resolve, reject });
      socket.send(JSON.stringify({ id: last, method, params }));
    });
  return {
    send,
    close: () => socket.close(),
    async evaluate(expression) {
      const { result, exceptionDetails } = await send('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (exceptionDetails)
        throw new Error(exceptionDetails.exception?.description);
      return result.value;
    },
  };
}
