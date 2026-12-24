# Known gaps

What the demo doesn't do, or not well. We stopped adding to it on December 23, 2026. Whole features that wait are in [Later](later.md).

## Kept only in memory

Even with `DATA_FILE`, the server forgets what areas keep themselves, such as pricing rules, shipping profiles, fraud decisions and closed accounts. See [adopting](adopting.md#storage).

## Between areas

- Only Farwharf and Lot & Linden have messages. Elsewhere every "Write a message" button is hidden, so whoever wants a home can only ask for a viewing where the seller offers one.
- Checking out the bag sends the form and ends there: no order comes of it. Only an accepted offer becomes one.
- Shipping profiles can be saved, but the listing editor doesn't offer them and buyers don't see where a seller ships to.
- Buying a ticket online doesn't confirm the places somebody held. Only the box office does.
- Halls have no time zone. "Today" and "on sale" follow UTC.

## Content

- The address, tags and figures of an online article change without approval. Its text doesn't.
- Ads don't count who saw or clicked them, and no demo market shows one.
- Uploads take pictures only.

## Long lists

- The reports page and the hiring board show at most 100 entries at once.
- "All" in disputes shows decided ones first.
- "What waits for you first" in returns sorts within one page of the list.

## Looks

- With one widget in a layout of two columns, the other half stays empty.
- Pointing at a card lifts it or shows its second picture, only on the small cards. A video, buttons and swiping do nothing yet, although the studio offers them.
- 1,112 of 9,222 components are copies of another one, so `npm run duplicates` fails. It lists them.

## Not tried

- Printing tickets on paper
- The consent banner and the second step of signing in, apart from their tests
- Pages from the page builder in German or Spanish
