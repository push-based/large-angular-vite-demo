/**
 * The tests in other ways than vitest.config.mts, to compare what each costs:
 *
 *   VARIANT=domino TEST_PROJECT=libs/account npx vitest run --config tools/measure/vitest.variants.mts
 */
import { join } from 'node:path';
import { ngp } from '@push-based/vite-plugin-ngp';
import { defineConfig } from 'vitest/config';

const workspace = join(import.meta.dirname, '../..');
const project = process.env['TEST_PROJECT'] ?? '';
const variant = process.env['VARIANT'] ?? '';

/** The `test` target runs most projects like vmForks, and the others like jsdom. */
const variants = {
  /** A process for every file, with an Angular that Node loads. */
  jsdom: {},
  /** What the plugin does unless told otherwise: Angular goes through Vite. */
  inlined: { externalLibraries: false },
  /** One jsdom per process, and a fresh context per file. Can't leave Angular to Node. */
  vmForks: { externalLibraries: false, pool: 'vmForks' },
  vmThreads: { externalLibraries: false, pool: 'vmThreads' },
  /** Vitest keeps what it compiled for the next run. Off unless asked for. */
  cached: { fsModuleCache: true },
  vmForksCached: {
    externalLibraries: false,
    pool: 'vmForks',
    fsModuleCache: true,
  },
  /** The DOM of server rendering instead of jsdom. */
  domino: { environment: 'node', init: 'measure/init-testbed-server.ts' },
} satisfies Record<string, Variant>;

interface Variant {
  externalLibraries?: boolean;
  environment?: 'jsdom' | 'node';
  fsModuleCache?: boolean;
  init?: string;
  pool?: 'forks' | 'vmForks' | 'vmThreads';
}

if (!project || !(variant in variants))
  throw new Error(`Set TEST_PROJECT, and VARIANT to ${Object.keys(variants)}.`);
const {
  externalLibraries = true,
  environment = 'jsdom',
  fsModuleCache = false,
  init = 'testing/init-testbed.ts',
  pool = 'forks',
}: Variant = variants[variant as keyof typeof variants];

export default defineConfig({
  root: join(workspace, project),
  cacheDir: join(workspace, 'node_modules/.vite', variant, project),
  resolve: { tsconfigPaths: true },
  // Vite allows the folder of its config by itself, and that is another one here.
  server: { fs: { allow: [workspace] } },
  plugins: [
    ngp({
      tsconfig: 'tsconfig.spec.json',
      inlineStyleLanguage: 'scss',
      workspaceRoot: workspace,
      cache: {
        dir: join(workspace, 'node_modules/.cache/vite-plugin-ngp', variant),
      },
      test: { externalLibraries },
    }),
  ],
  test: {
    globals: true,
    environment,
    fsModuleCache,
    pool,
    css: true,
    expect: { poll: { timeout: 5000 } },
    include: ['**/*.{spec,test}.ts'],
    setupFiles: [
      join(workspace, 'tools', init),
      join(workspace, 'tools/testing/setup.ts'),
    ],
  },
});
