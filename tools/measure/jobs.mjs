/**
 * Says which machines the workflow "Benchmarks" needs, as a matrix for GitHub.
 *
 *   node tools/measure/jobs.mjs <what> <both|vite|legacy> <rounds>
 *
 * What a machine then runs is `node tools/measure/compare.mjs <run>`.
 */

/** The suite is spread like in ci.yml. */
const PARTS = [1, 2, 3, 4];
/** For one process that has the whole app, or for four that run at once. In MB. */
const WHOLE_APP = 20480;
const FOUR_AT_ONCE = 8192;

const whole = (what, options = '') => [
  { what, run: `${what} --parallel=4${options}`, memory: WHOLE_APP },
];
const suite = (what, options = '') =>
  PARTS.map((part) => ({
    what: `${what}, part ${part} of ${PARTS.length}`,
    run: `suite --parallel=4 --part=${part}/${PARTS.length}${options}`,
    memory: FOUR_AT_ONCE,
  }));

const [what, setups, count] = process.argv.slice(2);
const only = setups === 'both' ? '' : ` --only=${setups}`;
const groups = {
  serve: () => whole('serve', only),
  build: () => whole('build', only),
  one: () => whole('one', only),
  test: () => whole('test', only),
  suite: () => suite('suite', only),
  /** Ways to run the tests with Vite: see vitest.variants.mts. */
  pools: () => [
    {
      what: 'pools',
      run: 'test --parallel=4 --variants=jsdom,cached,vmForks,vmForksCached,vmThreads',
      memory: FOUR_AT_ONCE,
    },
    ...suite('pools, whole suite', ' --variants=jsdom,vite'),
  ],
  /** Every library on its own first, which only the setup from before can do. */
  incremental: () => whole('incremental'),
};
const everything = ['serve', 'build', 'one', 'test', 'suite'];

const rounds = Number(count);
const wanted = what === 'everything' ? everything : [what];
const known = wanted.every((name) => Object.hasOwn(groups, name));
if (
  !known ||
  !['both', 'vite', 'legacy'].includes(setups) ||
  !(Number.isInteger(rounds) && rounds >= 1)
) {
  console.error(
    `Usage: node tools/measure/jobs.mjs <everything|${Object.keys(groups).join('|')}> <both|vite|legacy> <rounds>`,
  );
  process.exit(1);
}

const jobs = Array.from({ length: rounds }, (_, index) => index + 1).flatMap(
  (round) =>
    wanted
      .flatMap((name) => groups[name]())
      .map(({ what, run, memory }) => {
        const name = `${what}, round ${round}`;
        return {
          name,
          // An artifact can't have every character in its name.
          file: name.replace(/\W+/g, '-'),
          run: `${run} --rounds=1 --first-round=${round}`,
          memory,
        };
      }),
);
if (jobs.length > 256) {
  console.error(`${jobs.length} machines, and GitHub starts 256 at most.`);
  process.exit(1);
}
console.log(JSON.stringify(jobs));
