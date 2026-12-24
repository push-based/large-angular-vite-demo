import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import {
  DEMO_PASSWORD,
  DEMO_PEOPLE,
} from '@marketplace/sources/demo/authentication';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from './server/create-server';
import { markets } from '@marketplace/server/markets';
import { plannedSources } from './server/markets/planned-sources';
import { chooseMarkets, withOwnAccounts } from './server/markets/own-markets';
import { readEnvironment } from './server/environment';
import { sqliteStorage } from '@marketplace/server/storage';
import { memoryStorage } from '@marketplace/toolkit/storage';

const angularApp = new AngularNodeAppEngine();

const environment = readEnvironment(process.env);
const storage = environment.dataFile
  ? sqliteStorage(environment.dataFile)
  : memoryStorage();
const chosen = chooseMarkets({
  builtIn: markets,
  serve: environment.markets,
  folder: environment.marketsFolder,
});

const app = createServer({
  markets: environment.isDemo ? chosen : withOwnAccounts(chosen),
  sourcesFor: plannedSources({
    storage,
    signIn: {
      isOpen: environment.isDemo,
      admin: environment.admin,
      // There is no e-mail yet: whoever runs the server can pass it on.
      sendCode: async (email, code) =>
        console.log(`Code for ${email}: ${code}`),
    },
  }),
  storage,
  sessions: environment.sessions,
  trustProxy: environment.trustProxy,
  demoPeople: environment.isDemo
    ? DEMO_PEOPLE.map((person) => ({ ...person, password: DEMO_PASSWORD }))
    : [],
  isLively: environment.isLively,
  logger: { level: environment.logLevel },
  pages: {
    files: resolve(dirname(fileURLToPath(import.meta.url)), '../browser'),
    draw: async (request, response) => {
      const page = await angularApp.handle(request);
      if (page) await writeResponseToNodeResponse(page, response);
      return Boolean(page);
    },
  },
});

/** Start the server if this module is the main entry point, or it is run by PM2. */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const { port, host } = environment;
  for (const signal of ['SIGTERM', 'SIGINT'] as const) {
    process.once(signal, () => {
      // Lets requests finish, then nothing keeps the process alive.
      void app.close().then(() => {
        storage.close();
        process.exit(0);
      });
    });
  }
  // Reachable from outside a container too, unless told otherwise.
  // Where a page asks for its data while the server draws it.
  const self = ['0.0.0.0', '::'].includes(host) ? '127.0.0.1' : host;
  process.env['INTERNAL_ORIGIN'] ??= `http://${self}:${port}`;
  await app.listen({ port, host });
  console.log(`Server listening on http://localhost:${port}`);
  await tellNx();
}

/** Set when Nx waits for this server to be ready. */
async function tellNx(): Promise<void> {
  if (!process.env['NX_READY_SIGNAL_SOCKET']) return;
  try {
    // Function keeps TypeScript and bundlers from rewriting or bundling the import
    const load = new Function('s', 'return import(s)') as (
      s: string,
    ) => Promise<{ emitReadySignal(server: unknown): boolean }>;
    (await load('@nx/js/ready-signal')).emitReadySignal(app.server);
  } catch {
    // @nx/js isn't installed
  }
}

/** For the Angular CLI: the dev server and the build ask the same app. */
export const reqHandler = createNodeRequestHandler(
  async (request, response) => {
    await app.ready();
    app.routing(request, response);
  },
);
