# 6. Test through the DOM, with real collaborators

Status: accepted. [29](0029-every-test-once.md) says how many.

## Context

Tests that reach into component instances and mock their collaborators break on refactoring and can pass while the app is broken.

## Decision

Follow Younes Jaaidi's Pragmatic Angular Testing, installed as the [`angular-testing`](../../.claude/skills/angular-testing) skill:

- Find elements by role and name, and click them as a user would.
- Use the real store or router. When something must be replaced, such as the network, write a fake instead of a mock.
- Each test calls a setup function, instead of sharing variables through `beforeEach`.
- Test files run isolated: `isolate: true` in `nx.json`. Angular's default lets files share a process when there are more files than workers. With 16 cores everything was green. On a CI machine with 4 cores, tests of `core/layout/ui` failed because one file saw what another had left behind. With a single worker, 20 of its 62 tests did.

Tests run in jsdom, Nx's default.

## Open question

The skill prefers Vitest's Browser Mode, which tests in a real browser. We would try it once there are layouts or browser APIs that jsdom can't test.

## Sources

- [Angular testing cookbook](https://cookbook.marmicode.io/angular/testing), Marmicode
- [Pragmatic testing strategy](https://cookbook.marmicode.io/angular/pragmatic-testing-strategy)
- [Fake it till you mock it](https://cookbook.marmicode.io/angular/fake-it-till-you-mock-it)
- [marmicode/skills](https://github.com/marmicode/skills)
