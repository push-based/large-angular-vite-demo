# Migrating to Vite

On December 23, 2026 the app and the tests of its 707 libraries moved from the Angular CLI's builders to Vite with [vite-plugin-ngp](https://push-based.github.io/vite-plugin-ngp/). This page is what we did, in order, and how much of it a tool could do. How long everything takes is in [Builds](builds.md).

The setup from before is still here as `build-legacy`, `serve-legacy` and `test-legacy`, to compare. The libraries themselves are still built with ng-packagr, for [incremental builds](builds.md#incremental-builds).

## The steps

"By a tool" says whether a program could do the step from what is already in `project.json`.

| #   | Step                                                                                                                                          | Where                                              | By a tool |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | --------- |
| 1   | Measure what you have now. Afterwards there is nothing to compare with                                                                        | `tools/measure`                                    | No        |
| 2   | Rename the old targets to `*-legacy`, so both setups work from one checkout                                                                   | `project.json`, `nx.json`                          | Yes       |
| 3   | Install the plugin, Vite 8 and Vitest 5                                                                                                       | `package.json`                                     | Yes       |
| 4   | Add `"type": "module"`. `ng new` doesn't write it, and without it `vite build` can't find the server it just built                            | `package.json`                                     | Yes       |
| 5   | Copy `index.html` from `src` to the app's folder, and name the script and the stylesheet in it                                                | `apps/marketplace/index.html`                      | Yes       |
| 6   | Turn the options of the build into a Vite config: `tsConfig`, `inlineStyleLanguage`, `ssr`, `allowedHosts`, `budgets`, `outputPath`, `port`   | `apps/marketplace/vite.config.mts`                 | Yes       |
| 7   | Add the new `build` and `serve`, with what Nx needs to cache them                                                                             | `apps/marketplace/project.json`                    | Yes       |
| 8   | Fix the code that only the CLI accepts: 11 components whose template reads a `private` member                                                 | `libs`, `tools/generate`                           | Partly    |
| 9   | Look for code that knows the names of the CLI's files. Our server kept only names with capital letters for a year, and Vite's have small ones | `apps/marketplace/src/server/pages.ts`             | No        |
| 10  | Write the test setup that `@angular/build:unit-test` brought along                                                                            | `vitest.config.mts`, `tools/testing`               | Yes       |
| 11  | Give every library the new `test`: one default in `nx.json`, and an empty target in each project                                              | `nx.json`, 681 × `project.json`                    | Yes       |
| 12  | Run all tests, and fix what depended on the old setup                                                                                         | [decision 30](decisions/0030-tests-in-contexts.md) | No        |
| 13  | Measure again, on the same machines and from the same checkout                                                                                | `npm run compare`                                  | No        |

Steps 5 to 7 are about 110 lines, step 10 is about 55. The 681 changed projects of step 11 look like most of the work and are one change by a script.

## What we got wrong

- **We worked around step 4.** Our config gave the server's files other names, 12 lines that `"type": "module"` makes unnecessary.
- **We only counted memory that was in use.** The CLI needs more than the 16 GB of a CI machine. The rest went to the disk, where our measurement didn't look. `npm run compare` counts it now, and says how long everything waited for it.
- **We measured a first start and an edit, and not what lies between.** Vite compiles a page when somebody opens it, so opening a second page belongs to the comparison.

## What an executor could take over

Most steps copy a setting from one file to another. An executor that takes the options of `@angular/build:application` could do that each time it runs, instead of once. The migration of the app would then be one line per target:

```diff
 "build": {
-  "executor": "@nx/angular:application",
+  "executor": "@push-based/vite-plugin-ngp:application",
   "options": {
     "browser": "apps/marketplace/src/main.ts",
```

It would replace steps 4 to 7 like this:

| Option today                                                                  | What the executor does with it                                               |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `index`, `browser`, `styles`                                                  | Adds the tags to `index.html` when Vite reads it. The file stays in `src`    |
| `tsConfig`, `polyfills`, `fileReplacements`, `budgets`, `inlineStyleLanguage` | Hands them to the plugin, which has them under the same names                |
| `server`, `ssr`, `security.allowedHosts`                                      | The plugin's `ssr`                                                           |
| `outputPath`                                                                  | Vite's folders, with the names `browser` and `server` that `server.ts` knows |
| `configurations`                                                              | Nx already merges them before the executor runs                              |
| `port`, `host`, `proxyConfig` of `serve`                                      | Vite's `server`                                                              |
| Options the plugin doesn't have, such as `serviceWorker`                      | Stops and names them, before anything is built                               |

A second one for `@angular/build:unit-test` could bring the test setup of step 10.

What stays for people is steps 1, 8, 9, 12 and 13: measuring, and code that depended on the old tools. Step 8 mostly goes away with [this fix in the plugin](https://github.com/push-based/vite-plugin-ngp/pull/190).

There is a prototype of this on the branch [`feat/vite-builders`](https://github.com/ChristopherPHolder/angular-marketplace/tree/feat/vite-builders/tools/vite-builders), for `build`, `serve` and `test`. They are builders of the Angular CLI, which Nx runs as well, so one implementation serves both. All tests and the build pass with it, and a `vite.config.mts` can still be added to what they do. Only steps 8 and 9 were left to do by hand.

Whether they become part of the plugin is discussed in [its issue 272](https://github.com/push-based/vite-plugin-ngp/issues/272): in which package they would live, whether they are meant to stay or only help while moving, and how the tests tell the plugin that they are tests.
