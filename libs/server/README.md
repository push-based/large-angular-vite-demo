# server

One library with these parts. Import each by its own path, such as `@marketplace/server/storage`.

- [storage](storage/README.md): Keeps what people did in a file, so a restart does not lose it. Runs on the server only.
- [http](http/README.md): Refusals, limits and shapes that every route shares. Runs on the server only.
- [session](session/README.md): Who sent a request, and what they may do. Runs on the server only.
- [plugins](plugins/README.md): What the server gives to an area that has routes of its own. Runs on the server only.
- [texts](texts/README.md): German and Spanish, by area, and what a market says its own way. Runs on the server only.
- [kinds](kinds/README.md): Kinds of product: what a listing of each one says, and what its page shows. Runs on the server only.
- [markets](markets/README.md): The demo markets, the presets they start from, and what both are made of. Runs on the server only.
- [domains](domains/README.md): What each part of the business is called on the server, who may open it, and what it needs. Runs on the server only.
- [sources](sources/README.md): Picks the source that answers, and puts the answers of several together. Runs on the server only.
- [versions](versions/README.md): What a market shows, what it is about to show, and what it showed before. Runs on the server only.
- [open-market](open-market/README.md): A market that is running: its data, its history and what its staff did. Runs on the server only.
- [entities](entities/README.md): Reads and changes everything a market has, and decides who may. Runs on the server only.
- [publishing](publishing/README.md): What visitors get of a market, and what the studio changes: markets, drafts and versions. Runs on the server only.
- [search](search/README.md): Feeds the index of each market, and answers searches and suggestions. Runs on the server only.
- [live](live/README.md): Tells people what happens while they are here, or writes to them. Runs on the server only.
- [made-up-people](made-up-people/README.md): Bid, buy, make offers and answer while somebody tries the demo. Runs on the server only.
- [requests](requests/README.md): What people ask for with a form, such as a test drive. Runs on the server only.
- [personalisation](personalisation/README.md): Groups of people, and what the market, a group or one person set. Runs on the server only.
- [settings](settings/README.md): What people set on the pages of each part, and the lists they keep there. Runs on the server only.
- [reports](reports/README.md): Numbers for the people who sell and for those who run a market. Runs on the server only.
- [media](media/README.md): Uploads pictures, checks them and hands them out. Runs on the server only.
- [maps](maps/README.md): Finds places and shapes on the map of a market. Runs on the server only.
- [tracking](tracking/README.md): Counts what the pages report. Runs on the server only.
- [sign-in](sign-in/README.md): Signs people in and out, with second steps, devices and companies. Runs on the server only.
- [testing](testing/README.md): Small servers for a few routes, people to sign in as, and a browser to ask with. Runs on the server only.
- [areas/purchase](areas/purchase/README.md): Commit and pay. What only the server may know or decide.
- [areas/orders](areas/orders/README.md): Everything after paying. What only the server may know or decide.
- [areas/selling](areas/selling/README.md): Run a business on the marketplace. What only the server may know or decide.
- [areas/insights](areas/insights/README.md): Understand how visible you are and what sells. What only the server may know or decide.
- [areas/services](areas/services/README.md): Finance, insure, inspect and move it. What only the server may know or decide.
- [areas/account](areas/account/README.md): Who you are and what you prefer. What only the server may know or decide.
- [areas/content](areas/content/README.md): Create, translate and publish what people read and see. What only the server may know or decide.
- [areas/automation](areas/automation/README.md): Let routine work happen by itself. What only the server may know or decide.
- [areas/venues](areas/venues/README.md): Plan events, sell places and let people in. What only the server may know or decide.
- [areas/operations](areas/operations/README.md): Keep the markets safe and running. What only the server may know or decide.
