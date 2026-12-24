# Growth

**Goal:** `nx build marketplace` takes more than 4 minutes on CI with nothing cached, ideally 5, in two runs in a row. On December 23, 2026 it took 43 seconds.

That is about 6 to 7 times the work. Each push measures it again.

## Rules

- Breadth before polish, but every piece makes sense on a marketplace. No copies.
- New code counts only if the app's routes or registrations reach it.
- One library per area, see [the rule](architecture.md#adding-something).
- Generate from descriptions where possible, and write the rest by hand.

## A round

1. Take the next batch below, about 500 to 1,000 components.
2. Describe it in the plan and the generator, with parallel agents in worktrees of their own.
3. Run lint, tests, build, server rendering and browser tests.
4. Commit per topic, push, and read the CI time.
5. Add a row to the log. Work out how many components are still missing.

## Batches

The numbers are guesses until the log says otherwise.

| #   | Batch                                                                                                                                                                           | Components | Hours (guess) |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------: | ------------: |
| 0   | Prepare: split tests across CI jobs (done), load registrations per area, one way to count components                                                                            |          0 |             1 |
| 1   | Personal: settings that resolve market, then group of users, then one person. Saved layouts, dashboards, columns and searches, content picked for a person, prices per customer |        800 |             3 |
| 2   | [Later](later.md): the areas that complete buying and selling (account, communication, earnings, advertising, community, product, blocks)                                       |        800 |             2 |
| 3   | [Later](later.md): the areas that run the company and the platform                                                                                                              |      1,600 |             3 |
| 4   | Settings, editor and preview for widgets, and builders for pages and dashboards                                                                                                 |      1,000 |             3 |
| 5   | Other ways to see the same things: table, board, calendar, timeline, map, comparison, print                                                                                     |        800 |             2 |
| 6   | Configuration: an editor for every part of a market, themes, rules, feature switches, setup guides                                                                              |        600 |             2 |
| 7   | More field types, layouts and interactions                                                                                                                                      |        500 |             1 |
| 8   | If still short: new areas, such as shipping, insurance, rentals, wholesale and a support desk                                                                                   |  as needed |               |

Server rendering must keep what is personal out of anything cached for everyone.

## Log

| Date       | Batch               | Components | Build from source on CI |
| ---------- | ------------------- | ---------: | ----------------------: |
| 2026-12-23 | start               |      1,938 |                    43 s |
| 2026-12-23 | 1 to 3, partly      |      8,818 |               3 min 2 s |
| 2026-12-23 | 2 to 3, almost all  |     10,205 |              7 min 40 s |
| 2026-12-23 | the same, again     |     10,205 |               4 min 8 s |
| 2026-12-23 | presets, not copies |      9,211 |              5 min 23 s |

CI hands out different machines, so one build says little: the last row is the median of 10, from 3 min 35 s to 6 min 31 s. The median of 6 builds before it was 6 min 42 s. The build should stay at 5 minutes or more, so no more widgets become presets for now. All of this is the Angular CLI. The app is built [with Vite](migrating-to-vite.md) since, which takes about half as long. To measure the CLI again: `gh workflow run benchmarks.yml --ref <branch> -f what=build -f setups=legacy -f rounds=10`.
