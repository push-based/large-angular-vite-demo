# 29. Every test once

Status: accepted. Adds to [6](0006-testing.md).

## Context

We had 8,218 test files with 33,487 tests. The generator wrote 28,060 of them. Without names and texts, only 854 of those were different. "Can be tried again when it fails" was there 1,602 times.

Such a copy finds a mistake in the generator, and then all copies find it. The first one is enough. Each still costs the same: a test file gets a DOM and an Angular of its own, which takes longer than most of the tests in it.

## Decision

- **The generator only writes the tests in [`tests.json`](../../tools/generate/tests.json).** These 336 files have every kind of test it can write. Whoever adds a new kind puts one file with it on the list.
- **Who may see a domain is one test for all of them:** [`who-may-see.spec.ts`](../../apps/marketplace/src/app/who-may-see.spec.ts) compares what the routes of each domain ask for with the plan. It names the domain that forgets its permission.
- **No tests for the data that fakes start with.** Tests that use a fake notice. A fake that decides something, like the server would, still has tests.
- Handwritten code keeps its tests, also where they look alike: "places every slot once" is about another template in every layout.

## What we no longer notice

- A mistake somebody makes by hand in generated code. Change the generator, or take the library over and give it tests.
- An address without a page behind it, or a domain that stays when a market switches it off, when that is only so in one domain. TypeScript still finds a page that doesn't exist.
