# Components

This is the plan the libraries are generated from. The numbers come from [`tools/map/map.json`](../tools/map/map.json), but most are counted by rule: a page of a certain kind is planned with a certain number of parts. Real pages will have more or fewer.

<!-- map -->

| Where                   | Components | How it is counted                                                                                 |
| ----------------------- | ---------: | ------------------------------------------------------------------------------------------------- |
| Pages                   |     12,798 | 3072 pages, 4.2 parts each on average, depending on whether it is a list, a form or a detail page |
| Widget designs          |      1,146 | 105 of the 1021 widgets have several designs to choose from, the others have one                  |
| Shared parts of domains |        138 | What several pages and widgets of a domain show, where there is any                               |
| Fields                  |        238 | 34 types, shown in 7 places                                                                       |
| Layouts                 |        119 | 62 frames, page templates and arrangements, each with a loading state                             |
| Entities                |       2002 | 2 views each, and more where a page shows them                                                    |
| Design system           |        282 | 94 components with 2 inner parts each                                                             |
| Core                    |        122 | 32 chart parts, 16 printed documents and others                                                   |
| **Total**               | **16,864** |                                                                                                   |

<!-- /map -->

Icons, tests and pages made only of configuration aren't counted.

## Widgets, designs and settings

A widget does one job. A **design** is one way of showing it. The layout picks both:

```json
{
  "widget": "blocks.listing-carousel",
  "design": "coverflow",
  "options": { "listings": "trending", "autoplay": false, "perView": 4 }
}
```

```mermaid
flowchart LR
  layout["Layout<br/>listing-carousel, coverflow"] --> widget["<b>widget-listing-carousel</b><br/>loads the listings"]
  widget -->|"import()"| chosen["<b>coverflow</b>"]
  widget -.- rest["peek, full bleed<br/><i>not downloaded</i>"]
  widget -->|"while loading"| skeleton["<b>skeleton</b>"]
  studio["Studio"] -->|"only for staff"| settings["<b>settings</b><br/>design, listings, autoplay"]
```

- A design is a component only when its **template** is different. Other colors, spacing or corners are the theme's job.
- All designs of a widget take the same data, so switching never loses anything.
- Only the chosen design is downloaded.
- Skeletons match the size of what they stand for, so pages don't jump.

## Selling anything

A market lists the categories it sells. A category picks its fields, its widgets with their options, and its layouts. One market can sell sneakers and concert tickets and show each properly, and a new kind of product needs no code.

```mermaid
flowchart TB
  market["<b>A market that sells everything</b>"] --> c1["Sneakers"] & c2["Concert tickets"] & c3["Apartments"]
  c1 --> k1["<b>Configuration</b><br/>size converter: EU, UK, US<br/>level: how worn they are"]
  c2 --> k2["<b>Configuration</b><br/>seat map: the venue<br/>programme: who plays when"]
  c3 --> k3["<b>Configuration</b><br/>floor plan<br/>class label: energy, A+ to H"]
  k1 & k2 & k3 --> product["<b>product</b><br/>widgets by what they do, not by what is sold"] --> page["<b>listing/details</b><br/>the same page for all three"]
```

The widgets are in the `product` area. No library there is named after a product: the scale that shows the energy class of a house also shows the grade of a coin. Search, bag, orders and everything else are the same for every category. A category without such widgets works too: its fields already give it cards, filters, specifications and a sell form.

## Ads

Ads are ordinary widgets in `blocks/ads`. `advertising` decides which campaign fills a slot, and `core/tracking` counts views and clicks.

- Every ad carries a label saying it is one.
- A slot keeps its size when there is no ad, or shows an image banner.
- Ads load after the page's own content.
- Personal ads need consent, from `account/privacy`.

## Designs by widget

<!-- lists -->

| Widget                 | From                        | Designs                                       |
| ---------------------- | --------------------------- | --------------------------------------------- |
| category menu          | `discovery/categories`      | tree, tiles                                   |
| category grid          | `discovery/categories`      | equal, circles                                |
| collection carousel    | `discovery/collections`     | cards, covers                                 |
| collection grid        | `discovery/collections`     | covers, rows                                  |
| similar listings       | `discovery/recommendations` | carousel, grid                                |
| because you looked     | `discovery/recommendations` | carousel, grid                                |
| picked for you         | `discovery/recommendations` | grid, carousel                                |
| bought together        | `discovery/recommendations` | equation, list                                |
| deal of the day        | `discovery/deals`           | hero, tile                                    |
| result list            | `search/results`            | rows, detailed rows, table                    |
| result grid            | `search/results`            | small tiles, large tiles, masonry             |
| result map             | `search/results`            | split, full screen                            |
| result gallery         | `search/results`            | swipe deck, wall                              |
| result calendar        | `search/results`            | month, agenda                                 |
| search bar             | `search/query`              | simple, with category, with place and dates   |
| suggestions            | `search/query`              | text, with images                             |
| quick filters          | `search/filters`            | chips, list, tiles                            |
| filter panel           | `search/filters`            | sidebar, top bar                              |
| gallery                | `listing/details`           | thumbnails beside, grid, full bleed, scroller |
| key facts              | `listing/details`           | icons, table                                  |
| specifications         | `listing/details`           | table, accordion                              |
| rating summary         | `listing/reviews`           | stars, breakdown                              |
| review list            | `listing/reviews`           | cards, with photos                            |
| seller card            | `listing/sellers`           | detailed, banner                              |
| variant picker         | `listing/variants`          | buttons, swatches, images, matrix             |
| buy box                | `purchase/bag`              | stacked, sticky bar, plain                    |
| bag summary            | `purchase/bag`              | drawer, panel                                 |
| bid box                | `purchase/auctions`         | simple, live, sealed                          |
| sponsored listings     | `advertising/boosts`        | in a grid, carousel                           |
| contact seller         | `communication/messages`    | form, chat, phone number                      |
| unread messages        | `communication/messages`    | button, compact                               |
| story strip            | `community/stories`         | circles, cards                                |
| dated log              | `product/records`           | timeline, table                               |
| class label            | `product/scales`            | ladder, badges                                |
| profile                | `product/scales`            | wheel, bars                                   |
| arrivals today         | `warehouse/receiving`       | compact rows, table                           |
| running low            | `warehouse/stock`           | rows, table                                   |
| late stops             | `fleet/routes`              | compact rows, table                           |
| vehicles off the road  | `fleet/vehicles`            | cards, rows                                   |
| store status           | `stores/directory`          | cards, table                                  |
| open purchase orders   | `purchasing/today`          | table, detailed rows                          |
| recently changed items | `product-data/items`        | rows, cards                                   |
| items without pictures | `product-data/pictures`     | cards, compact rows                           |
| new customers          | `customers/today`           | rows, cards                                   |
| latest entries         | `finance/ledger`            | table, compact rows                           |
| account balance        | `finance/accounts`          | cards, table                                  |
| overdue invoices       | `finance/receivables`       | table, compact rows                           |
| opening                | `company-site/home`         | name in large, picture beside, picture behind |
| milestones             | `company-site/about`        | ruler, chronicle                              |

## Families of designs

Most widgets belong to one of 37 families, by what they show. The parts they have in common, such as a scale or a timeline, exist once. A few families have two designs on the pages visitors see. Everything else has one, which adapts to the room it gets. `tools/map/widget-families.txt` says which widget belongs where.

| Family     | What it is for                                | Designs to choose from | Widgets |
| ---------- | --------------------------------------------- | ---------------------- | ------: |
| collection | several things of one kind                    | rows, carousel         |     461 |
| spotlight  | one thing worth a closer look                 | one                    |      26 |
| progress   | something of your own, and how far it is      | one                    |      37 |
| stat       | a number, and how it moves                    | one                    |      15 |
| chart      | numbers over time                             | one                    |      44 |
| ranking    | who or what comes first                       | one                    |     247 |
| counter    | how much waits for somebody                   | one                    |       3 |
| goal       | how far it is to the end                      | one                    |      98 |
| match      | a score, and what it is made of               | one                    |      13 |
| scale      | where something stands on a scale             | steps, dial            |       8 |
| form       | a question to somebody, or a wish             | one                    |      13 |
| check      | type something in, and get an answer          | one                    |       6 |
| calculator | numbers to play with, and what they come to   | one                    |      22 |
| finder     | a few questions that end in advice            | one                    |       3 |
| builder    | parts to choose, and their price together     | one                    |       2 |
| plans      | a few offers beside each other                | columns, table         |       7 |
| slots      | moments to choose from                        | one                    |       3 |
| days       | free and taken days                           | one                    |       2 |
| records    | what the seller wrote down, row by row        | table, timeline        |      30 |
| facts      | a few things to know                          | table, tiles           |       9 |
| checklist  | what is there, and what is missing            | one                    |      28 |
| sizes      | one size in several systems                   | one                    |       2 |
| season     | what happens in which month                   | one                    |       3 |
| steps      | what happens after what                       | one                    |      13 |
| explainer  | something to read, in short pieces            | accordion, boxes       |      12 |
| tags       | words that say enough                         | chips, columns         |       2 |
| drawing    | a picture with numbers on it                  | one                    |       4 |
| scene      | how large it is, or how it looks in its place | one                    |       3 |
| pictures   | pictures on a subject                         | strip, mosaic          |       4 |
| turn       | something seen from all sides                 | one                    |       3 |
| player     | something to hear or to watch                 | one                    |       2 |
| map        | places, and what is there                     | one                    |       9 |
| picker     | one of several to choose                      | list, tiles            |       8 |
| action     | one thing to do                               | one                    |      12 |
| notice     | something to know right now                   | one                    |      30 |
| badge      | a promise somebody checked                    | one                    |       6 |
| trail      | the way back up                               | one                    |       1 |

## Blocks

Sections that fit on any page: 15 groups, 55 blocks and 42 designs.

| Widget                      | From                  | Designs                       |
| --------------------------- | --------------------- | ----------------------------- |
| image banner                | `blocks/banners`      | full width, split, overlay    |
| search hero                 | `blocks/heroes`       | centred, split, with map      |
| product hero                | `blocks/heroes`       | single, trio, stage, turning  |
| editorial hero              | `blocks/heroes`       | magazine, portrait            |
| listing carousel            | `blocks/listings`     | peek, coverflow, full bleed   |
| listing grid                | `blocks/listings`     | even, masonry, featured first |
| brand wall                  | `blocks/showcases`    | logos, cards                  |
| lookbook                    | `blocks/showcases`    | hotspots, collage             |
| video reel                  | `blocks/showcases`    | vertical, horizontal          |
| gallery block               | `blocks/media`        | mosaic, strip                 |
| testimonials                | `blocks/social-proof` | wall, single                  |
| quote                       | `blocks/text`         | large, with portrait          |
| questions and answers block | `blocks/text`         | accordion, two columns        |
| steps                       | `blocks/text`         | numbered, with images         |
| social feed                 | `blocks/feeds`        | grid, slider                  |
| chart block                 | `blocks/numbers`      | line, bars, donut             |
| shop header                 | `blocks/shopfronts`   | cover photo, video, logo only |

## Fields

The catalog describes a product with fields. Each of the 34 types has a component for each of 7 places: display, card label, filter, form input, comparison cell, table cell, settings.

text, number, measurement, dimensions, price, yes or no, single choice, multiple choice, colour, size, date, date range, time, duration, schedule, number range, rating, grade, country, language, place, address, phone number, email address, link, file, image, video, audio, certificate, person or company, barcode, composition, table.

<!-- /lists -->
