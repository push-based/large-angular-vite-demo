# Using it for a real marketplace

This was built as a demo. You can run it, keep what people do and sign real people in, but **it is not ready to take money from strangers.** This page says what works, what is a stand-in, and how to replace each one.

## Run it

Needs Node 24 or newer.

```sh
npm install
npx nx build marketplace
node dist/apps/marketplace/server/server.mjs    # http://localhost:4000
```

Or as a container. The server is one bundle, so the image holds Node and the build, with no packages.

```sh
docker build -t marketplace .
docker run -p 4000:4000 -v marketplace-data:/data \
  -e DEMO=false -e ADMIN_EMAIL=you@example.com -e ADMIN_PASSWORD='a long one' \
  -e NG_ALLOWED_HOSTS=localhost \
  marketplace
```

## Settings

All from the environment. A value that makes no sense stops the server at the start.

| Variable                        | Without it       | What it does                                                            |
| ------------------------------- | ---------------- | ----------------------------------------------------------------------- |
| `PORT`, `HOST`                  | `4000`, all      | Where it listens                                                        |
| `NG_ALLOWED_HOSTS`              | `localhost`      | The host names pages may be asked for, with commas. **Set your domain** |
| `TRUST_PROXY`                   | `false`          | `true`, or how many proxies are in front, or their addresses            |
| `LOG_LEVEL`                     | `warn`           | Of the request log                                                      |
| `DATA_FILE`                     | nothing is kept  | The SQLite file. The container uses `/data/marketplace.db`              |
| `DEMO`                          | `true`           | `false` closes the demo sign-in, see [below](#sign-in)                  |
| `LIVELY`                        | `true`           | In a demo: `false` keeps made-up people from bidding and answering      |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | needed if closed | The one staff account. The password needs 10 characters                 |
| `SESSION_HOURS`                 | `12`             | How long somebody stays signed in at most                               |
| `SESSION_IDLE_MINUTES`          | no limit         | How long they may do nothing                                            |
| `MARKETS`                       | all              | The addresses of the markets to serve, with commas                      |
| `MARKETS_DIR`                   | none             | A folder with [markets of your own](#a-market-of-your-own)              |
| `INTERNAL_ORIGIN`               | itself           | Where the server asks its own API while it draws a page. Rarely needed  |

Behind a proxy that does TLS, set `TRUST_PROXY=1`. Without it the cookies aren't marked `Secure`, and the limit on attempts counts the proxy's address for everybody.

## A market of your own

```sh
npm run new-market -- boats --name "Boats" --currency CHF
MARKETS_DIR=markets MARKETS=boats node dist/apps/marketplace/server/server.mjs
```

This writes `markets/boats.json`. A market looks like its **preset** (`--preset`, such as `"clean shop"`) and does business like a market that exists (`--like`): the same modules, catalog, menu, colors and sources. To differ, add a `configuration` to the file. Each section in it replaces the whole section, see [white label](white-label.md) for what there is.

Staff can also open a market in the studio. With `DATA_FILE` it is still there after a restart, as is what they publish. A published version then wins over what the code or the file says.

A new market is filled with made-up listings and people, like every other. See [data](#data-and-outside-systems).

## What works

- Every page and flow of the demo, rendered on the server.
- Permissions are checked on the server for every request, see [access](access.md).
- Session cookies scripts can't read, protection against forged requests, limits on attempts, two-step sign-in with an authenticator app.
- With `DATA_FILE`: what people change in the data (listings, orders, offers, bookings, messages and the rest of the `demo` source), accounts, teams, sessions, second steps, uploaded pictures, sent forms, history, audit log, published versions and markets opened in the studio.
- With `DEMO=false`: only accounts with a password get in. Passwords are stored as salted PBKDF2 hashes, sessions by the hash of their token.

## What is a stand-in

### Storage

`Storage` ([`toolkit/storage`](../libs/toolkit/storage/src/lib/storage.ts)) is named lists of JSON values. There are two: in memory, for tests and the demo, and [SQLite](../libs/server/storage/src/lib/sqlite-storage.ts), which comes with Node.

**Its limits.** One server process only: it reads into memory and two would not see each other. No transactions across lists, no migrations, no search inside the database. Secrets for two-step sign-in, and tokens of an identity provider, are in the file unencrypted, so protect it and its backups. Back it up while the server is stopped, with the `-wal` file next to it.

**Still only in memory**, so gone after a restart:

- what areas keep themselves in `libs/server/areas`: pricing rules, shipping profiles, fraud and moderation decisions, account closings, loyalty rewards taken, handovers and service files, held seats and scanned tickets, contracts
- settings saved through `server/settings`
- the stand-ins of outside systems (`commerce-platform`, `identity-provider`, `payment-provider` and the others)
- tracked views, limits on attempts, unfinished sign-ins and e-mail codes

**To replace it:** for one server, have more places take a `Storage`. For more than one, this is the wrong shape: write sources against a real database, one contract at a time, and give `SessionStore` a shared store.

### Sign-in

With `DEMO=true`, the default, **anybody can sign in as staff**. Never put that online with anything real in it.

With `DEMO=false` the demo people can't sign in, markets that name `identity-provider` use our own accounts, and you have one administrator. What is missing:

- **No e-mail.** Codes to open an account or get back into one are written to the server's log. Pass a real `sendCode` in [`server.ts`](../apps/marketplace/src/server.ts) that calls your mail service.
- **One staff account.** There is no way to invite more staff.
- Closing an account records the wish and doesn't delete the account.
- No passkeys that survive, no social sign-in, no check against leaked passwords.

**To use an identity provider:** write a source that fulfils `AuthenticationSource` ([contract](../libs/core/authentication/contract/src)), as [`identity-provider`](../libs/sources/identity-provider) does against its stand-in, and name it in a market's `sources`. The closed mode removes that name again, so change `withOwnAccounts` in [`own-markets.ts`](../apps/marketplace/src/server/markets/own-markets.ts) too.

### Payment

**No money moves.** Nothing asks for a card. An order is marked paid in the data. The `payment-provider` source talks to an API that we made up, answered from memory.

**To replace it:** write the adapters of `payment`, `payout`, `invoice` and `claim` for your provider, let the provider's own page or fields take the card details, and confirm payment from its signed webhooks, never from the browser. Money also needs things this demo doesn't have: idempotent order creation, refunds that reach the provider, taxes that somebody checked, and accounting records that can't be changed.

### Mail and notifications

Nothing is sent. Notifications show in the app. Write a `notifications` source for your mail, text or push service, in place of [`message-provider`](../libs/sources/message-provider)'s stand-in, and a `sendCode` as above.

### Data and outside systems

Every market is filled with a made-up world. **There is no empty start**: your market shows invented listings, sellers and reviews next to what people add. Records nobody touched are made again at each start, with dates relative to that start.

For real data, write sources that fulfil the contracts in `libs/entities/<entity>/contract` and name them in the market's `sources`, see [white label](white-label.md#sources-where-the-data-comes-from). Whatever a market doesn't name still comes from `demo`, so name all you use. Search, maps, media hosting, shipping, reviews, support and reporting are stand-ins in the same way, and every adapter here was written against an invented API.

## Before going online

**Security**

- The content security policy has no rule for scripts, because Angular writes some into the page.
- Nobody outside has tested it for security. Get that done.
- Limits on attempts are per process and start again with it. There is no limit on requests in general: put one in the proxy.
- Terminate TLS in front. The server itself speaks plain HTTP.

**Accessibility.** Components use semantic elements, labels and visible focus, and a browser test checks that nothing on the start pages is cut off or covered. **Nobody has audited it against WCAG**, with a screen reader or with an automated checker. Where the law asks for it, as in the EU, do that first.

**Law and privacy.** There are no terms, privacy notice or imprint that a lawyer wrote, and no tool to export or delete everything about a person.

**Running it.** One process. `GET /api/markets` answers when it is up. It stops cleanly on `SIGTERM`. There are no metrics or traces, and errors only reach the log.

**License.** `package.json` says MIT and there is no `LICENSE` file. Ask the owner before you use the code. The pictures of the demo are in `apps/marketplace/public/demo`, with a `credits.txt` in each folder. The sneakers and the cars are renders of models under CC BY 4.0: whoever keeps those pictures keeps the credits too. All other pictures are free of any condition (CC0). Some of the tractors are photographs with the real maker's name on them.

See also [known gaps](known-gaps.md) and [later](later.md).
