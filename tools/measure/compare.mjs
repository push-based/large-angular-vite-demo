/**
 * Compares the setup from before with Vite and vite-plugin-ngp: what a developer
 * and CI wait for, in a real Chrome, and the memory it takes. Both compile the
 * same sources. `serve-legacy`, `build-legacy` and `test-legacy` are from before.
 *
 *   npm run compare                              everything, 5 rounds
 *   npm run compare -- serve --rounds=3
 *   npm run compare -- one                       a single test file, and watching it
 *   npm run compare -- test --projects=design-system,account
 *   npm run compare -- build --only=legacy       the baseline by itself
 *   npm run compare -- suite --part=2/8          every test once, or a part of it
 *   npm run compare -- incremental               every library first, then the app
 *   npm run compare -- test --variants=legacy,jsdom,vmForks
 *                                                ways to run the tests with Vite
 *   npm run compare -- report results/*.json     one table from several runs
 *
 * The two take turns, and swap who goes first every round, so a slow moment of
 * the machine lands on both. It empties caches and edits a template (and puts it
 * back), so run it with nothing else going on. Results go to `tmp/compare`.
 */
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { availableParallelism, cpus, totalmem } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { stripVTControlCharacters } from 'node:util';
import { gzipSync } from 'node:zlib';
import { startServer } from '../../apps/marketplace/built-server.mjs';
import { startProxy } from './proxy.mjs';
import {
  CHROME,
  openBrowser,
} from '../../apps/marketplace/browser-tests/browser.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const folder = join(root, 'tmp/compare');
const args = process.argv.slice(2);
const option = (name, fallback) =>
  args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3) ??
  fallback;
const rounds = Number(option('rounds', 5));
/** Where to start counting, for rounds that are spread over machines. */
const firstRound = Number(option('first-round', 1));
const edits = Number(option('edits', 5));
const projects = option('projects', 'design-system,account,purchase');
const only = option('only');
const parallel = option('parallel', 3);
const part = option('part', '1/1');
const wanted = args.filter((arg) => !arg.startsWith('--'));

const PAGE = 'http://localhost:4200/solestead';
const TITLE = 'Sneakers, checked by hand';
/** Another page, that nobody has opened yet: Vite compiles it only then. */
const SECOND_PAGE = {
  link: 'a.search-link',
  path: '/solestead/search/results',
  title: 'Everything there is',
};

const HEADER = 'libs/shell/market/src/lib/market-header/market-header';
/**
 * What somebody changes, all of it on that page. `isShown` is asked in the page,
 * and has to hold only after this very edit.
 */
const EDITS = {
  template: {
    file: `${HEADER}.html`,
    edit: (code, mark) => `<i data-mark="${mark}"></i>${code}`,
    isShown: (mark) => `document.querySelector('[data-mark="${mark}"]')`,
  },
  styles: {
    file: `${HEADER}.scss`,
    edit: (code, mark) => `${code}\n:host { --mark: ${mark}; }\n`,
    isShown: (mark) =>
      `getComputedStyle(document.querySelector('mkt-market-header')).getPropertyValue('--mark').trim() === '${mark}'`,
  },
  class: {
    file: `${HEADER}.ts`,
    edit: (code, mark) =>
      code.replace(
        'export class MarketHeader {',
        `$&\n  protected readonly mark = Object.assign(globalThis, { mark: '${mark}' });`,
      ),
    isShown: (mark) => `window.mark === '${mark}'`,
  },
  /** Nearly every component of the app has one of these below it. */
  'shared component': {
    file: 'libs/design-system/icon/src/lib/icon/icon.ts',
    edit: (code, mark) => code.replace('<svg ', `$&data-mark="${mark}" `),
    isShown: (mark) => `document.querySelector('svg[data-mark="${mark}"]')`,
  },
};

/** One test file, and the component it is about. */
const TESTED = {
  project: 'design-system',
  root: 'libs/design-system',
  spec: 'button/src/lib/button/button.spec.ts',
  file: 'libs/design-system/button/src/lib/button/button.ts',
};
const DIST = join(root, 'dist/apps/marketplace');

/** Everything that either of them keeps from one run to the next. */
const CACHES = [
  '.angular',
  'node_modules/.vite',
  'node_modules/.cache',
  'node_modules/.vitest-cache',
  'dist',
];
const legacy = {
  name: 'Legacy (Angular CLI)',
  id: 'legacy',
  suffix: '-legacy',
  server: 'server.mjs',
};
const vite = {
  name: 'Vite + ngp',
  id: 'vite',
  suffix: '',
  server: 'server.js',
};
/** Those in vitest.variants.mts, for the scenarios with tests. `vite` is the target as it is. */
const tools =
  option('variants')
    ?.split(',')
    .map(
      (id) =>
        [legacy, vite].find((target) => target.id === id) ?? {
          name: `Vite + ngp, ${id}`,
          id,
          suffix: '',
          variant: id,
        },
    ) ?? [legacy, vite].filter(({ id }) => !only || id === only);

/** These take long, so only when asked for. */
const LONG = ['suite', 'incremental'];

/** Longer than anything here should take, so what hangs doesn't hold up the rest. */
const LIMIT = 45 * 60_000;
/** Runs in the page. `ngh` is what the server leaves for Angular to take over. */
const IS_READY = `Boolean(document.querySelector('h1')?.textContent.includes('${TITLE}') && !document.querySelector('[ngh]'))`;
/** What each keeps on the disk, so that the next start is faster. */
const KEPT = {
  '.angular': 'the cache of the CLI',
  'node_modules/.vite': 'the cache of Vite',
};
const results = [];
const failures = [];
const running = new Set();
for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => {
    for (const { stop } of running) stop();
    process.exit(1);
  });

const NX = join(root, 'node_modules/nx/dist/bin/nx.js');
const VITEST = join(root, 'node_modules/vitest/vitest.mjs');
const SHARD = join(root, 'tools/ci/shard.mjs');

const scenarios = {
  /** From the command to a page that answers clicks, and from saving a template to seeing it. */
  async serve(turns) {
    for (const tool of turns) {
      await attempt(tool, 'dev server', async () => {
        await session(tool, 'cold');
        await session(tool, 'restart', edits);
      });
    }
  },

  /** Also what it makes: how much of it visitors download, and how fast that shows. */
  async build(turns) {
    for (const tool of turns) {
      await attempt(tool, 'production build', async () => {
        const command = [NX, `build${tool.suffix}`, 'marketplace'];
        const build = async (what) => {
          rmSync(join(root, 'dist'), { recursive: true, force: true });
          record(tool, `production build, ${what}`, await done(tool, command));
        };
        await build('cold');
        record(tool, 'production build', sizesOf(join(DIST, 'browser')));
        await visit(tool);
        await build('nothing changed');
        const { file, edit } = EDITS.template;
        await withEdits([file], async ([original]) => {
          writeFileSync(join(root, file), edit(original, 'built'));
          await build('after an edit');
        });
      });
    }
  },

  /** What somebody waits for who works on one component and its tests. */
  async one(turns) {
    const { project, root: folderOf, spec, file } = TESTED;
    for (const tool of turns) {
      await attempt(tool, 'one test file', async () => {
        const command = [NX, `test${tool.suffix}`, project];
        const isLegacy = tool.id === 'legacy';
        command.push(isLegacy ? `--include=${spec}` : `--args=${spec}`);
        record(tool, 'one test file, cold', await done(tool, command));
        for (let count = 0; count < 3; count++)
          record(tool, 'one test file, again', await done(tool, command));

        const watching = isLegacy
          ? run(tool, [...command, '--watch', '--outputStyle=stream'])
          : run(tool, [VITEST, '--watch', spec], {
              TEST_PROJECT: folderOf,
            });
        const passed = () =>
          stripVTControlCharacters(watching.saidAll().toString()).match(
            /Tests\s+\d+ passed/g,
          )?.length;
        try {
          await until(() => passed() === 1, watching);
          await withEdits([file], async ([original]) => {
            for (let count = 1; count <= edits; count++) {
              await sleep(2000);
              const since = watching.mark();
              writeFileSync(
                join(root, file),
                `${original}\nexport const edited = ${count};\n`,
              );
              await until(() => passed() === count + 1, watching);
              record(tool, 'one test file, after an edit', since());
            }
          });
        } finally {
          await watching.stop();
        }
      });
    }
  },

  async test(turns) {
    for (const tool of turns) {
      await attempt(tool, 'tests', async () => {
        const command = [NX, 'run-many', '-t', `test${tool.suffix}`];
        command.push('-p', projects, `--parallel=${parallel}`);
        record(tool, 'tests, cold', await done(tool, command));
        record(tool, 'tests, again', await done(tool, command));
      });
    }
  },

  /** The parts are those of tools/ci/shard.mjs. */
  async suite(turns) {
    for (const tool of turns) {
      await attempt(tool, `whole suite, part ${part}`, async () => {
        const command = [SHARD, `test${tool.suffix}`, part];
        command.push(`--parallel=${parallel}`);
        const values = await done(tool, command);
        record(tool, `whole suite, part ${part}`, {
          ...values,
          part,
          round: firstRound,
        });
      });
    }
  },

  /** Only the CLI builds the app from its built libraries, so nobody takes turns. */
  async incremental() {
    const what = 'production build, libraries first';
    await attempt(legacy, what, async () => {
      const command = [NX, 'build-legacy-incremental', 'marketplace'];
      command.push(`--parallel=${parallel}`);
      record(legacy, what, await done(legacy, command));
    });
  },
};

if (wanted[0] === 'report') {
  report(wanted.slice(1).map((file) => JSON.parse(readFileSync(file, 'utf8'))));
} else {
  await measure();
}

async function measure() {
  const unknown = wanted.filter((name) => !scenarios[name]);
  if (unknown.length)
    fail(`There is no ${unknown}. Try ${Object.keys(scenarios)}.`);
  if (!CHROME) fail('This needs a Chrome: set CHROME to its path.');
  // The CLI keeps its cache in the main checkout then, where we don't empty it.
  if (statSync(join(root, '.git')).isFile())
    fail('Git worktrees share the cache of the CLI. Measure in a clone.');
  try {
    for (let round = firstRound; round < firstRound + rounds; round++) {
      const first = (round - 1) % tools.length;
      const turns = [...tools.slice(first), ...tools.slice(0, first)];
      for (const [name, scenario] of Object.entries(scenarios)) {
        if (wanted.length ? wanted.includes(name) : !LONG.includes(name))
          await scenario(turns);
      }
    }
  } finally {
    // What was measured before something failed still counts.
    if (results.length) save();
  }
  if (failures.length) process.exitCode = 1;
}

/** Starts from nothing. When one of them fails, the other still gets its turn. */
async function attempt(tool, what, task) {
  empty();
  try {
    await task();
  } catch (error) {
    failures.push({ tool: tool.name, what });
    console.error(`${tool.name}, ${what}: ${error.message}`);
  }
}

/** One start of the dev server, and what somebody does with it. */
async function session(tool, start, edits = 0) {
  const what = (doing) => `dev server, ${start}: ${doing}`;
  const files = Object.values(EDITS).map(({ file }) => file);
  const server = run(tool, [NX, `serve${tool.suffix}`, 'marketplace']);
  const browser = await openBrowser();
  try {
    await browser.send('Page.addScriptToEvaluateOnNewDocument', {
      source: 'performance.setResourceTimingBufferSize(50_000)',
    });
    const starting = server.mark();
    const { answered } = await shown(browser, server);
    record(tool, what('first answer'), { seconds: answered });
    record(tool, what('page ready'), starting());
    await sleep(5000);
    // Whoever leaves it open while they read something pays for this.
    const waiting = server.mark();
    await sleep(15_000);
    // It took as long as we waited, which says nothing.
    record(tool, what('left alone'), { ...waiting(), seconds: undefined });

    const requests = await browser.evaluate(
      `performance.getEntriesByType('resource').length`,
    );
    record(tool, what('page ready'), { requests });
    await openSecondPage(tool, browser, server, what);
    record(tool, what('page again'), {
      seconds: await seconds(() => arrive(browser, server)),
    });

    if (edits)
      await withEdits(files, async (originals) => {
        for (const [index, [kind, change]] of Object.entries(EDITS).entries()) {
          // Most edits are to a template. The others only show if they differ.
          const count = kind === 'template' ? edits : Math.min(edits, 2);
          for (let time = 0; time < count; time++) {
            const which = kind === 'template' && !time ? ', first' : '';
            await show(tool, `${kind} edit${which}`, browser, server, {
              ...change,
              original: originals[index],
            });
          }
        }
        await reportMistake(tool, server, originals[0]);
      });
  } finally {
    await browser.close();
    await server.stop();
  }
  if (!edits) return;
  for (const [cache, name] of Object.entries(KEPT))
    if (existsSync(join(root, cache)))
      record(tool, `kept on disk in ${name}`, {
        size: sizeOnDisk(join(root, cache)),
      });
}

/** With the app's own link, so only what the second page needs is new. */
async function openSecondPage(tool, browser, server, what) {
  const { link, path, title } = SECOND_PAGE;
  const time = await seconds(async () => {
    await browser.evaluate(`document.querySelector('${link}').click()`);
    await until(
      () =>
        browser.evaluate(
          `location.pathname === '${path}' && document.querySelector('h1')?.textContent.includes('${title}')`,
        ),
      server,
    );
  });
  record(tool, what('second page'), { seconds: time });
}

/** From saving a file to seeing it. */
async function show(
  tool,
  what,
  browser,
  server,
  { file, edit, isShown, original },
) {
  const mark = `m${Date.now()}`;
  await browser.evaluate('void (window.stayed = true)');
  const since = server.mark();
  writeFileSync(join(root, file), edit(original, mark));
  await until(() => browser.evaluate(`Boolean(${isShown(mark)})`), server);
  const values = since();
  const reloaded = !(await browser.evaluate('window.stayed === true'));
  record(tool, what, { ...values, reloaded });
  await sleep(2000);
}

/** From saving a mistake in a template to reading about it in the terminal. */
async function reportMistake(tool, server, original) {
  const name = `mistake${Date.now()}`;
  const since = server.mark();
  writeFileSync(
    join(root, EDITS.template.file),
    `${original}<i>{{ ${name} }}</i>`,
  );
  await until(() => server.said().includes(name), server);
  record(tool, 'type error, until the terminal says so', since());
}

/** Gives the task what the files say now, and always puts that back. */
async function withEdits(files, task) {
  const paths = files.map((file) => join(root, file));
  const originals = paths.map((path) => readFileSync(path, 'utf8'));
  try {
    await task(originals);
  } finally {
    paths.forEach((path, index) => writeFileSync(path, originals[index]));
  }
}

/** Opens the page as soon as it is there, and waits until Angular took it over. */
async function shown(browser, server) {
  await until(async () => {
    const response = await fetch(PAGE, {
      headers: { accept: 'text/html' },
      signal: AbortSignal.timeout(300_000),
    }).catch(() => undefined);
    await response?.body?.cancel();
    return response?.ok;
  }, server);
  const answered = server.seconds();
  await arrive(browser, server);
  return { answered };
}

/** Loads the page, and waits until Angular took it over. */
async function arrive(browser, server) {
  await browser.evaluate(
    `void (window.isOld = true, location.href = '${PAGE}')`,
  );
  await until(() => browser.evaluate(`!window.isOld && ${IS_READY}`), server);
}

/** Loads what was built like a visitor with a new phone and an empty cache. */
async function visit(tool) {
  const server = await startServer(tool.server);
  const proxy = await startProxy(server.origin);
  try {
    // One more, because the proxy compresses a file when it is first asked for it.
    for (let count = 0; count <= 5; count++) {
      const browser = await openBrowser(['--ignore-certificate-errors']);
      try {
        await browser.send('Network.enable');
        // Lighthouse's phone.
        await browser.send('Network.emulateNetworkConditions', {
          offline: false,
          latency: 150,
          downloadThroughput: (1.6 * 1024 ** 2) / 8,
          uploadThroughput: (750 * 1024) / 8,
        });
        await browser.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        await browser.send('Page.addScriptToEvaluateOnNewDocument', {
          source: `
            performance.setResourceTimingBufferSize(50_000);
            new PerformanceObserver((list) => (window.largest = list.getEntries().at(-1).startTime))
              .observe({ type: 'largest-contentful-paint', buffered: true });`,
        });
        await browser.evaluate(
          `void (location.href = '${proxy.origin}${new URL(PAGE).pathname}')`,
        );
        await until(() => browser.evaluate(IS_READY));
        const ready = await browser.evaluate('performance.now()');
        // What it downloads after that isn't what the page waited for.
        const page = await browser.evaluate(`({
          largest: window.largest,
          files: performance
            .getEntriesByType('resource')
            .map(({ transferSize }) => transferSize),
        })`);
        if (!count) continue;
        record(tool, 'visit on a phone: page shows', {
          seconds: page.largest / 1000,
        });
        record(tool, 'visit on a phone: page works', {
          seconds: ready / 1000,
          requests: page.files.length,
          size: page.files.reduce((sum, size) => sum + size, 0) / 1000 ** 2,
        });
      } finally {
        await browser.close();
      }
    }
  } finally {
    proxy.stop();
    await server.stop();
  }
}

/** What the first page needs, and everything there is. */
function sizesOf(folder) {
  const index = ['index.html', 'index.csr.html']
    .map((file) => join(folder, file))
    .find((file) => existsSync(file));
  const first = new Set();
  const next = [
    ...readFileSync(index, 'utf8').matchAll(
      /(?:src|href)="([^"]+\.(?:js|css))"/g,
    ),
  ].map(([, path]) => resolve(folder, path.replace(/^\//, '')));
  while (next.length) {
    const file = next.pop();
    if (first.has(file)) continue;
    first.add(file);
    if (!file.endsWith('.js')) continue;
    for (const [, path] of readFileSync(file, 'utf8').matchAll(
      /(?:^|[;}\n])\s*(?:import|export)\s*(?:[\w$*{][^"'()]*?from\s*)?["'](\.[^"']+)["']/g,
    ))
      next.push(resolve(dirname(file), path));
  }
  const all = readdirSync(folder, { recursive: true })
    .map((file) => join(folder, file))
    .filter((file) => /\.(js|css)$/.test(file));
  const megabytes = (files, change = (content) => content) =>
    files.reduce((sum, file) => sum + change(readFileSync(file)).length, 0) /
    1000 ** 2;
  return {
    'first download': megabytes([...first]),
    'first download, compressed': megabytes([...first], gzipSync),
    'files in the first download': first.size,
    'all code': megabytes(all),
    'files with code': all.length,
  };
}

function sizeOnDisk(folder) {
  return (
    readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .reduce(
        (sum, { parentPath, name }) =>
          sum + statSync(join(parentPath, name)).size,
        0,
      ) /
    1000 ** 2
  );
}

async function until(isTrue, server) {
  const giveUpAt = Date.now() + LIMIT;
  while (Date.now() < giveUpAt) {
    if (server?.hasStopped()) fail(`It stopped:\n${server.said()}`);
    // While a page loads there is nothing to ask.
    if (
      await Promise.resolve()
        .then(isTrue)
        .catch(() => false)
    )
      return;
    await sleep(25);
  }
  fail(`Nothing after ${LIMIT / 60_000} minutes:\n${server?.said()}`);
}

async function done(tool, command) {
  const task = run(tool, [
    ...command,
    '--skip-nx-cache',
    '--outputStyle=static',
    ...(tool.variant
      ? ['--args=--config=tools/measure/vitest.variants.mts']
      : []),
  ]);
  const late = setTimeout(() => task.stop(), LIMIT);
  const code = await task.exit;
  clearTimeout(late);
  running.delete(task);
  // A failed run is quicker than a good one, so its time says nothing.
  if (code) {
    // The end of it rarely says which test it was.
    const log = join(folder, `${tool.id}-failed-${Date.now()}.log`);
    mkdirSync(folder, { recursive: true });
    writeFileSync(log, task.saidAll());
    fail(`${tool.name} failed, see ${log}:\n${task.said()}`);
  }
  return task.values();
}

function run({ id, variant }, command, more = {}) {
  const start = performance.now();
  const state = join(folder, 'nx', id);
  const output = [];
  /** `at` in ms, and what everything it started held then, in GB. */
  const samples = [];
  let stopped;
  let final;
  const child = spawn(process.execPath, command, {
    cwd: root,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      VARIANT: variant,
      // The CLI keeps no cache of its own when it thinks it is on CI.
      CI: undefined,
      FORCE_COLOR: '0',
      NODE_OPTIONS: process.env.NODE_OPTIONS ?? '--max-old-space-size=20480',
      NX_DAEMON: 'false',
      NX_TUI: 'false',
      NX_CACHE_DIRECTORY: join(state, 'cache'),
      NX_WORKSPACE_DATA_DIRECTORY: join(state, 'data'),
      ...more,
    },
  });
  for (const stream of [child.stdout, child.stderr])
    stream.on('data', (chunk) => output.push(chunk));
  const sample = () =>
    samples.push({ at: performance.now(), ...memoryOf(child.pid) });
  const watching = setInterval(sample, 500);

  /** Says what it took from now on, whenever it is asked. */
  const mark = (from = performance.now()) => {
    const before = machine();
    return () => {
      if (stopped === undefined) sample();
      const seconds = since(from);
      const after = machine();
      const taken = samples.filter(({ at }) => at >= from);
      const most = (key) => Math.max(0, ...taken.map((one) => one[key]));
      return {
        seconds,
        // Samples come at the same pace, so this is over time.
        average:
          taken.reduce((sum, { total }) => sum + total, 0) /
          (taken.length || 1),
        peak: most('total'),
        swapped: most('swapped'),
        ...Object.fromEntries(
          Object.entries(after).map(([key, value]) => [
            key,
            value - before[key],
          ]),
        ),
      };
    };
  };
  const all = mark(start);
  const exit = once(child, 'exit').then(([code]) => {
    clearInterval(watching);
    stopped = since(start);
    final = all();
    return code ?? 1;
  });
  const task = {
    exit,
    mark,
    values: () => final ?? all(),
    said: () => Buffer.concat(output).toString().slice(-20_000),
    saidAll: () => Buffer.concat(output),
    seconds: () => stopped ?? since(start),
    hasStopped: () => stopped !== undefined,
    async stop() {
      running.delete(task);
      if (stopped === undefined) {
        // Only what this started: it is a group of its own.
        process.kill(-child.pid, 'SIGTERM');
        await exit;
      }
      await sleep(1500);
    },
  };
  running.add(task);
  return task;
}

/**
 * What a process and all it started hold, in GB. What they share counts for each.
 * Linux also says what it moved to the disk because there was no room.
 */
function memoryOf(pid) {
  const children = new Map();
  const sizes = new Map();
  for (const line of execFileSync('ps', ['-Ao', 'pid=,ppid=,rss='], {
    encoding: 'utf8',
    maxBuffer: 2 ** 26,
  }).split('\n')) {
    const [id, parent, size] = line.trim().split(/\s+/).map(Number);
    if (!id) continue;
    sizes.set(id, size);
    children.set(parent, [...(children.get(parent) ?? []), id]);
  }
  const family = [pid];
  for (const id of family) family.push(...(children.get(id) ?? []));
  const sum = (sizeOf) =>
    family.reduce((total, id) => total + sizeOf(id), 0) / 1024 ** 2;
  const swapped = process.platform === 'linux' ? sum(swapOf) : 0;
  return { total: sum((id) => sizes.get(id) ?? 0) + swapped, swapped };
}

function swapOf(pid) {
  try {
    const status = readFileSync(`/proc/${pid}/status`, 'utf8');
    return Number(status.match(/VmSwap:\s+(\d+)/)?.[1] ?? 0);
  } catch {
    // It stopped in the meantime.
    return 0;
  }
}

/**
 * Seconds that all cores worked, for the whole machine: processes that already
 * stopped count too. And seconds in which nothing went on for lack of memory.
 * Only for the runners, where nothing else is going on.
 */
function machine() {
  const pressure = '/proc/pressure/memory';
  if (!existsSync(pressure)) return {};
  const [, total] = readFileSync(pressure, 'utf8').match(/full .*total=(\d+)/);
  return {
    cpu:
      cpus().reduce((sum, { times }) => sum + times.user + times.sys, 0) / 1000,
    stalled: Number(total) / 1000 ** 2,
  };
}

function empty() {
  for (const cache of CACHES)
    rmSync(join(root, cache), { recursive: true, force: true });
}

function since(start) {
  return (performance.now() - start) / 1000;
}

async function seconds(task) {
  const start = performance.now();
  await task();
  return since(start);
}

function record(tool, what, values) {
  const result = { tool: tool.name, what, ...values };
  results.push(result);
  console.log(JSON.stringify(result));
}

function save() {
  const machine = `${cpus()[0].model}, ${availableParallelism()} cores, ${Math.round(totalmem() / 1024 ** 3)} GB, ${process.platform}`;
  mkdirSync(folder, { recursive: true });
  const file = join(
    folder,
    `${new Date().toISOString().replace(/\W/g, '-')}.json`,
  );
  const run = { machine, node: process.versions.node, results, failures };
  writeFileSync(file, JSON.stringify(run, null, 2));
  report([run]);
  console.log(`\nWritten to ${file}`);
}

/** The middle of all rounds, with the lowest and the highest. */
function report(runs) {
  const all = runs.flatMap((one) => one.results);
  all.push(...wholeSuites(all));
  const valuesOf = (name, what, key) =>
    all
      .filter(
        (one) =>
          one.tool === name && one.what === what && one[key] !== undefined,
      )
      .map((one) => one[key])
      .sort((a, b) => a - b);
  const middle = (sorted) => {
    const half = sorted.length >> 1;
    return sorted.length % 2
      ? sorted[half]
      : (sorted[half - 1] + sorted[half]) / 2;
  };
  const names = [...new Set(all.map(({ tool }) => tool))].sort();
  const lines = [
    `| | ${names.join(' | ')} | Difference |`,
    `| --- | ${names.map(() => '---:').join(' | ')} | ---: |`,
  ];
  const whats = [...new Set(all.map(({ what }) => what))];
  for (const [key, unit, more] of [
    ['seconds', 's', ''],
    ['peak', 'GB', ': most memory'],
    ['average', 'GB', ': memory on average'],
    ['swapped', 'GB', ': most memory that didn’t fit'],
    ['stalled', 's', ': waiting for memory'],
    ['cpu', 's', ': work of all cores'],
    ['requests', 'files', ': requests'],
    ['size', 'MB', ': size'],
    ['first download', 'MB', ': first download'],
    ['first download, compressed', 'MB', ': first download, compressed'],
    ['files in the first download', 'files', ': files in the first download'],
    ['all code', 'MB', ': all code'],
    ['files with code', 'files', ': files with code'],
  ]) {
    for (const what of whats) {
      const values = names.map((name) => valuesOf(name, what, key));
      if (!values.some(({ length }) => length)) continue;
      const cells = values.map((sorted) => {
        if (!sorted.length) return '';
        const show = (value) => value.toFixed(sorted.at(-1) < 10 ? 2 : 1);
        return `${show(middle(sorted))} ${unit} (${show(sorted[0])}–${show(sorted.at(-1))}, n=${sorted.length})`;
      });
      const [legacy, vite] = values.map((sorted) => middle(sorted));
      const times =
        values.length === 2 && legacy && vite
          ? legacy >= vite
            ? `${(legacy / vite).toFixed(1)}x less`
            : `${(vite / legacy).toFixed(1)}x more`
          : '';
      lines.push(`| ${what}${more} | ${cells.join(' | ')} | ${times} |`);
    }
  }
  const reloads = names.map((name) => {
    const edited = all.filter((one) => one.tool === name && 'reloaded' in one);
    return `${name}: ${edited.filter((one) => one.reloaded).length} of ${edited.length}`;
  });
  const failed = runs
    .flatMap((one) => one.failures ?? [])
    .map(({ tool, what }) => `${tool}, ${what}`);
  const machines = [...new Set(runs.map((one) => one.machine))];
  console.log(
    `The middle of all rounds (lowest–highest, how many)\n\n${lines.join('\n')}\n\nEdits that reloaded the page: ${reloads.join(', ')}.\nFailed: ${failed.join('; ') || 'nothing'}.\nMachines: ${machines.join('; ')}.`,
  );
}

/** The parts of a suite added up, for each round in which somebody ran all of them. */
function wholeSuites(all) {
  const rounds = Map.groupBy(
    all.filter(({ part }) => part),
    ({ tool, round = 1 }) => `${tool} ${round}`,
  );
  return [...rounds.values()].flatMap((parts) => {
    const count = Number(parts[0].part.split('/')[1]);
    const different = new Set(parts.map(({ part }) => part)).size;
    if (different !== count || parts.length !== count) return [];
    return [
      {
        tool: parts[0].tool,
        what: `whole suite, all ${count} parts`,
        seconds: parts.reduce((sum, { seconds }) => sum + seconds, 0),
        // Each has a machine of its own, so this is what the machine needs.
        peak: Math.max(...parts.map(({ peak }) => peak)),
        average:
          parts.reduce((sum, { average }) => sum + average, 0) / parts.length,
        cpu: parts.reduce((sum, { cpu = 0 }) => sum + cpu, 0),
      },
    ];
  });
}

/** Throws instead of exiting, so the template is put back. */
function fail(message) {
  throw new Error(message);
}
