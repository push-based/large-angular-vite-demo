# Architecture

The app is thin and almost all code lives in libraries, following Nx's guidance on [folder structure](https://nx.dev/docs/kb/folder-structure.md) and [dependency rules](https://nx.dev/docs/kb/project-dependency-rules.md). Code follows the [Angular style guide](https://angular.dev/style-guide). The reasons behind this structure are in the [decisions](decisions/README.md).

## Layers

```mermaid
flowchart TB
  app["<b>App</b><br/>apps/marketplace: configuration and routes"]
  shell["<b>Shell</b><br/>around the pages: header, menu, staff frame"]
  areas["<b>Areas</b><br/>what people do: listing, search, purchase"]
  entities["<b>Entities</b><br/>what it is about: listing, order, seller"]
  core["<b>Core</b><br/>how it works: configuration, widgets, permissions<br/>with its fields, layouts and interactions"]
  ds["<b>Design system</b><br/>buttons, dialogs, tables"]
  toolkit["<b>Toolkit</b><br/>money, dates, ids"]
  sources["<b>Sources</b>, on the server<br/>where the data comes from"]
  server["<b>Server</b><br/>sessions, answers, what an area does there"]
  app --> shell --> core
  app --> areas --> entities --> core --> ds --> toolkit
  app --> server --> sources --> entities
```

Arrows are imports. A layer may import itself and every layer below it, never one above.

| Layer           | Folder                                             | Knows about                                                                                           |
| --------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `app`           | `apps/marketplace`                                 | Everything. It lists the areas, provides the services and starts the server                           |
| `shell`         | `libs/shell/<name>`                                | What stands around the pages, and how areas get an address. No area: the app tells it which there are |
| `area`          | `libs/<area>/<domain>/<type>`                      | One thing people do. Never another area                                                               |
| `entities`      | `libs/entities/<entity>/<type>`                    | One business object: its shape, how to load it and how to show it                                     |
| `core`          | `libs/core/<mechanism>/<type>`                     | How the app works. It has no idea what a bag or a review is. See [core](core.md)                      |
| `core`          | `libs/fields`, `libs/layouts`, `libs/interactions` | Pieces a market picks from: kinds of input, [layouts and behavior](layouts.md)                        |
| `design-system` | `libs/design-system/<component>`                   | How things look. No markets, no translations: it takes every text as an input                         |
| `toolkit`       | `libs/toolkit/<name>`                              | Small helpers without any look: money, dates, ids                                                     |
| `server`        | `libs/server/<name>`, `libs/server/areas/<area>`   | What only the server may know or decide. The browser asks it over HTTP and never imports it           |
| `sources`       | `libs/sources/<source>/<entity>`                   | One outside system. Only the server loads them, and the design system is off limits                   |

## Libraries and their parts

**An area is one library**, such as `libs/purchase`. The two largest, `selling` and `studio`, have one per domain instead. An entity, a mechanism of the core and an outside system are one library each. The design system, the toolkit, the fields, the layouts, the interactions, the shell and the server are one each as well. That makes 707, and each is built, tested and linted in one go.

**A library has parts**, in folders by domain and then by type, page or widget. Each part has an entry point of its own and is imported by its own path: `@marketplace/purchase/bag/data-access`. So a widget still loads on its own, and a part's `src/index.ts` is all the others see of it. [Decision 28](decisions/0028-one-library-per-area.md) has the reasons and the numbers.

The rules below are about parts, wherever they are.

## The app and its shell

`apps/marketplace` has the files that start it, its configuration, its routes, its styles and the tests that need everything. Nothing else: a page or a service goes into a library, even if only the app uses it.

What isn't about any area is in `libs/shell/<name>`:

| Library                  | Holds                                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `areas`                  | `mountArea`: gives an area and its domains an address, and an end where a page is missing or may not be opened |
| `market`                 | Header, menu and footer around every page of a market                                                          |
| `staff`, `staff-look`    | The same for the people who run a market, and the switch between both looks                                    |
| `account-menu`           | Signing in, or the places of whoever is signed in. Both frames show it                                         |
| `start`                  | The list of all markets                                                                                        |
| `not-found`, `no-access` | What stands there instead of a page                                                                            |
| `backend`                | How the app asks our server: its market, its token, and what happens when the answer is no                     |
| `preview`                | A draft of the studio on top of what is published                                                              |

**The address of an area**, such as `/market/orders`, leads to its first domain that the market has and the person may open. `overview` or `home` comes first if there is one.

**An area for staff** is one whose group in [`map.json`](../tools/map/map.json) is `company`, `market` or `platform`, and that takes a permission. It gets the staff frame, and its icon and place in the menu come from `staff-areas.ts` in `shell/staff`.

## Areas meet without importing each other

An order page shows a review form, but `orders` can't import `listing`. There are four ways across, all through [the core](core.md):

- a **widget** another area registered, placed by the market's layout
- an **action**, such as "add to bag", that one area offers and any area may ask for
- a **notification** that something happened
- a **route**

[Connections](connections.md) lists every one of them. Domains in the _same_ area may use each other's `data-access`.

## Server code of an area

Most areas need none: the server already reads and writes every entity, with [rules](access.md) for who may. An area gets a part `libs/server/areas/<area>` when something has to be decided where nobody can change it, such as running a workflow, checking a key or selling a seat only once.

It holds one Fastify plugin, named after the area:

```ts
export const insightsServer: AreaPlugin = async (app, { marketOf }) => {
  app.get(
    '/orders.csv',
    {
      onRequest: async ({ visitor }) => requirePermission(visitor, 'insights.exports.view'),
    },
    async (request) => {
      const { sellerId } = request.visitor;
      const orders = await marketOf(request).data.all('order', { filters: { sellerId } });
      // …
    },
  );
};
```

- **To add one**, write `"server": {}` next to the area's name in [`map.json`](../tools/map/map.json) and run `npm run libraries -- server/areas/<area>`. That creates the files and adds the plugin to the list the server registers. More of the core goes into `"server": { "core": ["documents"] }`.
- **Its address** is `/api/markets/<market>/areas/<area>/…`.
- **`request.visitor`** is who is asking, from their session. `requireSignedIn`, `requirePermission` and `can` come from `server/session`. Check in `onRequest`, before the body is read.
- **`marketOf(request)`** has the market's configuration, its data and its audit log. The data comes unchecked: the route decides what this person may see of it. The same goes for writing: `data.create` and `data.change` ask who did it, for the history and the messages to others, and not whether they may.
- **`listen`** hears every change in every market once it is stored, and **`markets()`** has all of them for what happens without a request, such as a clock. Stop the clock in an `onClose` hook.
- **`check`** has a say before somebody changes something on a page, for rules that depend on the market: whether an article may go online without a second pair of eyes. What it throws refuses the request, and it can add to what is stored.
- **`market.people`** finds somebody with what they may do right now, also while they are away, and tells them something. Whatever happens in somebody's name asks for them each time: people leave, and permissions change.
- **Cookies, forged requests, error messages and caching** are taken care of before the plugin runs.
- **State** belongs inside the plugin function, by market. A variable of the module would be shared by all of them.
- **Rules that both sides need** go into `<area>/<domain>/util` as plain functions.
- **Tests** ask it over HTTP: `createPluginServer(plugin, { items })` from `server/testing`.

[`server/areas/insights`](../libs/server/areas/insights/src/lib/insights-server.ts) is a small example with all of it.

## The server's own parts

What every area needs from the server is in `libs/server/<name>`, one part for each job. The [map](map.md) lists them with their purpose. They build on each other in this order:

1. `http`, `session` and `sources`: how requests are answered, who sends them, and where data comes from.
2. `open-market`: a market that is running, with its data, its history and its audit log. Every request below `/markets/<market>` has it as `request.market`.
3. `entities`: reading and changing everything a market has. **Who may do what is decided here and nowhere else**, in `entity-access.ts`.
4. The rest, each with routes of its own: `sign-in`, `settings`, `search`, `live`, `reports`, `publishing` and so on. Only a few of them know each other.

The app puts them together in `api.ts`. It also holds the lists of what exists, and the tests that need all of it, such as "does every text have a translation?".

Routes are tested on a small server with only them: `createMarketServer((app) => app.register(mapRoutes), { prefix: '/maps' })` from `server/testing`. It has the same sessions, checks and errors as the real one.

## Library types

```mermaid
flowchart TB
  app --> registration
  registration -. "import()" .-> shell
  registration -. "import()" .-> widget
  shell -. "import()" .-> feature
  feature & widget --> ui & data-access
  data-access --> contract
  ui & contract --> util
  data-access --> util
```

| Type           | Holds                                                                                        | May use                                        |
| -------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `registration` | The names of what an area has, and where to load it. Written by `npm run libraries`          | `shell`, `widget`, `ui`, `data-access`, `util` |
| `shell`        | A domain's routes, in a library named `feature-shell`. Also `shell/areas`, which mounts them | `feature`, `data-access`, `util`               |
| `feature`      | One page, or a few that always change together                                               | `ui`, `data-access`, `util`                    |
| `widget`       | One block a market can place on a page, in all its designs                                   | `ui`, `data-access`, `util`                    |
| `ui`           | Components, directives and pipes. Never `HttpClient`                                         | `ui`, `util`                                   |
| `data-access`  | State, requests and guards                                                                   | `data-access`, `contract`, `util`              |
| `contract`     | What a source has to deliver. Only types                                                     | `util`                                         |
| `server`       | What runs on the server only: Fastify plugins, sessions and rules, and the sources           | `server`, `contract`, `util`                   |
| `util`         | Types, abstract services and plain functions. For entities: `model`                          | `util`                                         |
| `testing`      | Fakes and sample data, for specs                                                             | `testing`, `data-access`, `contract`, `util`   |

A feature may not import another feature. Nx's docs differ on this: one page allows it, [another](https://nx.dev/docs/guides/enforce-module-boundaries/tag-multiple-dimensions) doesn't. We take the strict version, because features that import each other can't be lazy-loaded or rebuilt separately.

A `ui` library that needs a service that does real work asks for an abstract class from `util`. [How core libraries fit together](building.md#how-core-libraries-fit-together) explains it.

## Lazy loading

The app loads each domain's shell with `import()`, and the shell loads each page the same way. Widgets, layouts and fields are loaded when a market's configuration names them. A static import of any of these puts it in the main bundle for everyone.

Each area says what it has in `libs/<area>/registration`: its pages, widgets and actions by name, and where to load each of them. `layouts` and `fields` do the same. It also has the words the studio shows for them, loaded only there. `npm run libraries` writes them, and the app only lists the areas. So a new widget changes the registration of its own area.

## Enforcement

Every library carries tags in its `project.json`, and ESLint checks each import against all of them:

| Tag          | Example           | Checks                                                                                       |
| ------------ | ----------------- | -------------------------------------------------------------------------------------------- |
| `layer:`     | `layer:area`      | Only downward                                                                                |
| `scope:`     | `scope:listing`   | Areas don't import each other. `scope:server` are the server's own parts, which know no area |
| `type:`      | `type:feature`    | The table above                                                                              |
| `mechanism:` | `mechanism:media` | The part of the core. Only `account` and the server's own parts may use `authentication`     |

The rules are the `depConstraints` in [`eslint.config.mjs`](../eslint.config.mjs). `nx lint` also fails on:

- circular dependencies between libraries
- a relative import into another library, instead of its `@marketplace/...` path
- an npm package that isn't in `package.json`
- `peerDependencies` out of step with a library's imports
- reading the user agent, or a variable that all visitors on the server would share

That no code of the server ends up in what visitors download is also checked after a build, in [`browser-files.test.mjs`](../apps/marketplace/ssr-tests/browser-files.test.mjs).

`npm run libraries -- --check` is stricter: the import also has to be [in the plan](map.md). It is how we know that the plan and the code still agree.

**ESLint only sees libraries.** What the parts of one library use of each other is checked by `npm run libraries`, with the same rules and the plan. CI runs both.

## Adding something

Almost everything new is a part of a library that exists. Describe it in [`tools/map/map.json`](../tools/map/map.json), then run:

```sh
npm run map                               # check the plan and rewrite its docs
npm run libraries -- listing/questions    # create the files around the code
```

| What is new                                           | Where it goes                      | A new library?                          |
| ----------------------------------------------------- | ---------------------------------- | --------------------------------------- |
| A page, a widget, a store, a helper                   | A part of its domain               | No                                      |
| A domain, such as gift cards                          | A folder in its area               | No. Yes in an area with `"split": true` |
| What an area decides on the server                    | `server/areas/<area>`              | No                                      |
| A design system component, a kind of field, a layout  | A part of that library             | No                                      |
| An area                                               | `libs/<area>`                      | **Yes**                                 |
| An entity, a mechanism of the core, an outside system | `libs/entities/<entity>` and so on | **Yes**                                 |

The scripts know this rule from the plan and create the right files. Don't use Nx's own generator here: it doesn't know the tags or the plan. [Building a library](building.md) covers what goes inside.

## When to split

**A library**, when it is too large for one team or takes too long to build and test: `"split": true` makes an area one library per domain. `npm run libraries` says when, at 20,000 lines, and CI fails until it is done. More libraries aren't faster by themselves, because each one starts all the tools again.

**A part**, when visitors shouldn't download both halves at once, or when one half is for others and the rest is private. Keep together what always changes together: a list and its detail page can share a feature, with [one line in the plan](decisions/0026-the-app-is-a-shell.md#pages-that-change-together).

Don't prepare anything for later. `npm run libraries -- --check` fails for a part that nobody uses.

## What Nx advises, and where we differ

We follow it in most things: folders by business domain and not by type, a shell per domain, thin apps, tags for scope and type, and [a tag of its own for server code](https://nx.dev/docs/guides/enforce-module-boundaries/tag-multiple-dimensions).

| Nx says                                                                                                                                                                                          | What we do                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "You should not just go and create a library for each component. That's probably too much." ([Architecting Angular applications](https://nx.dev/blog/architecting-angular-applications))         | We follow it since we measured what it costs: [decision 28](decisions/0028-one-library-per-area.md). The whole design system is one library, and so is an area |
| The time saved "may not warrant using incremental builds with Esbuild for Angular" ([Incremental builds](https://nx.dev/docs/kb/setup-incremental-builds-angular.md))                            | They are right, so building from source is [our default](builds.md).                                                                                           |
| "Keep the number of library types low", with four of them as the example ([Dependency rules](https://nx.dev/docs/kb/project-dependency-rules.md))                                                | **We have ten.** Each stops an import that the others would let through, see [decision 26](decisions/0026-the-app-is-a-shell.md#fewer-types-of-library)        |
| "A common mistake is to think too much about the ideal end goal and prepare things 'just in case'." ([Architecting Angular applications](https://nx.dev/blog/architecting-angular-applications)) | We follow it, with a check for libraries nobody uses. The first version of our plan didn't                                                                     |
| "Don't split what always changes together." ([Project size](https://nx.dev/docs/kb/project-size.md))                                                                                             | We follow it: an area is one library                                                                                                                           |
