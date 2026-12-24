# 30. A context for every test file, not a process

Status: accepted. Changes how test files are kept apart in [6](0006-testing.md).

## Context

Every test file got a process of its own, with a new jsdom and a new Angular. For most files that took longer than their tests.

## Decision

[`vitest.config.mts`](../../vitest.config.mts) runs the tests with Vitest's `vmForks`: a process stays, and each file gets a context of its own in it. Files still can't see what another one left on `window`, in the document or in `localStorage`. What a test changes on Node's `process` does stay for the files after it.

On CI, for the design system, account and purchase, the middle of 5 runs:

|                         | Time  | Most memory |
| ----------------------- | ----- | ----------- |
| A process for each file | 122 s | 2.6 GB      |
| `vmForks`               | 50 s  | 4.9 GB      |
| `vmThreads`             | 52 s  | 5.4 GB      |

All tests together, with the seven projects below as they were, take 13 minutes instead of 18 when the parts are added up. That is the middle of 3 runs, and a machine needs 5.7 GB instead of 3.8. The gain is smaller because a project with one or two test files gets slower: Vite then compiles Angular for it, instead of leaving it to Node.

Seven projects keep a process for every file, because some of their tests fail in a context: `marketplace`, `server`, `listing`, `venues`, `selling-editor`, `sources-demo` and `sources-finance-provider`. What we saw there: Node doesn't accept a buffer or an address from another context, `crypto.subtle` is missing, and Angular code that still runs after its test finds no `ngDevMode`.

## What else we looked at

- **Vitest's file cache** (`fsModuleCache`): 115 s instead of 117 when run again, so it isn't worth another cache.
- **Domino instead of jsdom:** Testing Library needs a global `document`, and most files failed.
