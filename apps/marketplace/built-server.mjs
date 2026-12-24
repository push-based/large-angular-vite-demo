/** Starts the built server for a test. */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const FOLDER = fileURLToPath(
  new URL('../../dist/apps/marketplace/server/', import.meta.url),
);

/**
 * Each on a port of its own: with a fixed one, tests of two checkouts at the
 * same time would wait forever, or ask the server of the other one. The Angular
 * CLI calls the file `server.mjs`.
 */
export async function startServer(file = 'server.js') {
  const port = await freePort();
  const server = spawn(process.execPath, [FOLDER + file], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(([code]) => {
      throw new Error(`The server stopped before it was ready (${code}).`);
    }),
  ]);

  return {
    origin: `http://localhost:${port}`,
    async stop() {
      server.kill('SIGTERM');
      await once(server, 'exit');
    },
  };
}

async function freePort() {
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  probe.close();
  await once(probe, 'close');
  return port;
}
