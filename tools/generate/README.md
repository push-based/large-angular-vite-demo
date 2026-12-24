# The generator

Writes the libraries nobody wrote by hand, from [the plan](../map/map.json). `index.mjs` explains how to run it. The code it writes follows [docs/building.md](../../docs/building.md) like any other code: no filler, real behavior.

It can write tests for all of it, but only writes those in [`tests.json`](tests.json): [every test once](../../docs/decisions/0029-every-test-once.md).

## Names other libraries rely on

The names below are a contract between the generators, the app and handwritten code.

| Library                           | Exports                                                                                                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fields/<type>`                   | One component per surface: `<Type>Display`, `<Type>CardLabel`, `<Type>Filter`, `<Type>FormInput`, `<Type>ComparisonCell`, `<Type>TableCell`, `<Type>Settings` |
| `entities/<entity>/model`         | `interface <Entity>` with `id` (`source:id`), `<Entity>Draft`, statuses with labels, rules as plain functions                                                 |
| `entities/<entity>/contract`      | `interface <Entity>Source extends DataSource<<Entity>, <Entity>Draft>` plus what is special about it                                                          |
| `entities/<entity>/data-access`   | `<Entity>Repository implements <Entity>Source`, talking to `markets/<market>/<entities>`                                                                      |
| `entities/<entity>/ui`            | `<Entity>Card`, `<Entity>Row`, … one per view in the plan, each with `<entity> = input.required<<Entity>>()`; the skeleton has none                           |
| `entities/<entity>/testing`       | `<entity>Mother` with `.build(changes?)` and `.list(count)`, `<Entity>RepositoryFake`, `provide<Entity>RepositoryFake()`                                      |
| `sources/<source>/<thing>`        | `create<Source><Thing>Source(market, connection)`                                                                                                             |
| `<area>/<domain>/data-access`     | `<Domain>Store`; for each action the plan sends here, a handler named after it: `bag.add` → `bagAdd: ActionHandler`                                           |
| `<area>/<domain>/ui`              | Its small parts                                                                                                                                               |
| `<area>/<domain>/feature-<page>`  | `<Page>Page`; a detail page takes the route parameter `id`                                                                                                    |
| `<area>/<domain>/widget-<widget>` | `<Widget>Widget`                                                                                                                                              |
| `<area>/<domain>/feature-shell`   | `routes: Routes`; the first page at `''`, the others at their slug, detail pages with `/:id`                                                                  |

Names come from `names.mjs`: `pascal('360 view')` is `View360`.

- **Plural in addresses:** `entities.mjs` decides, such as `categories`.
- **Page names** in the configuration are full paths: `listing/details/listing-details`. So are widget names: `listing/details/gallery`.
- **Context:** a page about one thing passes `{ <entity>Id: id }`, such as `{ listingId: 'demo:12' }`.
- **The app** mounts a domain at `/:market/<area>/<domain>`.
- **Permissions:** a domain whose access is `permission` asks for `<area>.<domain>.view` to open its pages, and `<area>.<domain>.manage` to change things: `permissionFor()` in `names.mjs`.
- **Requests** go to `/api/markets/:market/<entities>`: `GET` with the parameters of `toQueryParams()` or `?ids=a,b`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`.

- **Forms that aren't about an entity** use two more addresses, whose answers are plain objects with the names of the form's fields:
  - `POST /api/markets/:market/requests` with `{ kind, about?, answers }` answers `{ id, kind, about?, answers, status: 'sent', sentAt }`. `kind` is where it was asked, such as `product/bookings/time-slots`, and `about` the id of a listing. `GET` on the same address with `?kind=` answers the ones of the current person as a page: `{ items, total, page, pageSize }`.
  - `GET` and `PUT /api/markets/:market/settings/<area>/<domain>/<page>` read and replace settings. `GET` answers `{}` when nothing was saved.
- **What listings say:** `areas/kits.mjs` exports `kitAttributes(kind)`: the attributes the widgets for a kind of product look for in `listing.attributes`, as `[{ name, label, type, unit?, options?, example }]`. A table such as a service history is a list of texts with `|` between the cells. A widget says so when a listing doesn't have what it shows.

## Kinds of things

`entities.mjs` describes each one, and `entities/looks.mjs` says what is special about its views.

- **What it is called:** `{{ order | orderTitle }}`, the pure `<Entity>TitlePipe`.
- **How it stands:** `<entity-order-label [order]="order" />` is only the badge of the status. The few things without one, such as an address, show their name there.
- **Where it leads:** cards, rows and tiles take `link`, a path within the market. Those of a listing also open in place with `openHere`, and then say `opened`.
- **Buttons** go into the slot `actions`: `<button slot="actions">`.
- **Choosing one:** `<entity-order-picker [orders]="orders" [(value)]="id" />`. With `remote`, it says `searched` and shows what comes back.

## Sources

- **`sources/made-up/world`** holds the people, listings, orders and streets every stand-in talks about, and the three accounts to sign in with. It is the only library every source may use.
- **`sources/demo`** is a backend in memory: `sources/demo-entities.mjs` says what is special about each kind of thing.
- **The others** are systems a client already has. `sources/outside/<system>.mjs` describes one: what it calls our fields and statuses (`renames`, `values`), how it writes money and dates (`style`), and how it is asked (`dialect`). What fits no description, such as a search or a map, is written down in `sources/code/<system>/`.

`create<System>Connection({ fetch?, key?, now?, wait? })` works without arguments: then a stand-in answers the same requests from memory. With `fetch` it asks the real system.

Sources that can't do something list it in `cannot: ['create', 'change', 'remove']`, and answer with an `ApiError` of status 405. A step a status doesn't allow is a 409.

## Making a generated library yours

Remove the line with `origin:generated` from its `README.md`. From then on the generator leaves it alone.
