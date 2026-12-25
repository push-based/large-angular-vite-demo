# Moving a large Angular app to Vite

**What does a large Angular codebase gain from moving from the Angular CLI to Vite?** This repository answers that with one app, big enough for slow tooling to hurt, that runs both ways from the same commit.

- **Before:** the Angular CLI, as Nx sets it up. Those commands end in `-legacy`.
- **After:** [Vite](https://vite.dev) with [vite-plugin-ngp](https://push-based.github.io/vite-plugin-ngp/), which compiles Angular one file at a time.

Use it to look up the numbers, measure them again on your machine, or copy the steps into your own workspace.

## The results

**The dev server starts 4 times faster, a template edit shows up in 0.1 seconds instead of 21, and it needs about a quarter of the memory.** Builds take about two thirds of the time on a laptop and half on CI.

### Working on the app

On a laptop (M4 Max, 16 cores, 64 GB):

|                                            | Angular CLI |   Vite |                    |
| ------------------------------------------ | ----------: | -----: | ------------------ |
| Start the dev server, until the page works |        85 s |   21 s | 4 times faster     |
| Start it again                             |        85 s |   13 s | 6.5 times faster   |
| See a template edit                        |        21 s |  0.1 s | 150 times faster   |
| See an edit to a class (the page reloads)  |        22 s |  1.4 s | 16 times faster    |
| See a type error in the terminal           |        20 s |  3.2 s | 6 times faster     |
| Open a page for the first time             |      0.18 s | 0.39 s | **2 times slower** |
| Most memory while the dev server starts    |     27.1 GB | 7.4 GB | 73% less           |

### Building and testing

|                                 | Angular CLI |    Vite |                  |
| ------------------------------- | ----------: | ------: | ---------------- |
| Production build, on the laptop |        88 s |    56 s | 1.6 times faster |
| Production build, on CI         |       339 s |   179 s | 1.9 times faster |
| All tests, on CI                |      29 min |  16 min | 1.9 times faster |
| Most memory for a build, on CI  |     15.8 GB | 12.7 GB | 20% less         |

CI is a GitHub machine with 4 cores and 16 GB.

### What didn't get better

- **Visitors see the page later:** after 1.0 s instead of 0.3 s, on a simulated slow phone. The CLI writes the most important styles into the HTML, and the plugin doesn't yet. The page can be used a little sooner, after 4.3 s instead of 4.8 s.
- **A new page takes longer to open** while developing, because Vite compiles it at that moment.
- **Part of the gain in the tests isn't from Vite,** but from `vmForks`, [another way for Vitest to run test files](docs/decisions/0030-tests-in-contexts.md). It saves about a quarter of the time for all tests. In three large libraries it made nearly all the difference: the switch to Vite alone gave them about 5%.
- **Builds still need a lot of memory,** too much for a small CI machine.

### How to read these numbers

Every number is the middle of several runs, 3 on the laptop and 5 on CI. All tests are the exception, with 3 runs for Vite and only 1 for the CLI. The first start, the builds and the tests began with empty caches. Both setups built the same commit and took turns on the same machine. "The page works" means that a real Chrome shows it and it reacts to clicks.

They were measured on December 24, 2026, and this is one app, so yours will differ. [Builds](docs/builds.md) has all results, also for the dev server on CI.

## Try it

You need Node 24 or newer.

```sh
git clone https://github.com/push-based/large-angular-vite-demo.git
cd large-angular-vite-demo
npm ci
```

Then run the same thing both ways:

|                                     | Vite                        | Angular CLI                        |
| ----------------------------------- | --------------------------- | ---------------------------------- |
| Dev server, <http://localhost:4200> | `npx nx serve marketplace`  | `npx nx serve-legacy marketplace`  |
| Production build                    | `npx nx build marketplace`  | `npx nx build-legacy marketplace`  |
| Tests of one library                | `npx nx test design-system` | `npx nx test-legacy design-system` |

The CLI needs more memory for this app than Node allows by itself, so raise the limit first. Vite works without it:

```sh
export NODE_OPTIONS=--max-old-space-size=20480
```

> [!WARNING]
> `serve-legacy` needed up to 27 GB of memory and `build-legacy` up to 20 GB. With less, your computer uses the disk instead and becomes very slow.

To see the difference yourself, start a dev server, open <http://localhost:4200/solestead> and change something in `libs/shell/market/src/lib/market-header/market-header.html`.

### Measure it yourself

```sh
npm run compare -- one --rounds=1      # one test file, a quick try
npm run compare -- serve --rounds=3    # the dev server and edits
npm run compare -- build --rounds=3    # the production build
```

This needs Chrome. It empties the caches and edits files, and puts those back, so close everything else first. Use a clone and not a git worktree, because worktrees share the CLI's cache. In a fork, you can run [the same on GitHub's machines](docs/builds.md#comparing-with-the-setup-from-before).

## How the app was moved

There were 13 steps. Most copy a setting from one file to another. These are the commits that matter:

1. [Install the plugin and Vite](../../commit/0cb15aeb2e)
2. [Fix 11 components](../../commit/c149afabdb) whose template reads a `private` member, which only the CLI accepts
3. [Teach the server Vite's file names](../../commit/2120b93f3a). It cached the CLI's hashed files for a year, and Vite's for only an hour. No test noticed
4. [Build and serve with Vite](../../commit/4afcf43387), about 110 lines
5. [Run the tests with Vitest and the plugin](../../commit/57759c4fbd)
6. [Keep the old setup as `-legacy`](../../commit/6d50db11ca), to compare

Start with these files if you want to copy it: [`vite.config.mts`](apps/marketplace/vite.config.mts), [`vitest.config.mts`](vitest.config.mts), and the targets in [`project.json`](apps/marketplace/project.json) and [`nx.json`](nx.json).

**[Migrating to Vite](docs/migrating-to-vite.md)** has every step, what we got wrong, and what a tool could do for you.

## The app

![The start page of the app, with a card for each demo market](docs/images/start-page.png)

It is a marketplace that can sell anything. One build runs 12 made-up markets, from sneakers to homes and concert tickets, and each looks and works differently because its configuration does. Every page is rendered on the server.

|                               |                                        |
| ----------------------------- | -------------------------------------- |
| Angular, Nx, Vite             | 22.3, 24.1, 8                          |
| Libraries                     | 707                                    |
| Components                    | about 9,200                            |
| TypeScript, templates, styles | about 1.8 million lines, without tests |
| Test files                    | about 1,700                            |

**Why build one?** Code of real companies can't be published, open source Angular apps are much smaller, and apps generated for benchmarks don't look like something people work on. So this one follows the structure of a large company's codebase, with [layers](docs/architecture.md), lint rules that enforce them and real behavior behind the pages.

**It was made big on purpose.** All of it is in this repository at one size, so there is nothing to generate or set up first. We [added features](docs/growth.md) until the CLI took minutes to build it. A script wrote much of the code from [a plan](docs/map.md), and about 1,100 components are copies of another one. Everything in it is made up, and it isn't a product: see [known gaps](docs/known-gaps.md).

## Find your way around

```
apps/marketplace/     The app, its server and its Vite config
libs/<area>/          What people do: listing, search, purchase, selling, ...
libs/entities/        What it is about: listing, order, seller, ...
libs/core/            How it works: configuration, widgets, permissions, ...
libs/shell/           What stands around the pages: header, menu, footer
libs/design-system/   Buttons, dialogs, tables, ...
libs/sources/         Where the data comes from, only for the server
tools/measure/        The scripts behind the numbers above
docs/                 How it is structured, and why
```

|                      |                                                                                                                                                                                                                                                     |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **The move to Vite** | [Migrating to Vite](docs/migrating-to-vite.md), [Builds](docs/builds.md), [Tests in contexts](docs/decisions/0030-tests-in-contexts.md)                                                                                                             |
| **How it is built**  | [Architecture](docs/architecture.md), [Building a library](docs/building.md), [The core](docs/core.md), [Decisions](docs/decisions/README.md)                                                                                                       |
| **What it can do**   | [The map](docs/map.md), [Components](docs/components.md), [Connections](docs/connections.md), [Layouts](docs/layouts.md), [White label](docs/white-label.md), [Personalisation](docs/personalisation.md), [Sign-in and permissions](docs/access.md) |
| **What it can't**    | [Known gaps](docs/known-gaps.md), [Later](docs/later.md), [Using it for real](docs/adopting.md)                                                                                                                                                     |

## License

The code is under the [MIT license](LICENSE). The demo pictures have licenses of their own, named in the `credits.txt` next to them in [`public/demo`](apps/marketplace/public/demo).
