# Angular marketplace

A demo of what a large enterprise Angular codebase feels like to work in: one app in an [Nx](https://nx.dev) workspace that can become any marketplace and sell anything.

What it sells, how it looks, how pages are arranged and which features exist come from the backend. The same build runs a sneaker shop, a site for flats, an art auction and a wholesaler. Everything in it is made up. The server forgets it when it stops, unless it is given a file to keep it in. [Using it for a real marketplace](docs/adopting.md) says how, and what is only a stand-in.

It has 162 libraries with 1,819 parts and 1,938 components, about 617,000 lines and 10,800 tests. The core, the design system, the server and the special tools are written by hand, much of the rest [is generated](tools/generate/README.md) and says so in its README. [The map](docs/map.md) shows all of it.

## Commands

```sh
npm install
npx nx serve marketplace              # dev server on http://localhost:4200
npx nx serve-ssr marketplace          # production server on http://localhost:4000
npx nx build marketplace              # production build, from source
npx nx run-many -t lint test build    # everything
npx nx affected -t lint test build    # only what your changes affect
npm run map                           # check the plan and rewrite its docs
npm run libraries -- --check          # do the code and the plan still agree?
npm run generate -- listing/questions # write the code of generated libraries again
npx nx graph                          # see the projects and how they depend on each other
```

## Layout

```
apps/marketplace/     The app, and its server with the demo markets
libs/<area>/          What people do: listing, search, purchase, selling, ...
libs/entities/        What it is about: listing, order, seller, ...
libs/core/            How it works: configuration, widgets, permissions, ...
libs/fields/          Kinds of input a market can ask for
libs/layouts/         Frames and page templates a market can pick
libs/interactions/    Ways to react that a market can pick
libs/design-system/   Buttons, dialogs, tables, ...
libs/toolkit/         Money, dates, ids, ...
libs/sources/         Where the data comes from, only for the server
tools/                The plan, and what writes files from it
docs/                 How it is structured, and why
```

## Docs

- [Architecture](docs/architecture.md): layers, library types, the lint rules that enforce them, and how to add a library
- [Building a library](docs/building.md): how the code is written and tested, for people and agents
- [The map](docs/map.md): every area, domain, page and widget
- [Later](docs/later.md): what we left out for now, and how to pick it up
- [Known gaps](docs/known-gaps.md): what the demo doesn't do, or not well
- [Using it for real](docs/adopting.md): setup, settings, what is a stand-in and how to replace it
- [Connections](docs/connections.md): how the areas work together, and what a change reaches
- [Layouts and interactions](docs/layouts.md): what a market can arrange and how it behaves
- [Components](docs/components.md): every widget design and block
- [The core](docs/core.md): how configuration, widgets, the catalog and notifications work
- [White label](docs/white-label.md): what a client can change, switchable features and pluggable data sources
- [Personalisation](docs/personalisation.md): what a group of users or one person can have their own way
- [Sign-in and permissions](docs/access.md): who can see and do what, and where it is checked
- [Builds](docs/builds.md): how long everything takes, and the two ways to build
- [Migrating to Vite](docs/migrating-to-vite.md): how we left the Angular CLI's builders, step by step
- [Decisions](docs/decisions/README.md): what we chose, why, and the sources behind it
