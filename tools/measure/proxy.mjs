/**
 * What stands between visitors and the server in production: HTTP/2, which
 * browsers only use with a certificate, and compressed files. Our server has
 * neither, and without them many small files look slower than they are.
 */
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { createSecureServer } from 'node:http2';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const IS_TEXT = /javascript|css|html|json|svg/;

export async function startProxy(origin) {
  /** Compressing isn't what we measure, so each file waits for it once. */
  const compressed = new Map();
  const proxy = createSecureServer(certificate(), async (request, response) => {
    try {
      const answer = await fetch(origin + request.url, {
        headers: { accept: request.headers.accept ?? '*/*' },
        redirect: 'manual',
      });
      const headers = Object.fromEntries(
        ['content-type', 'cache-control', 'location'].flatMap((name) =>
          answer.headers.has(name) ? [[name, answer.headers.get(name)]] : [],
        ),
      );
      let body = Buffer.from(await answer.arrayBuffer());
      if (IS_TEXT.test(headers['content-type'])) {
        const key = body.toString('latin1');
        if (!compressed.has(key)) compressed.set(key, gzipSync(body));
        body = compressed.get(key);
        headers['content-encoding'] = 'gzip';
      }
      response.writeHead(answer.status, headers).end(body);
    } catch (error) {
      response.writeHead(502).end(String(error));
    }
  });
  const sessions = new Set();
  proxy.on('session', (session) => {
    sessions.add(session);
    session.on('close', () => sessions.delete(session));
  });
  proxy.listen(0, '127.0.0.1');
  await once(proxy, 'listening');
  return {
    origin: `https://localhost:${proxy.address().port}`,
    stop() {
      for (const session of sessions) session.destroy();
      proxy.close();
    },
  };
}

function certificate() {
  const folder = mkdtempSync(join(tmpdir(), 'certificate-'));
  const [key, cert] = ['key.pem', 'cert.pem'].map((name) => join(folder, name));
  try {
    execFileSync(
      'openssl',
      [
        ...['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2'],
        ...['-subj', '/CN=localhost', '-keyout', key, '-out', cert],
      ],
      { stdio: 'ignore' },
    );
    return { key: readFileSync(key), cert: readFileSync(cert) };
  } finally {
    rmSync(folder, { recursive: true });
  }
}
