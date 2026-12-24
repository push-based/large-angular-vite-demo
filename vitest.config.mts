import { join } from 'node:path';
import { ngp } from '@push-based/vite-plugin-ngp';
import { defineConfig } from 'vitest/config';

const workspace = import.meta.dirname;

/** One for every project: the `test` target in nx.json says which. */
const project = process.env['TEST_PROJECT'];
if (!project) throw new Error('Run the tests with `nx test <project>`.');

/**
 * These need the slower way to run tests: a process for every file. In the other one
 * a file gets a context of its own, where some things of Node look different: buffers,
 * addresses and `crypto`. docs/decisions/0030-tests-in-contexts.md says more.
 */
const NEEDS_A_PROCESS_PER_FILE = [
  'apps/marketplace',
  'libs/listing',
  'libs/selling/editor',
  'libs/server',
  'libs/sources/demo',
  'libs/sources/finance-provider',
  'libs/venues',
];
const hasProcesses = NEEDS_A_PROCESS_PER_FILE.includes(project);

export default defineConfig({
  root: join(workspace, project),
  cacheDir: join(workspace, 'node_modules/.vite', project),
  resolve: { tsconfigPaths: true },
  plugins: [
    ngp({
      tsconfig: 'tsconfig.spec.json',
      inlineStyleLanguage: 'scss',
      workspaceRoot: workspace,
      cache: { dir: join(workspace, 'node_modules/.cache/vite-plugin-ngp') },
      // Contexts can't leave Angular to Node.
      test: { externalLibraries: hasProcesses },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    pool: hasProcesses ? 'forks' : 'vmForks',
    // As long as `findBy…` in tools/testing/setup.ts.
    expect: { poll: { timeout: 5000 } },
    // Vitest empties stylesheets otherwise, and some specs look at what CSS hides.
    css: true,
    include: ['**/*.{spec,test}.ts'],
    setupFiles: [
      join(workspace, 'tools/testing/init-testbed.ts'),
      join(workspace, 'tools/testing/setup.ts'),
    ],
  },
});
