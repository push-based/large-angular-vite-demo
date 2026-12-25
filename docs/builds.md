# Builds

The app compiles its libraries together with its own code:

```sh
npx nx build marketplace
npx nx serve marketplace
```

Both use Vite with vite-plugin-ngp: [Migrating to Vite](migrating-to-vite.md) says how that came about. The setup from before is `build-legacy` and `serve-legacy`, which uses Angular's own `@angular/build:dev-server`. Don't switch that to `@nx/angular:dev-server`. It needs `@angular-devkit/build-angular`, which brings in webpack.

## How long everything takes

From source or every library first? Measured on December 23, 2026, before the app grew to 707 libraries: it had 162 then, about 617,000 lines and 10,800 tests. On a laptop with 16 cores and a virus scanner. Nothing is cached unless it says so. The comparison of the Angular CLI with Vite is [below](#the-angular-cli-against-vite).

|                          | From source                  | Libraries first |
| ------------------------ | ---------------------------- | --------------- |
| Build                    | 23 s, or 53 s the first time | 1 min 16 s      |
| After editing the app    | about 23 s                   | 11 s            |
| After editing one domain | about 23 s                   | 18 s            |
| After editing an entity  | about 23 s                   | 14 s            |
| After editing the button | about 23 s                   | 19 s            |
| When nothing changed     | 2 s                          | 5 s             |

Lint takes 28 s and the tests take 6 min 41 s, both with nothing cached. These are single runs, except for the build from source. The edits only added a comment. A change to a public type that many use takes longer with libraries first, because everything that uses it is built again.

### The Angular CLI against Vite

The Angular CLI (`build-legacy`, `serve-legacy`, `test-legacy`) and Vite, on December 24, 2026 with 707 libraries. The laptop has 16 cores and 64 GB, a CI machine 4 cores and 16 GB. These are the middle of 3 rounds on the laptop, and of 5 on CI, or 3 for all tests:

|                                       | CLI, laptop | Vite, laptop | CLI, CI | Vite, CI |
| ------------------------------------- | ----------: | -----------: | ------: | -------: |
| Dev server, until the page works      |        85 s |         21 s |   296 s |     44 s |
| Dev server again                      |        85 s |         13 s |   284 s |     22 s |
| After editing a template              |        21 s |        0.1 s |   240 s |    0.1 s |
| After editing styles                  |        20 s |        0.1 s |   331 s |   0.05 s |
| After editing a class                 |        22 s |        1.4 s |   257 s |    4.9 s |
| After editing the icon                |        29 s |        0.3 s |   340 s |    0.3 s |
| Until a type error is in the terminal |        20 s |        3.2 s |   299 s |    8.9 s |
| Opening a second page                 |      0.18 s |       0.39 s |   0.3 s |    1.0 s |
| Build                                 |        88 s |         56 s |   339 s |    179 s |
| Build when nothing changed            |        94 s |         40 s |   309 s |    119 s |
| All tests, on one machine             |             |              |  29 min |   16 min |

What they hold in memory, on average and at most. Nothing on the laptop had to be swapped to the disk:

|                                |   CLI, laptop | Vite, laptop |       CLI, CI |     Vite, CI |
| ------------------------------ | ------------: | -----------: | ------------: | -----------: |
| Dev server while it starts     | 15.7, 27.1 GB |  4.6, 7.4 GB | 17.3, 22.9 GB |  2.5, 4.5 GB |
| Dev server when nobody uses it | 21.4, 21.5 GB |  5.0, 5.0 GB | 21.4, 21.5 GB |  4.0, 4.2 GB |
| Build                          | 12.0, 19.7 GB | 8.6, 15.6 GB | 11.0, 15.8 GB | 6.9, 12.7 GB |
| All tests, each machine        |               |              |  4.2, 15.0 GB |  3.5, 5.9 GB |

The CLI doesn't fit into a CI machine: its dev server had 9 to 11 GB on the disk there, so those times are about too little memory as well. All tests with the CLI are one run. The others failed on tests that sometimes fail there.

Visitors get a page that works sooner, and shows later. On a slow phone that Chrome pretends to be on the laptop, Vite's works after 4.3 s and the CLI's after 4.8 s, but it shows after 1.0 s instead of 0.3 s. The CLI writes the most important styles into the HTML, and with Vite the browser waits for a stylesheet first.

Measure again [on CI or on your own machine](#comparing-with-the-setup-from-before).

CI only checks the setup with Vite: lint on 2 machines and the tests on 4, spread by [`tools/ci/shard.mjs`](../tools/ci/shard.mjs), and the build with its server and browser tests on one. Each run shows the seconds of every job in its summary, and nothing is shared between the jobs. What still uses the Angular CLI, such as building the libraries first, only runs in the benchmarks.

So neither way is always faster. From source is the default because it takes the same time whatever you change, starts sooner on an empty machine such as CI, and needs no second process next to the dev server. [Decision 28](decisions/0028-one-library-per-area.md) has the numbers from when there were 1,819 libraries.

## The first download

The build fails when the first download is over 720 kB before compression, and warns from 680 kB. On December 23, 2026 it was 538 kB, 145 kB compressed.

Pages, widgets and fields are downloaded when a market shows them. Their names are not: each area lists its domains, widgets and actions in `libs/<area>/registration`, and the app has all of them from the start. With about 290 widgets that is 18 kB, so seven times as many would take about 110 kB more. That is what the room is for. Anything else that grows the first download needs a reason.

## Incremental builds

Nx can also build every library on its own and the app from the results. That isn't the default, but it is here to compare:

```sh
npx nx build-incremental marketplace
npx nx serve-incremental marketplace
```

Three settings make this work:

- Libraries are generated as buildable (`@nx/angular:ng-packagr-lite`).
- The app builds with `@nx/angular:application` and `--buildLibsFromSource=false`.
- `targetDefaults` in `nx.json` gives libraries `dependsOn: ["^build"]`, and lets their builds depend on the [types of the libraries below](decisions/0021-rebuild-only-when-types-change.md).

A buildable library can only import other buildable libraries. ESLint checks this too.

The dev server reads the libraries from `dist/libs`:

1. `^build` builds the libraries, or restores them from the cache.
2. The `watch-libs` target runs next to the server. When you edit a library, it rebuilds that library, and the ones that use it if its types changed.
3. The server sees the new output and reloads the page.

```mermaid
sequenceDiagram
  actor You
  participant Watch as watch-libs
  participant Dist as dist/libs
  participant Serve as Dev server
  You->>Watch: edit a part of listing
  Watch->>Dist: rebuild the library listing
  Dist-->>Serve: files changed
  Serve-->>You: page reloads
```

Two settings hold this together:

- `apps/marketplace/tsconfig.app.incremental.json` points `@marketplace/*` at `dist/libs`.
- Every library's `ng-package.json` sets `deleteDestPath: false`. Without it, a rebuild empties the library's output first and the server fails with "Cannot find module".

## Comparing with the setup from before

The workflow [Benchmarks](../.github/workflows/benchmarks.yml) only starts by hand: on GitHub under Actions, Benchmarks, Run workflow, or with

```sh
gh workflow run benchmarks.yml                                # the build with both, 3 rounds
gh workflow run benchmarks.yml -f what=serve -f rounds=5
gh workflow run benchmarks.yml -f what=build -f setups=vite -f rounds=10
```

| `what`        | Measures                                                               | A round takes |
| ------------- | ---------------------------------------------------------------------- | ------------- |
| `serve`       | The dev server: cold, again, edits, a type error, a second page        | 1 to 2 hours  |
| `build`       | The build: cold, unchanged, after an edit, and how fast its page shows | 17 to 27 min  |
| `one`         | One test file, and watching it                                         | 3 min         |
| `test`        | The tests of three projects                                            | 6 to 9 min    |
| `suite`       | All tests, on 4 machines                                               | up to 19 min  |
| `pools`       | [Ways to run the tests](decisions/0030-tests-in-contexts.md) with Vite | 13 to 18 min  |
| `incremental` | Every library on its own and then the app, with the CLI                | about 25 min  |
| `everything`  | The first five                                                         | 1 to 2 hours  |

Every round has a machine of its own, and both setups take turns on it. The table is in the summary of the run, and the logs of what failed are with its artifacts. Some tests sometimes fail with the CLI, and then that part has no time.

On your own machine, `npm run compare` does the same. Run it in a clone: a git worktree shares the cache of the CLI with the main checkout, so nothing would be cold.

## Measuring

```sh
npm run measure                       # lint, tests, both ways to build and serve
npm run measure -- build --runs=5
```

It edits files and deletes `dist`, so use a clone of its own and close everything else. It measures with an Nx cache of its own: Nx shares one between all clones of a repository.

"Nothing cached" also means without the caches of the Angular CLI (`.angular`) and ng-packagr (`node_modules/.cache`), which `nx reset` leaves alone.

## Server rendering

Every route is rendered on the server for each request. The dev server does this as well. To run the production server:

```sh
npx nx serve-ssr marketplace    # http://localhost:4000
```

The server answers only the hosts listed in `security.allowedHosts` in `apps/marketplace/project.json`, and returns 400 for any other. Add your domain there before deploying.
