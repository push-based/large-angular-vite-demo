/**
 * Times the things a developer waits for.
 *
 *   npm run measure                          everything, once
 *   npm run measure -- build serve           only these
 *   npm run measure -- --parallel=8 --runs=3
 *   npm run measure -- incremental --edits=button    only the edits with these words
 *
 * It empties every cache and edits files (and puts them back), so run it in a
 * clone of its own, with nothing else running. The results go to `tmp/measure`.
 */
import { execFileSync, spawn } from 'node:child_process';
import {
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { availableParallelism, cpus, totalmem } from 'node:os';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const folder = join(root, 'tmp/measure');
/** Nx shares its cache between the clones of a repository. This one is ours. */
const env = {
  ...process.env,
  NX_CACHE_DIRECTORY: join(folder, 'nx/cache'),
  NX_WORKSPACE_DATA_DIRECTORY: join(folder, 'nx/workspace-data'),
  NX_TUI: 'false',
  FORCE_COLOR: '0',
};
/** What else keeps results from one run to the next. */
const LEFTOVERS = ['.angular', 'node_modules/.cache', 'dist'];

const args = process.argv.slice(2);
const optionOf = (name, fallback) =>
  Number(
    args.find((arg) => arg.startsWith(`--${name}=`))?.split('=')[1] ?? fallback,
  );
const parallel = optionOf('parallel', 3);
const runs = optionOf('runs', 1);
const editsWith = args
  .find((arg) => arg.startsWith('--edits='))
  ?.split('=')[1]
  .split(',');
const wanted = args.filter((arg) => !arg.startsWith('--'));

/** What one edit reaches, from almost nothing to almost everything. */
const EDITS = {
  'the app': 'apps/marketplace/src/app/app.ts',
  'one domain':
    'libs/purchase/contracts/ui/src/lib/contract-addition/contract-addition.ts',
  'an entity': 'libs/entities/listing/ui/src/lib/listing-card/listing-card.ts',
  'a button': 'libs/design-system/button/src/lib/button/button.ts',
  'a kanban board': 'libs/design-system/kanban/src/lib/kanban/kanban.ts',
  'the toolkit': 'libs/toolkit/money/src/lib/money.ts',
};

/** Edits that show up in the HTML of the start page. */
const VISIBLE_EDITS = {
  'the app': {
    file: 'apps/marketplace/src/app/app.ts',
    before: '<router-outlet />',
    after: (mark) => `<i data-measured="${mark}"></i><router-outlet />`,
  },
  'a library': {
    file: 'libs/design-system/icon/src/lib/icon/icon.ts',
    before: '<svg ',
    after: (mark) => `<svg data-measured="${mark}" `,
  },
};

const PAGE = 'http://localhost:4200/';
const results = [];

const scenarios = {
  graph() {
    reset();
    record('graph', 'first time', nx('show', 'projects'));
    record('graph', 'again', nx('show', 'projects'));
  },
  lint: () => coldThenCached('lint'),
  test: () => coldThenCached('test'),
  async build() {
    const build = () => nx('build', 'marketplace', '--outputStyle=static');
    reset();
    nx('show', 'projects');
    record('build', 'nothing cached', build());
    record('build', 'everything cached', build());
    record('build', 'after editing a button', await edited('a button', build));
  },
  async incremental() {
    const build = () =>
      nx(
        'build-legacy-incremental',
        'marketplace',
        `--parallel=${parallel}`,
        '--outputStyle=static',
      );
    reset();
    nx('show', 'projects');
    record('incremental', 'nothing cached', build());
    record('incremental', 'everything cached', build());
    for (const name of Object.keys(EDITS)) {
      if (editsWith && !editsWith.some((word) => name.includes(word))) continue;
      record('incremental', `after editing ${name}`, await edited(name, build));
    }
  },
  async serve() {
    await serve('source', 'serve');
    nx('run-many', '-t', 'build', `--parallel=${parallel}`);
    await serve('built libraries', 'serve-legacy-incremental');
  },
};

const unknown = wanted.filter((name) => !scenarios[name]);
if (unknown.length) {
  fail(`There is no ${unknown.join(', ')}. Try ${Object.keys(scenarios)}.`);
}
if (run('git', ['status', '--porcelain']).output.trim()) {
  fail('There are uncommitted changes. Measure in a clone of its own.');
}

for (let count = 1; count <= runs; count++) {
  for (const [name, measure] of Object.entries(scenarios)) {
    if (!wanted.length || wanted.includes(name)) await measure();
  }
}
save();

async function coldThenCached(target) {
  reset();
  // Lint and test need the graph too, but only the first command pays for it.
  nx('show', 'projects');
  record(target, 'nothing cached', runMany(target));
  record(target, 'everything cached', runMany(target));
}

function runMany(target) {
  return nx(
    'run-many',
    '-t',
    target,
    `--parallel=${parallel}`,
    '--outputStyle=static',
  );
}

function reset() {
  nx('reset');
  for (const path of LEFTOVERS) {
    rmSync(join(root, path), { recursive: true, force: true });
  }
}

/** Makes one of the edits, does something and puts the file back, whatever happens. */
async function edited(name, action) {
  const path = join(root, EDITS[name]);
  const original = readFileSync(path, 'utf8');
  writeFileSync(path, `${original}\n// measured\n`);
  try {
    return await action();
  } finally {
    writeFileSync(path, original);
  }
}

async function serve(from, target) {
  const start = performance.now();
  const server = spawn('npx', ['nx', target, 'marketplace'], {
    cwd: root,
    env,
    stdio: 'ignore',
    detached: true,
  });
  try {
    await pageHas('</html>');
    record('serve', `first page, from ${from}`, {
      seconds: secondsSince(start),
    });
    for (const [name, edit] of Object.entries(VISIBLE_EDITS)) {
      const path = join(root, edit.file);
      const original = readFileSync(path, 'utf8');
      try {
        // The first edit after starting also warms things up, so it doesn't count.
        for (const counts of [false, true]) {
          await rebuilt();
          const mark = `${Date.now()}`;
          const changed = original.replace(edit.before, edit.after(mark));
          if (changed === original) {
            fail(`The edit doesn't change ${edit.file} any more.`);
          }
          const editedAt = performance.now();
          writeFileSync(path, changed);
          await pageHas(mark);
          if (!counts) continue;
          record('serve', `after editing ${name}, from ${from}`, {
            seconds: secondsSince(editedAt),
          });
        }
      } finally {
        // Nobody waits for the page to show this. Nx takes the old library from
        // its cache, with its old file times, and the dev server misses that.
        writeFileSync(path, original);
      }
    }
  } finally {
    process.kill(-server.pid, 'SIGTERM');
    await sleep(3000);
  }
}

/** Waits until no library was built for a while, so an edit doesn't queue behind the last one. */
async function rebuilt() {
  const lastBuilt = () => statSync(env.NX_CACHE_DIRECTORY).mtimeMs;
  while (Date.now() - lastBuilt() < 20_000) await sleep(1000);
}

/** Waits until the page holds a text. */
async function pageHas(text) {
  const giveUpAt = Date.now() + 30 * 60 * 1000;
  while (Date.now() < giveUpAt) {
    const html = await fetch(PAGE, { signal: AbortSignal.timeout(60_000) })
      .then((response) => response.text())
      .catch(() => '');
    if (html.includes(text)) return;
    await sleep(100);
  }
  throw new Error(`The page never showed "${text}".`);
}

function nx(...options) {
  return run('npx', ['nx', ...options]);
}

function run(command, options) {
  const start = performance.now();
  try {
    const output = execFileSync(command, options, {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 1024 ** 3,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { seconds: secondsSince(start), output };
  } catch (error) {
    // A failed run is quicker than a good one, so its time says nothing.
    const said = `${error.stdout ?? ''}${error.stderr ?? ''}`;
    return fail(
      `${command} ${options.join(' ')} failed:\n${said.slice(-4000)}`,
    );
  }
}

function record(what, when, { seconds, output = '' }) {
  // Nx can run inside Nx. The last summary is about everything.
  const [, cached, tasks] =
    [...output.matchAll(/Cache:\s+(\d+)\/(\d+) hit/g)].at(-1) ?? [];
  const result = {
    what,
    when,
    seconds: Math.round(seconds * 10) / 10,
    ...(tasks ? { tasks: Number(tasks) } : {}),
    ...(tasks ? { cached: Number(cached) } : {}),
  };
  results.push(result);
  console.log(JSON.stringify(result));
}

function secondsSince(start) {
  return (performance.now() - start) / 1000;
}

function save() {
  const commit = run('git', ['rev-parse', '--short', 'HEAD']).output.trim();
  const { devDependencies, dependencies } = JSON.parse(
    readFileSync(join(root, 'package.json'), 'utf8'),
  );
  const report = {
    date: new Date().toISOString(),
    commit,
    parallel,
    runs,
    machine: {
      processor: cpus()[0].model,
      cores: availableParallelism(),
      memoryInGb: Math.round(totalmem() / 1024 ** 3),
      system: `${process.platform} ${process.arch}`,
    },
    versions: {
      node: process.versions.node,
      nx: devDependencies['nx'] ?? devDependencies['@nx/angular'],
      angular: dependencies['@angular/core'],
    },
    projects: JSON.parse(nx('show', 'projects', '--json').output).length,
    results,
  };
  mkdirSync(folder, { recursive: true });
  const file = join(folder, `${commit}-parallel-${parallel}.json`);
  writeFileSync(file, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`Written to ${file}`);
}

/** Throws instead of exiting, so files that were edited are put back. */
function fail(message) {
  throw new Error(message);
}
