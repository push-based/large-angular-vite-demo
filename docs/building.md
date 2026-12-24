# Building a library

How the code is written, for people and for agents. [Architecture](architecture.md) says which library may use which, and [the map](map.md) lists them all.

## Start from the plan

Every part of every [library](architecture.md#libraries-and-their-parts) is listed in [`tools/map/map.json`](../tools/map/map.json). One command creates the files around it, or refreshes them:

```sh
npm run libraries -- design-system/button   # create what starts with this path
npm run libraries                           # refresh all: dependencies, tags, TypeScript paths
npm run libraries -- --check                # change nothing, fail if something is out of step or used by nobody
```

It never touches `src` once that exists. It fails when code imports a library that the map doesn't allow. `toolkit` and `design-system` are free to use everywhere above them, so the map doesn't list those imports.

A part with `origin:generated` in its `README.md` has code written by the generator. Remove that line before changing it by hand, or your changes are overwritten.

## Rules for the code

- Follow the [Angular style guide](https://angular.dev/style-guide): signals, `input()` and `output()`, `inject()`, native control flow, `@Service()`, no `Component` or `Service` suffix, `protected` for what only the template uses, `readonly` wherever possible.
- One file per class, in `src/lib/<name>/<name>.ts` with its `.html`, `.scss` and `.spec.ts`. A template of a few lines can stay inline. Export the public parts from `src/index.ts`.
- Selectors start with the library's prefix: `ds-button`, `core-widget-host`, `listing-gallery`.
- Between 50 and 600 lines per part, tests included. No filler: every line does something a real app needs.
- Never import another library through a relative path.
- Made-up names and data only. Nothing from a real person, client or listing.

## Colors, sizes and movement

Components use these CSS variables and never a fixed color. A market sets them in its theme.

| Variables                                                                                                                                                                                                         | For                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--color-primary`, `--color-on-primary`, `--color-background`, `--color-surface`, `--color-text`, `--color-text-muted`, `--color-border`, `--color-success`, `--color-warning`, `--color-danger`, `--color-focus` | Colors                                                                                                                                                                                                                                                                                                                                                    |
| `--radius`, `--radius-button`, `--radius-card`, `--shadow`                                                                                                                                                        | Corners and depth. The two for buttons and cards fall back to `--radius`                                                                                                                                                                                                                                                                                  |
| `--space`                                                                                                                                                                                                         | The unit of distance, 4px by default: `calc(var(--space) * 3)`                                                                                                                                                                                                                                                                                            |
| `--font-body`, `--font-heading`                                                                                                                                                                                   | Fonts                                                                                                                                                                                                                                                                                                                                                     |
| `--motion`                                                                                                                                                                                                        | How long a movement takes. `0s` for people who asked for less of it                                                                                                                                                                                                                                                                                       |
| `--frame-top`, `--frame-bottom`, `--frame-height`, `--frame-safe-bottom`, `--frame-over`, `--frame-edge`                                                                                                          | Set by the frame for the page in it: the height of its bars at the top and the bottom, the height left between them, the safe area the page has to respect itself, how much of the page lies under a see-through header, and how far its own content stays from the sides. Always with a fallback: `var(--frame-top, 0px)`, `var(--frame-height, 100dvh)` |
| `--hero-height`                                                                                                                                                                                                   | How tall the page wants what it opens with, on large screens: `min-block-size: max(var(--hero-height, 0px), 26rem)`. A hero that ignores it is as tall as its content                                                                                                                                                                                     |
| `--bar-row`, `--bar-only`, `--bar-rest`                                                                                                                                                                           | Set by a page template around what it keeps in a bar at the bottom of the window: how the things in it stand, how to show what only the bar says, and `none` for what it has no room for. `display: var(--bar-row, grid)`, `var(--bar-only, none)`, `var(--bar-rest, block)`                                                                              |
| `--ease-out`                                                                                                                                                                                                      | How movements slow down                                                                                                                                                                                                                                                                                                                                   |
| `--text-section`                                                                                                                                                                                                  | The size of a heading above a part of a page                                                                                                                                                                                                                                                                                                              |

## Phone and desktop

**One component and one HTML for every screen. CSS does the switching.** The server never guesses the device, so what it sends is right for everyone, can be cached for everyone and needs no correction in the browser.

- Phone and desktop still get designs of their own: a menu is a bar at the bottom on a phone and a column beside the page on a desktop, a filter panel is a sheet or a sidebar. It is the same element, placed and styled differently.
- Frames and page templates follow the window: `@media (width < 48rem)`. Everything smaller follows the space it gets: `@container (width < 40rem)`.
- Every slot and every widget is in the page **once**. Never draw something twice and hide one.
- Never choose markup in TypeScript by screen size: no `isMobile`, no `matchMedia` around an `@if`, no reading of the user agent. Resizing or turning a phone may not rebuild anything.
- When only the _behavior_ differs, such as whether a panel is modal, ask `matchMedia` at the moment it happens, in the event handler.
- Hover effects go in `@media (hover: hover)`, larger touch targets (44px) in `@media (pointer: coarse)`. It works from 320px wide.

## Directives and functions

- **Something that happens on an element is a directive**: listening, animating, observing, setting classes or attributes. Not a function that is handed an element. Combine them with `hostDirectives`.
- **Something shown differently is a pipe.** Something with state or that reaches outside is a service.
- **Reading an input is a `transform`:** `options = input(DEFAULTS, { transform: readOptions })`, so nobody has to remember to call it.
- A plain function takes data and returns data. Export it only when another library needs it.

## Text

Write English in the template and put it through the `text` pipe from `core/localization/ui`: `{{ 'Add to bag' | text }}`. The English text is the key a market replaces it by. Prices go through `money`, dates through `date`.

`design-system` doesn't know about markets. It takes every text as an input or as content, with no default.

## Loading data

- Always through a repository in `data-access`, which uses `ApiClient`.
- With `resource()`, and with an `id` that says exactly what it holds, such as `` `listing:${id}` ``. The server sends the loaded value along, so the browser starts with it instead of loading again.
- Show all of: loading (a skeleton of the same size), empty, failed (with a way to try again) and loaded.

## Widgets

A widget gets what it was placed with from `injectWidget()`, at construction:

```ts
export class GalleryWidget {
  private readonly widget = injectWidget<GalleryOptions>();
  protected readonly design = this.widget.design ?? 'thumbnails-below';
}
```

It never assumes which page, slot or neighbor it has. It asks for things to happen with `Actions`, and says things happened with `Notifications`.

## How core libraries fit together

`ui` may not import `data-access`. When it needs a service that does real work, `util` holds an abstract class with that name (`WidgetRegistry`, `Actions`, `ApiClient`), `data-access` extends it, and a `provideX()` function connects the two. State without outside effects (`MarketStore`, `Session`, `Notifications`) lives in `util` directly.

## Tests

Follow the [`angular-testing` skill](../.claude/skills/angular-testing/SKILL.md): it is this repo's testing guide.

- Handwritten code has tests. Not `contract` libraries, which hold nothing but types, and not the standard checks of routes, which [the app tests for all domains at once](decisions/0029-every-test-once.md).
- Nothing is tested twice. The generator only writes the tests in [`tests.json`](../tools/generate/tests.json).
- Test what a person or caller can see: a component through the DOM, a service through its public methods.
- Use the real thing by default. Fake only what leaves the browser, with the fakes in the `testing` libraries.
- Three to eight tests for most libraries. Each covers one behavior that could really break. No "it creates the component" tests.
- We run in jsdom, which has no layout, `matchMedia`, `IntersectionObserver` or `showModal()`. Check that such an API exists before calling it, so the component also survives the server and old browsers.
- A `testing` library is only imported by specs.

## No copies

If two components only differ in names, texts or fields, they are one component that takes the difference as data. A settings form is a schema for the shared form, a loading state is one of the shared shapes, and a report is a description for the shared report page.

A widget that only lists or counts records is a [preset](core.md#widgets-that-are-another-one-with-other-options), and needs no code of its own.

`npm run duplicates` finds components with the same template and the same code, and fails if there are any. `npm run duplicates -- orders/` looks at one area. With `--similar`, it also lists those that only share the template: each of them needs a reason.

## Checking your work

```sh
npx nx run-many -t lint test build -p design-system,purchase
npx nx test design-system --include=button   # only one part
npx prettier --write libs/design-system/button
```

## Several people or agents at once

- Stay in the folders you own. Don't edit `tools/`, the root files or another library to make yours work: say what is missing instead.
- **Commit continuously, one topic per commit**, as soon as it passes its checks: one component family, one layout, one server plugin, one domain. If the message needs an "and", it is probably two commits.
- Generated code is committed apart from the generator that wrote it, one domain, entity or source at a time.
- Commit only your own folders: `git add libs/x && git commit -m "feat: …" -- libs/x`. If git says the index is locked, wait a second and try again.
- Run `npm run libraries` before committing, so `package.json` and `project.json` match the code.
- Never use `git stash`, `git reset`, `git checkout <file>` or `git add -A`: they touch other people's work.
