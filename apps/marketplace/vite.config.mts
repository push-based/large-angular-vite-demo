import { join, resolve } from 'node:path';
import { ngp } from '@push-based/vite-plugin-ngp';
import { defineConfig } from 'vite';

const app = import.meta.dirname;
const workspace = resolve(app, '../..');
const out = join(workspace, 'dist/apps/marketplace');

export default defineConfig({
  root: app,
  cacheDir: join(workspace, 'node_modules/.vite/marketplace'),
  build: { outDir: out, emptyOutDir: true },
  // Where `server.ts` and the Angular CLI have it. The plugin says `client`.
  environments: {
    client: { build: { outDir: join(out, 'browser') } },
  },
  resolve: { tsconfigPaths: true },
  server: { port: 4200, strictPort: true },
  plugins: [
    ngp({
      tsconfig: 'tsconfig.app.json',
      inlineStyleLanguage: 'scss',
      ssr: { allowedHosts: ['localhost'] },
      budgets: [
        { type: 'initial', maximumWarning: '680kb', maximumError: '720kb' },
        {
          type: 'anyComponentStyle',
          maximumWarning: '4kb',
          maximumError: '8kb',
        },
      ],
    }),
  ],
});
