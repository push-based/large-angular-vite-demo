# The map

This is the plan the libraries are generated from. An area is one library with many [parts](architecture.md#libraries-and-their-parts), and the plan describes every part. One whose folder is missing in `libs` isn't built yet. What we thought of but don't build for now is in [Later](later.md).

One app that can become any marketplace and sell anything: sneakers, homes, concert tickets, groceries, tractors, or all of them at once. The backend sends a configuration that says what is sold, how it looks, which features exist and where the data comes from. Such a configuration is called a **market**.

This page is written by `npm run map` from [`tools/map/map.json`](../tools/map/map.json). Change the data, not the page.

## The main pieces

```mermaid
flowchart TB
  app["<b>App</b><br/>loads the market, knows every area"]
  subgraph areas["74 areas"]
    direction LR
    buying["<b>Buying</b><br/>discovery<br/>search<br/>listing<br/>purchase<br/>orders<br/>business<br/>procurement<br/>sourcing<br/>organization"]
    selling["<b>Selling</b><br/>selling<br/>insights<br/>earnings<br/>advertising<br/>contract-pricing<br/>quoting<br/>recurring<br/>seller-success<br/>catalog-ops<br/>wholesale"]
    everyone["<b>For everyone</b><br/>services<br/>account<br/>communication<br/>community<br/>blocks<br/>product<br/>company-site<br/>learning<br/>live<br/>rentals<br/>field-service"]
    market["<b>Running a market</b><br/>studio<br/>analytics<br/>operations<br/>trust-safety<br/>commissions<br/>seller-relations<br/>reporting<br/>personalization<br/>merchandising<br/>rules-engine<br/>rewards<br/>records"]
    company["<b>Running the company</b><br/>warehouse<br/>fleet<br/>stores<br/>purchasing<br/>product-data<br/>customers<br/>finance<br/>compliance<br/>staff<br/>repairs<br/>saleroom<br/>content<br/>marketing<br/>automation<br/>documents<br/>venues<br/>fulfilment<br/>returns-center<br/>shipping-desk<br/>cross-border<br/>insurance<br/>helpdesk<br/>projects<br/>planning<br/>facilities<br/>quality<br/>sustainability<br/>treasury"]
    platform["<b>Running the platform</b><br/>developers<br/>platform<br/>integrations<br/>identity"]
    buying ~~~ selling ~~~ everyone ~~~ market ~~~ company ~~~ platform
  end
  entities["<b>Entities</b><br/>listing, order, user, seller and 104 more"]
  core["<b>Core</b><br/>configuration, widgets, notifications and 37 more"]
  base["<b>Design system</b> and <b>toolkit</b><br/>buttons, dialogs, money, dates"]
  sources["<b>Sources</b>, on the server<br/>16 outside systems"]
  app --> areas --> entities --> core --> base
  app --> sources --> entities
```

Arrows are imports. A layer may import any layer below it, never one above. **Areas never import each other**: they meet through entities, and through the widgets, actions and notifications in [the core](core.md). [Connections](connections.md) lists where they meet.

The groups only sort the areas by activity. They aren't kinds of user: the same person can buy and sell.

## How big it is

| Piece                                                       | Part of              |  Domains |    Pages |  Widgets | Libraries |     Parts | Components |
| ----------------------------------------------------------- | -------------------- | -------: | -------: | -------: | --------: | --------: | ---------: |
| [`discovery`](#discovery)                                   | Buying               |       10 |       16 |       23 |         1 |        70 |        114 |
| [`search`](#search)                                         | Buying               |       11 |       13 |       28 |         1 |        74 |         97 |
| [`listing`](#listing)                                       | Buying               |       12 |       14 |       30 |         1 |        79 |        116 |
| [`purchase`](#purchase)                                     | Buying               |       12 |       20 |       22 |         1 |        80 |        117 |
| [`orders`](#orders)                                         | Buying               |       11 |       20 |       12 |         1 |        78 |        104 |
| [`selling`](#selling)                                       | Selling              |       14 |       29 |       17 |        16 |       107 |        157 |
| [`insights`](#insights)                                     | Selling              |       13 |       22 |       17 |         1 |        67 |         60 |
| [`earnings`](#earnings)                                     | Selling              |        6 |       13 |        4 |         1 |        36 |         62 |
| [`advertising`](#advertising)                               | Selling              |        5 |        7 |        6 |         1 |        29 |         37 |
| [`services`](#services)                                     | For everyone         |        8 |       15 |        9 |         1 |        64 |         94 |
| [`account`](#account)                                       | For everyone         |       10 |       24 |       10 |         1 |        69 |        116 |
| [`communication`](#communication)                           | For everyone         |        8 |       15 |       12 |         1 |        50 |         78 |
| [`community`](#community)                                   | For everyone         |        5 |       12 |        5 |         1 |        32 |         53 |
| [`blocks`](#blocks)                                         | For everyone         |       15 |        0 |       55 |         1 |        86 |         88 |
| [`product`](#product)                                       | For everyone         |       25 |       31 |       92 |        27 |       190 |        267 |
| [`warehouse`](#warehouse)                                   | Running the company  |       10 |       22 |        9 |         1 |        59 |        105 |
| [`fleet`](#fleet)                                           | Running the company  |       10 |       22 |        8 |         1 |        58 |        104 |
| [`stores`](#stores)                                         | Running the company  |       10 |       21 |        8 |         1 |        57 |         99 |
| [`purchasing`](#purchasing)                                 | Running the company  |       10 |       22 |        9 |         1 |        60 |        105 |
| [`product-data`](#product-data)                             | Running the company  |       10 |       21 |        7 |         1 |        59 |         96 |
| [`customers`](#customers)                                   | Running the company  |       10 |       22 |        7 |         1 |        58 |         97 |
| [`finance`](#finance)                                       | Running the company  |       10 |       21 |       10 |         1 |        60 |        101 |
| [`business`](#business)                                     | Buying               |        9 |       17 |        8 |         1 |        50 |         79 |
| [`compliance`](#compliance)                                 | Running the company  |       10 |       24 |        8 |         1 |        58 |        102 |
| [`staff`](#staff)                                           | Running the company  |       10 |       22 |        8 |         1 |        58 |        102 |
| [`repairs`](#repairs)                                       | Running the company  |       10 |       20 |        8 |         1 |        56 |         88 |
| [`saleroom`](#saleroom)                                     | Running the company  |       10 |       23 |        8 |         1 |        58 |        108 |
| [`content`](#content)                                       | Running the company  |       15 |       36 |        7 |        16 |        90 |        168 |
| [`marketing`](#marketing)                                   | Running the company  |       14 |       40 |       11 |         1 |        89 |        178 |
| [`company-site`](#company-site)                             | For everyone         |       14 |       36 |       31 |         1 |        96 |        139 |
| [`developers`](#developers)                                 | Running the platform |       12 |       27 |        6 |         1 |        65 |        118 |
| [`automation`](#automation)                                 | Running the company  |       10 |       23 |        5 |         1 |        63 |        105 |
| [`learning`](#learning)                                     | For everyone         |       10 |       21 |        6 |         1 |        57 |         95 |
| [`documents`](#documents)                                   | Running the company  |       10 |       24 |        3 |         1 |        56 |        106 |
| [`live`](#live)                                             | For everyone         |       10 |       18 |        5 |         1 |        51 |         89 |
| [`venues`](#venues)                                         | Running the company  |       14 |       32 |        4 |         1 |        83 |        153 |
| [`studio`](#studio)                                         | Running a market     |       21 |       55 |       22 |        22 |       138 |        289 |
| [`analytics`](#analytics)                                   | Running a market     |       11 |       16 |       12 |         1 |        53 |         40 |
| [`operations`](#operations)                                 | Running a market     |       15 |       32 |        7 |         1 |        90 |        158 |
| [`platform`](#platform)                                     | Running the platform |        6 |       10 |        6 |         1 |        33 |         44 |
| [`procurement`](#procurement)                               | Buying               |       12 |       60 |       36 |        13 |       113 |        292 |
| [`sourcing`](#sourcing)                                     | Buying               |       12 |       60 |       36 |        13 |       114 |        293 |
| [`organization`](#organization)                             | Buying               |       12 |       60 |       36 |        13 |       112 |        291 |
| [`contract-pricing`](#contract-pricing)                     | Selling              |       12 |       60 |       36 |        13 |       112 |        291 |
| [`quoting`](#quoting)                                       | Selling              |       12 |       60 |       36 |        13 |       111 |        290 |
| [`recurring`](#recurring)                                   | Selling              |       12 |       60 |       36 |        13 |       113 |        292 |
| [`seller-success`](#seller-success)                         | Selling              |       12 |       60 |       36 |        13 |       119 |        298 |
| [`catalog-ops`](#catalog-ops)                               | Selling              |       12 |       60 |       36 |        13 |       115 |        294 |
| [`wholesale`](#wholesale)                                   | Selling              |       12 |       60 |       36 |         1 |       133 |        312 |
| [`trust-safety`](#trust-safety)                             | Running a market     |       12 |       60 |       36 |        13 |       117 |        296 |
| [`commissions`](#commissions)                               | Running a market     |       12 |       60 |       36 |        13 |       113 |        292 |
| [`seller-relations`](#seller-relations)                     | Running a market     |       12 |       60 |       36 |        13 |       113 |        292 |
| [`integrations`](#integrations)                             | Running the platform |       12 |       60 |       36 |        13 |       114 |        293 |
| [`identity`](#identity)                                     | Running the platform |       12 |       60 |       36 |        13 |       114 |        293 |
| [`reporting`](#reporting)                                   | Running a market     |       12 |       60 |       36 |        13 |       113 |        292 |
| [`personalization`](#personalization)                       | Running a market     |       12 |       60 |       36 |        13 |       117 |        296 |
| [`merchandising`](#merchandising)                           | Running a market     |       12 |       60 |       36 |        13 |       121 |        300 |
| [`rules-engine`](#rules-engine)                             | Running a market     |       12 |       60 |       36 |        13 |       114 |        293 |
| [`rewards`](#rewards)                                       | Running a market     |       12 |       60 |       36 |        13 |       115 |        294 |
| [`fulfilment`](#fulfilment)                                 | Running the company  |       12 |       60 |       36 |        13 |       116 |        295 |
| [`returns-center`](#returns-center)                         | Running the company  |       12 |       60 |       36 |        13 |       113 |        292 |
| [`shipping-desk`](#shipping-desk)                           | Running the company  |       12 |       60 |       36 |        13 |       114 |        293 |
| [`cross-border`](#cross-border)                             | Running the company  |       12 |       60 |       36 |        13 |       115 |        294 |
| [`insurance`](#insurance)                                   | Running the company  |       12 |       60 |       36 |        13 |       114 |        293 |
| [`rentals`](#rentals)                                       | For everyone         |       12 |       60 |       36 |        13 |       105 |        284 |
| [`helpdesk`](#helpdesk)                                     | Running the company  |       12 |       60 |       36 |        13 |       107 |        286 |
| [`projects`](#projects)                                     | Running the company  |       12 |       60 |       36 |        13 |       109 |        288 |
| [`planning`](#planning)                                     | Running the company  |       12 |       60 |       36 |        13 |       107 |        286 |
| [`facilities`](#facilities)                                 | Running the company  |       12 |       60 |       36 |        13 |       107 |        286 |
| [`quality`](#quality)                                       | Running the company  |       12 |       60 |       36 |        13 |       104 |        283 |
| [`sustainability`](#sustainability)                         | Running the company  |       12 |       60 |       36 |        13 |       106 |        285 |
| [`treasury`](#treasury)                                     | Running the company  |       12 |       60 |       36 |        13 |       108 |        287 |
| [`field-service`](#field-service)                           | For everyone         |       12 |       60 |       36 |        13 |       107 |        286 |
| [`records`](#records)                                       | Running a market     |       12 |      214 |        2 |         1 |        19 |          2 |
| [Entities](connections.md#entities)                         |                      |      108 |          |          |       108 |       538 |       2002 |
| [Sources](white-label.md#sources-where-the-data-comes-from) |                      |       16 |          |          |        17 |       169 |            |
| [Core](core.md)                                             |                      |       40 |          |          |        40 |       127 |        128 |
| [Fields](components.md#fields)                              |                      |       34 |          |          |         1 |        35 |        238 |
| [Layouts](layouts.md)                                       |                      |        8 |          |          |         1 |        62 |        119 |
| [Interactions](layouts.md#interactions)                     |                      |          |          |          |         1 |        18 |            |
| Design system                                               |                      |          |          |          |         1 |        94 |        282 |
| Toolkit                                                     |                      |          |          |          |         1 |        14 |            |
| Shell                                                       |                      |          |          |          |         1 |        10 |         11 |
| Server                                                      |                      |          |          |          |         1 |        34 |            |
| **Total**                                                   |                      | **1060** | **3072** | **1021** |   **707** | **7,611** | **16,860** |

The parts import each other 114,217 times, before counting the design system and toolkit. [Decision 28](decisions/0028-one-library-per-area.md) explains what is one library, and [Components](components.md) how the last column is counted.

| Type           | Parts | Holds                                                                            |
| -------------- | ----: | -------------------------------------------------------------------------------- |
| `feature`      |  2830 | A page opened by a route, or a few that always change together                   |
| `widget`       |  1021 | A self-contained piece that a layout can place on any page                       |
| `ui`           |   386 | Presentational components                                                        |
| `data-access`  |   976 | State and API calls                                                              |
| `testing`      |   952 | Fakes and sample data for the tests of other parts                               |
| `shell`        |   830 | A domain's routes, and how the app gives them an address                         |
| `registration` |    76 | The names of what an area has, and where to load it                              |
| `util`         |   225 | Types and plain functions                                                        |
| `server`       |   202 | Runs on the server only: its own parts, what an area does there, and the sources |
| `contract`     |   113 | What the app needs from a source, as an interface                                |

## Inside a domain

Folders follow `libs/<area>/<domain>/<part>`:

```mermaid
flowchart TB
  subgraph d["libs/listing/reviews"]
    direction TB
    shell["<b>feature-shell</b><br/>routes"] --> pages["<b>feature-all-reviews</b><br/><b>feature-write-a-review</b>"]
    widgets["<b>widget-rating-summary</b><br/><b>widget-review-list</b><br/><b>widget-review-photos</b>"]
    pages --> ui & data
    widgets --> ui & data
    ui["<b>ui</b>"]
    data["<b>data-access</b>"]
    testing["<b>testing</b>"] --> data
  end
  router(["Router"]) -. opens .-> shell
  host(["Widget host"]) -. loads by name .-> widgets
  ui & data --> review["<b>entities/review</b>"]
```

## Discovery

Find something worth looking at. The landing page is `/`. There is no separate "home": it is the first step of discovery, and its layout comes from the market.

```mermaid
flowchart LR
  discovery(["<b>discovery</b>"])
  discovery --- discovery_landing["<b>landing</b>"]
  discovery_landing --- discovery_landing_pages["landing"]:::pages
  discovery_landing_pages --- discovery_landing_widgets["trust strip<br/>market highlights<br/>newsletter signup"]:::widgets
  discovery --- discovery_categories["<b>categories</b>"]
  discovery_categories --- discovery_categories_pages["category index<br/>category"]:::pages
  discovery_categories_pages --- discovery_categories_widgets["category menu<br/>category grid<br/>breadcrumbs"]:::widgets
  discovery --- discovery_collections["<b>collections</b>"]
  discovery_collections --- discovery_collections_pages["collection index<br/>collection"]:::pages
  discovery_collections_pages --- discovery_collections_widgets["collection carousel<br/>collection grid"]:::widgets
  discovery --- discovery_recommendations["<b>recommendations</b>"]
  discovery_recommendations --- discovery_recommendations_pages["picked for you"]:::pages
  discovery_recommendations_pages --- discovery_recommendations_widgets["similar listings<br/>recently viewed<br/>because you looked<br/>picked for you<br/>bought together<br/>picked for your group"]:::widgets
  discovery --- discovery_guides["<b>guides</b>"]
  discovery_guides --- discovery_guides_pages["guide index<br/>guide<br/>guide topic"]:::pages
  discovery_guides_pages --- discovery_guides_widgets["guide teaser<br/>related guides"]:::widgets
  discovery --- discovery_saved["<b>saved</b>"]
  discovery_saved --- discovery_saved_pages["favourites<br/>saved sellers"]:::pages
  discovery_saved_pages --- discovery_saved_widgets["favourites strip"]:::widgets
  discovery --- discovery_compare["<b>compare</b>"]
  discovery_compare --- discovery_compare_pages["compare"]:::pages
  discovery_compare_pages --- discovery_compare_widgets["compare tray"]:::widgets
  discovery --- discovery_deals["<b>deals</b>"]
  discovery_deals --- discovery_deals_pages["deals"]:::pages
  discovery_deals_pages --- discovery_deals_widgets["deal of the day<br/>deal countdown"]:::widgets
  discovery --- discovery_trends["<b>trends</b>"]
  discovery_trends --- discovery_trends_pages["trends"]:::pages
  discovery_trends_pages --- discovery_trends_widgets["trending now<br/>price index"]:::widgets
  discovery --- discovery_events["<b>events</b>"]
  discovery_events --- discovery_events_pages["event calendar<br/>event"]:::pages
  discovery_events_pages --- discovery_events_widgets["upcoming events"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Search

Look for something specific, in whichever way suits. Every way of searching ends in the same results. `wanted` turns search around: buyers post what they want and sellers answer.

```mermaid
flowchart LR
  search(["<b>search</b>"])
  search --- search_results["<b>results</b>"]
  search_results --- search_results_pages["results"]:::pages
  search_results_pages --- search_results_widgets["result list<br/>result map<br/>result gallery<br/>sort menu<br/>result grid<br/>result calendar<br/>result comparison<br/>grouped results<br/>no results"]:::widgets
  search --- search_query["<b>query</b>"]
  search_query --- search_query_pages["advanced search"]:::pages
  search_query_pages --- search_query_widgets["search bar<br/>suggestions<br/>recent searches<br/>spelling correction"]:::widgets
  search --- search_filters["<b>filters</b>"]
  search_filters --- search_filters_pages["all filters"]:::pages
  search_filters_pages --- search_filters_widgets["filter panel<br/>active filters<br/>quick filters<br/>price histogram"]:::widgets
  search --- search_map-search["<b>map-search</b>"]
  search_map-search --- search_map-search_pages["search on a map"]:::pages
  search_map-search_pages --- search_map-search_widgets["draw an area<br/>nearby listings<br/>location picker"]:::widgets
  search --- search_photo-search["<b>photo-search</b>"]
  search_photo-search --- search_photo-search_pages["search by photo"]:::pages
  search_photo-search_pages --- search_photo-search_widgets["photo search button"]:::widgets
  search --- search_voice-search["<b>voice-search</b>"]
  search_voice-search --- search_voice-search_widgets["voice search button"]:::widgets
  search --- search_chat-search["<b>chat-search</b>"]
  search_chat-search --- search_chat-search_pages["describe what you want"]:::pages
  search_chat-search_pages --- search_chat-search_widgets["search chat"]:::widgets
  search --- search_guided-search["<b>guided-search</b>"]
  search_guided-search --- search_guided-search_pages["help me choose"]:::pages
  search_guided-search_pages --- search_guided-search_widgets["finder teaser"]:::widgets
  search --- search_number-search["<b>number-search</b>"]
  search_number-search --- search_number-search_pages["look up by number"]:::pages
  search_number-search_pages --- search_number-search_widgets["number field"]:::widgets
  search --- search_saved-searches["<b>saved-searches</b>"]
  search_saved-searches --- search_saved-searches_pages["saved searches<br/>search alert"]:::pages
  search_saved-searches_pages --- search_saved-searches_widgets["save this search<br/>new matches"]:::widgets
  search --- search_wanted["<b>wanted</b>"]
  search_wanted --- search_wanted_pages["wanted ads<br/>wanted ad<br/>post a wanted ad"]:::pages
  search_wanted_pages --- search_wanted_widgets["wanted card"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Listing

Decide whether this is the one. The frame around whatever is sold. What only some products need, such as a floor plan or a size table, comes from `product`.

```mermaid
flowchart LR
  listing(["<b>listing</b>"])
  listing --- listing_details["<b>details</b>"]
  listing_details --- listing_details_pages["listing details<br/>listing preview"]:::pages
  listing_details_pages --- listing_details_widgets["gallery<br/>key facts<br/>description<br/>specifications<br/>documents<br/>share menu"]:::widgets
  listing --- listing_history["<b>history</b>"]
  listing_history --- listing_history_pages["listing history"]:::pages
  listing_history_pages --- listing_history_widgets["ownership timeline<br/>service records"]:::widgets
  listing --- listing_questions["<b>questions</b>"]
  listing_questions --- listing_questions_pages["all questions"]:::pages
  listing_questions_pages --- listing_questions_widgets["questions and answers<br/>ask a question"]:::widgets
  listing --- listing_reviews["<b>reviews</b>"]
  listing_reviews --- listing_reviews_pages["all reviews<br/>write a review"]:::pages
  listing_reviews_pages --- listing_reviews_widgets["rating summary<br/>review list<br/>review photos"]:::widgets
  listing --- listing_sellers["<b>sellers</b>"]
  listing_sellers --- listing_sellers_pages["seller profile<br/>seller directory"]:::pages
  listing_sellers_pages --- listing_sellers_widgets["seller card<br/>more from this seller<br/>seller badges"]:::widgets
  listing --- listing_pricing["<b>pricing</b>"]
  listing_pricing --- listing_pricing_pages["price guide"]:::pages
  listing_pricing_pages --- listing_pricing_widgets["price rating<br/>price history<br/>price alert"]:::widgets
  listing --- listing_viewings["<b>viewings</b>"]
  listing_viewings --- listing_viewings_pages["book a viewing<br/>viewing"]:::pages
  listing_viewings_pages --- listing_viewings_widgets["viewing slots<br/>viewing reminder"]:::widgets
  listing --- listing_media["<b>media</b>"]
  listing_media --- listing_media_pages["full-screen gallery"]:::pages
  listing_media_pages --- listing_media_widgets["video player<br/>360 view"]:::widgets
  listing --- listing_condition["<b>condition</b>"]
  listing_condition --- listing_condition_pages["condition report"]:::pages
  listing_condition_pages --- listing_condition_widgets["condition summary<br/>inspection badge"]:::widgets
  listing --- listing_availability["<b>availability</b>"]
  listing_availability --- listing_availability_widgets["stock level<br/>availability calendar"]:::widgets
  listing --- listing_variants["<b>variants</b>"]
  listing_variants --- listing_variants_widgets["variant picker"]:::widgets
  listing --- listing_location["<b>location</b>"]
  listing_location --- listing_location_pages["listing map"]:::pages
  listing_location_pages --- listing_location_widgets["map<br/>distance"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Purchase

Commit and pay. A market chooses how things are sold: at a fixed price, by offer, at auction or with a deposit. Its layout then places the matching widget.

```mermaid
flowchart LR
  purchase(["<b>purchase</b>"])
  purchase --- purchase_bag["<b>bag</b>"]
  purchase_bag --- purchase_bag_pages["bag"]:::pages
  purchase_bag_pages --- purchase_bag_widgets["buy box<br/>bag summary<br/>bag button<br/>saved for later"]:::widgets
  purchase --- purchase_offers["<b>offers</b>"]
  purchase_offers --- purchase_offers_pages["make an offer<br/>offer<br/>my offers"]:::pages
  purchase_offers_pages --- purchase_offers_widgets["offer button<br/>offer status"]:::widgets
  purchase --- purchase_auctions["<b>auctions</b>"]
  purchase_auctions --- purchase_auctions_pages["auction<br/>my bids"]:::pages
  purchase_auctions_pages --- purchase_auctions_widgets["bid box<br/>countdown<br/>bid history"]:::widgets
  purchase --- purchase_checkout["<b>checkout</b>"]
  purchase_checkout --- purchase_checkout_pages["checkout<br/>guest checkout<br/>confirmation"]:::pages
  purchase_checkout_pages --- purchase_checkout_widgets["order summary<br/>express checkout"]:::widgets
  purchase --- purchase_payments["<b>payments</b>"]
  purchase_payments --- purchase_payments_pages["payment methods<br/>add a payment method"]:::pages
  purchase_payments_pages --- purchase_payments_widgets["deposit<br/>installment picker"]:::widgets
  purchase --- purchase_vouchers["<b>vouchers</b>"]
  purchase_vouchers --- purchase_vouchers_pages["vouchers"]:::pages
  purchase_vouchers_pages --- purchase_vouchers_widgets["voucher field<br/>voucher banner"]:::widgets
  purchase --- purchase_gift-cards["<b>gift-cards</b>"]
  purchase_gift-cards --- purchase_gift-cards_pages["buy a gift card<br/>redeem a gift card"]:::pages
  purchase_gift-cards_pages --- purchase_gift-cards_widgets["gift card balance"]:::widgets
  purchase --- purchase_reservations["<b>reservations</b>"]
  purchase_reservations --- purchase_reservations_pages["reserve<br/>my reservations"]:::pages
  purchase_reservations_pages --- purchase_reservations_widgets["reserve button"]:::widgets
  purchase --- purchase_subscriptions["<b>subscriptions</b>"]
  purchase_subscriptions --- purchase_subscriptions_pages["subscriptions<br/>subscription"]:::pages
  purchase_subscriptions_pages --- purchase_subscriptions_widgets["subscribe and save"]:::widgets
  purchase --- purchase_escrow["<b>escrow</b>"]
  purchase_escrow --- purchase_escrow_pages["escrow status"]:::pages
  purchase_escrow_pages --- purchase_escrow_widgets["escrow explainer"]:::widgets
  purchase --- purchase_contracts["<b>contracts</b>"]
  purchase_contracts --- purchase_contracts_pages["sales contract"]:::pages
  purchase_contracts_pages --- purchase_contracts_widgets["contract status"]:::widgets
  purchase --- purchase_taxes["<b>taxes</b>"]
  purchase_taxes --- purchase_taxes_widgets["tax estimate<br/>import duties"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Orders

Everything after paying.

```mermaid
flowchart LR
  orders(["<b>orders</b>"])
  orders --- orders_overview["<b>overview</b>"]
  orders_overview --- orders_overview_pages["my purchases"]:::pages
  orders_overview_pages --- orders_overview_widgets["waiting for you<br/>spending summary"]:::widgets
  orders --- orders_protection["<b>protection</b>"]
  orders_protection --- orders_protection_pages["buyer protection"]:::pages
  orders_protection_pages --- orders_protection_widgets["protection badge"]:::widgets
  orders --- orders_history["<b>history</b>"]
  orders_history --- orders_history_pages["orders<br/>order<br/>buy again"]:::pages
  orders_history_pages --- orders_history_widgets["latest order"]:::widgets
  orders --- orders_delivery["<b>delivery</b>"]
  orders_delivery --- orders_delivery_pages["track delivery<br/>delivery preferences"]:::pages
  orders_delivery_pages --- orders_delivery_widgets["delivery estimate<br/>pickup points"]:::widgets
  orders --- orders_returns["<b>returns</b>"]
  orders_returns --- orders_returns_pages["start a return<br/>return label"]:::pages
  orders_returns_pages --- orders_returns_widgets["return eligibility"]:::widgets
  orders --- orders_refunds["<b>refunds</b>"]
  orders_refunds --- orders_refunds_pages["refunds<br/>refund"]:::pages
  orders_refunds_pages --- orders_refunds_widgets["refund status"]:::widgets
  orders --- orders_claims["<b>claims</b>"]
  orders_claims --- orders_claims_pages["claims<br/>open a claim<br/>claim"]:::pages
  orders_claims_pages --- orders_claims_widgets["claim status"]:::widgets
  orders --- orders_cancellations["<b>cancellations</b>"]
  orders_cancellations --- orders_cancellations_pages["cancel an order"]:::pages
  orders_cancellations_pages --- orders_cancellations_widgets["cancel button"]:::widgets
  orders --- orders_invoices["<b>invoices</b>"]
  orders_invoices --- orders_invoices_pages["invoices<br/>invoice"]:::pages
  orders --- orders_handover["<b>handover</b>"]
  orders_handover --- orders_handover_pages["handover checklist<br/>transfer of ownership"]:::pages
  orders_handover_pages --- orders_handover_widgets["handover status"]:::widgets
  orders --- orders_warranties["<b>warranties</b>"]
  orders_warranties --- orders_warranties_pages["warranties"]:::pages
  orders_warranties_pages --- orders_warranties_widgets["warranty status"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Selling

Run a business on the marketplace.

```mermaid
flowchart LR
  selling(["<b>selling</b>"])
  selling --- selling_overview["<b>overview</b>"]
  selling_overview --- selling_overview_pages["seller home"]:::pages
  selling_overview_pages --- selling_overview_widgets["sales today<br/>to-do list"]:::widgets
  selling --- selling_onboarding["<b>onboarding</b>"]
  selling_onboarding --- selling_onboarding_pages["start selling<br/>business details"]:::pages
  selling_onboarding_pages --- selling_onboarding_widgets["setup checklist"]:::widgets
  selling --- selling_editor["<b>editor</b>"]
  selling_editor --- selling_editor_pages["create a listing<br/>edit a listing<br/>drafts<br/>import listings"]:::pages
  selling_editor_pages --- selling_editor_widgets["listing quality<br/>photo tips"]:::widgets
  selling --- selling_inventory["<b>inventory</b>"]
  selling_inventory --- selling_inventory_pages["my listings<br/>bulk edit<br/>archived listings"]:::pages
  selling_inventory_pages --- selling_inventory_widgets["stock alerts<br/>expiring listings"]:::widgets
  selling --- selling_sales["<b>sales</b>"]
  selling_sales --- selling_sales_pages["sales<br/>sale"]:::pages
  selling_sales_pages --- selling_sales_widgets["open sales<br/>sales chart"]:::widgets
  selling --- selling_repricing["<b>repricing</b>"]
  selling_repricing --- selling_repricing_pages["pricing rules<br/>price suggestions"]:::pages
  selling_repricing_pages --- selling_repricing_widgets["price suggestion"]:::widgets
  selling --- selling_promotions["<b>promotions</b>"]
  selling_promotions --- selling_promotions_pages["promotions<br/>create a promotion"]:::pages
  selling_promotions_pages --- selling_promotions_widgets["promotion status"]:::widgets
  selling --- selling_shopfront["<b>shopfront</b>"]
  selling_shopfront --- selling_shopfront_pages["edit shopfront"]:::pages
  selling_shopfront_pages --- selling_shopfront_widgets["shopfront status"]:::widgets
  selling --- selling_reputation["<b>reputation</b>"]
  selling_reputation --- selling_reputation_pages["reputation<br/>reviews received"]:::pages
  selling_reputation_pages --- selling_reputation_widgets["reputation score"]:::widgets
  selling --- selling_shipping["<b>shipping</b>"]
  selling_shipping --- selling_shipping_pages["shipping profiles<br/>shipping labels"]:::pages
  selling_shipping_pages --- selling_shipping_widgets["labels to print"]:::widgets
  selling --- selling_returns-received["<b>returns-received</b>"]
  selling_returns-received --- selling_returns-received_pages["returns to handle<br/>return decision"]:::pages
  selling_returns-received_pages --- selling_returns-received_widgets["open returns"]:::widgets
  selling --- selling_offers-received["<b>offers-received</b>"]
  selling_offers-received --- selling_offers-received_pages["offers received<br/>answer an offer"]:::pages
  selling_offers-received_pages --- selling_offers-received_widgets["new offers"]:::widgets
  selling --- selling_team["<b>team</b>"]
  selling_team --- selling_team_pages["team<br/>team roles"]:::pages
  selling --- selling_plans["<b>plans</b>"]
  selling_plans --- selling_plans_pages["seller plans<br/>change plan"]:::pages
  selling_plans_pages --- selling_plans_widgets["plan usage"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Insights

Understand how visible you are and what sells. For one seller, about their own listings. `visibility` answers "how often am I seen, and where do I rank?". `search-terms` answers "what did people type?".

```mermaid
flowchart LR
  insights(["<b>insights</b>"])
  insights --- insights_summary["<b>summary</b>"]
  insights_summary --- insights_summary_pages["insights home"]:::pages
  insights_summary_pages --- insights_summary_widgets["performance score<br/>what changed"]:::widgets
  insights --- insights_visibility["<b>visibility</b>"]
  insights_visibility --- insights_visibility_pages["visibility<br/>listing visibility"]:::pages
  insights_visibility_pages --- insights_visibility_widgets["impressions chart<br/>search position<br/>visibility tips"]:::widgets
  insights --- insights_search-terms["<b>search-terms</b>"]
  insights_search-terms --- insights_search-terms_pages["search terms<br/>search term"]:::pages
  insights_search-terms_pages --- insights_search-terms_widgets["top search terms<br/>missed searches"]:::widgets
  insights --- insights_traffic["<b>traffic</b>"]
  insights_traffic --- insights_traffic_pages["traffic<br/>traffic sources"]:::pages
  insights_traffic_pages --- insights_traffic_widgets["views chart"]:::widgets
  insights --- insights_engagement["<b>engagement</b>"]
  insights_engagement --- insights_engagement_pages["engagement"]:::pages
  insights_engagement_pages --- insights_engagement_widgets["favourites trend"]:::widgets
  insights --- insights_conversion["<b>conversion</b>"]
  insights_conversion --- insights_conversion_pages["sales funnel<br/>drop-off"]:::pages
  insights_conversion_pages --- insights_conversion_widgets["conversion chart"]:::widgets
  insights --- insights_revenue["<b>revenue</b>"]
  insights_revenue --- insights_revenue_pages["revenue<br/>revenue by listing"]:::pages
  insights_revenue_pages --- insights_revenue_widgets["revenue chart<br/>best sellers"]:::widgets
  insights --- insights_customers["<b>customers</b>"]
  insights_customers --- insights_customers_pages["customers<br/>repeat buyers"]:::pages
  insights_customers_pages --- insights_customers_widgets["buyer map"]:::widgets
  insights --- insights_benchmarks["<b>benchmarks</b>"]
  insights_benchmarks --- insights_benchmarks_pages["compare with similar sellers<br/>price position"]:::pages
  insights_benchmarks_pages --- insights_benchmarks_widgets["benchmark card"]:::widgets
  insights --- insights_ad-impact["<b>ad-impact</b>"]
  insights_ad-impact --- insights_ad-impact_pages["ad impact"]:::pages
  insights_ad-impact_pages --- insights_ad-impact_widgets["ad contribution"]:::widgets
  insights --- insights_forecasts["<b>forecasts</b>"]
  insights_forecasts --- insights_forecasts_pages["demand forecast"]:::pages
  insights_forecasts_pages --- insights_forecasts_widgets["demand chart"]:::widgets
  insights --- insights_alerts["<b>alerts</b>"]
  insights_alerts --- insights_alerts_pages["insight alerts<br/>create an alert"]:::pages
  insights_alerts_pages --- insights_alerts_widgets["latest insight alerts"]:::widgets
  insights --- insights_exports["<b>exports</b>"]
  insights_exports --- insights_exports_pages["exports<br/>scheduled exports"]:::pages
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Earnings

Get paid and stay in the books.

```mermaid
flowchart LR
  earnings(["<b>earnings</b>"])
  earnings --- earnings_balance["<b>balance</b>"]
  earnings_balance --- earnings_balance_pages["balance<br/>transactions"]:::pages
  earnings_balance_pages --- earnings_balance_widgets["balance card"]:::widgets
  earnings --- earnings_payouts["<b>payouts</b>"]
  earnings_payouts --- earnings_payouts_pages["payouts<br/>payout<br/>payout account"]:::pages
  earnings_payouts_pages --- earnings_payouts_widgets["next payout"]:::widgets
  earnings --- earnings_fees["<b>fees</b>"]
  earnings_fees --- earnings_fees_pages["fees<br/>fee calculator"]:::pages
  earnings_fees_pages --- earnings_fees_widgets["fee estimate"]:::widgets
  earnings --- earnings_statements["<b>statements</b>"]
  earnings_statements --- earnings_statements_pages["statements<br/>statement"]:::pages
  earnings --- earnings_tax-reports["<b>tax-reports</b>"]
  earnings_tax-reports --- earnings_tax-reports_pages["tax reports<br/>tax details"]:::pages
  earnings --- earnings_seller-credit["<b>seller-credit</b>"]
  earnings_seller-credit --- earnings_seller-credit_pages["seller credit<br/>credit application"]:::pages
  earnings_seller-credit_pages --- earnings_seller-credit_widgets["credit offer"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Advertising

Pay to be seen.

```mermaid
flowchart LR
  advertising(["<b>advertising</b>"])
  advertising --- advertising_campaigns["<b>campaigns</b>"]
  advertising_campaigns --- advertising_campaigns_pages["ad campaigns<br/>ad campaign<br/>create a campaign"]:::pages
  advertising_campaigns_pages --- advertising_campaigns_widgets["campaign status"]:::widgets
  advertising --- advertising_boosts["<b>boosts</b>"]
  advertising_boosts --- advertising_boosts_pages["boost a listing"]:::pages
  advertising_boosts_pages --- advertising_boosts_widgets["sponsored listings<br/>sponsored sellers"]:::widgets
  advertising --- advertising_creatives["<b>creatives</b>"]
  advertising_creatives --- advertising_creatives_pages["creative editor"]:::pages
  advertising_creatives_pages --- advertising_creatives_widgets["ad preview"]:::widgets
  advertising --- advertising_budgets["<b>budgets</b>"]
  advertising_budgets --- advertising_budgets_pages["budgets"]:::pages
  advertising_budgets_pages --- advertising_budgets_widgets["budget left"]:::widgets
  advertising --- advertising_reports["<b>reports</b>"]
  advertising_reports --- advertising_reports_pages["ad report"]:::pages
  advertising_reports_pages --- advertising_reports_widgets["ad performance"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Services

Finance, insure, inspect and move it.

```mermaid
flowchart LR
  services(["<b>services</b>"])
  services --- services_overview["<b>overview</b>"]
  services_overview --- services_overview_pages["my services<br/>service offer"]:::pages
  services_overview_pages --- services_overview_widgets["open service offers"]:::widgets
  services --- services_finance["<b>finance</b>"]
  services_finance --- services_finance_pages["finance calculator<br/>finance application<br/>my loan"]:::pages
  services_finance_pages --- services_finance_widgets["monthly cost<br/>affordable price"]:::widgets
  services --- services_insurance["<b>insurance</b>"]
  services_insurance --- services_insurance_pages["insurance quote<br/>my policy"]:::pages
  services_insurance_pages --- services_insurance_widgets["insurance offer"]:::widgets
  services --- services_inspections["<b>inspections</b>"]
  services_inspections --- services_inspections_pages["book an inspection<br/>inspection"]:::pages
  services_inspections_pages --- services_inspections_widgets["inspection offer"]:::widgets
  services --- services_transport["<b>transport</b>"]
  services_transport --- services_transport_pages["transport quote<br/>my transport"]:::pages
  services_transport_pages --- services_transport_widgets["transport estimate"]:::widgets
  services --- services_valuation["<b>valuation</b>"]
  services_valuation --- services_valuation_pages["value my item"]:::pages
  services_valuation_pages --- services_valuation_widgets["valuation teaser"]:::widgets
  services --- services_paperwork["<b>paperwork</b>"]
  services_paperwork --- services_paperwork_pages["paperwork help<br/>my paperwork"]:::pages
  services_paperwork_pages --- services_paperwork_widgets["paperwork checklist"]:::widgets
  services --- services_rentals["<b>rentals</b>"]
  services_rentals --- services_rentals_pages["rental handover"]:::pages
  services_rentals_pages --- services_rentals_widgets["rental price"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Account

Who you are and what you prefer. `access` is the sign-in page. The signed-in user is held by `core/session`, so that every area can read it.

```mermaid
flowchart LR
  account(["<b>account</b>"])
  account --- account_access["<b>access</b>"]
  account_access --- account_access_pages["sign in<br/>register<br/>reset password<br/>sign in with a code<br/>confirm identity<br/>choose a company"]:::pages
  account_access_pages --- account_access_widgets["sign in prompt"]:::widgets
  account --- account_profile["<b>profile</b>"]
  account_profile --- account_profile_pages["profile"]:::pages
  account_profile_pages --- account_profile_widgets["profile completeness<br/>account menu"]:::widgets
  account --- account_addresses["<b>addresses</b>"]
  account_addresses --- account_addresses_pages["addresses"]:::pages
  account_addresses_pages --- account_addresses_widgets["address picker"]:::widgets
  account --- account_security["<b>security</b>"]
  account_security --- account_security_pages["password<br/>two-step sign-in<br/>sessions"]:::pages
  account_security_pages --- account_security_widgets["security check"]:::widgets
  account --- account_privacy["<b>privacy</b>"]
  account_privacy --- account_privacy_pages["data and consent<br/>download my data<br/>delete account"]:::pages
  account_privacy_pages --- account_privacy_widgets["consent banner"]:::widgets
  account --- account_preferences["<b>preferences</b>"]
  account_preferences --- account_preferences_pages["notification settings<br/>reading and display"]:::pages
  account --- account_loyalty["<b>loyalty</b>"]
  account_loyalty --- account_loyalty_pages["membership<br/>rewards"]:::pages
  account_loyalty_pages --- account_loyalty_widgets["points balance<br/>reward offer"]:::widgets
  account --- account_verification["<b>verification</b>"]
  account_verification --- account_verification_pages["identity check<br/>business check"]:::pages
  account --- account_organizations["<b>organizations</b>"]
  account_organizations --- account_organizations_pages["company account<br/>company members<br/>approvals"]:::pages
  account_organizations_pages --- account_organizations_widgets["company switcher"]:::widgets
  account --- account_referrals["<b>referrals</b>"]
  account_referrals --- account_referrals_pages["invite friends"]:::pages
  account_referrals_pages --- account_referrals_widgets["referral banner"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Communication

Talk to people and get help. `inbox` is the page that lists past notifications. Delivering them is the job of `core/notifications`.

```mermaid
flowchart LR
  communication(["<b>communication</b>"])
  communication --- communication_messages["<b>messages</b>"]
  communication_messages --- communication_messages_pages["conversations<br/>conversation<br/>blocked people"]:::pages
  communication_messages_pages --- communication_messages_widgets["contact seller<br/>unread messages<br/>quick replies"]:::widgets
  communication --- communication_inbox["<b>inbox</b>"]
  communication_inbox --- communication_inbox_pages["notifications"]:::pages
  communication_inbox_pages --- communication_inbox_widgets["notification bell<br/>latest notifications"]:::widgets
  communication --- communication_announcements["<b>announcements</b>"]
  communication_announcements --- communication_announcements_pages["announcements"]:::pages
  communication_announcements_pages --- communication_announcements_widgets["announcement bar"]:::widgets
  communication --- communication_help["<b>help</b>"]
  communication_help --- communication_help_pages["help home<br/>help topic<br/>help article"]:::pages
  communication_help_pages --- communication_help_widgets["help search<br/>suggested articles"]:::widgets
  communication --- communication_cases["<b>cases</b>"]
  communication_cases --- communication_cases_pages["contact us<br/>my cases<br/>case"]:::pages
  communication_cases_pages --- communication_cases_widgets["case status"]:::widgets
  communication --- communication_assistant["<b>assistant</b>"]
  communication_assistant --- communication_assistant_pages["assistant"]:::pages
  communication_assistant_pages --- communication_assistant_widgets["chat button"]:::widgets
  communication --- communication_abuse-reports["<b>abuse-reports</b>"]
  communication_abuse-reports --- communication_abuse-reports_pages["report a listing<br/>report a person"]:::pages
  communication_abuse-reports_pages --- communication_abuse-reports_widgets["report button"]:::widgets
  communication --- communication_feedback["<b>feedback</b>"]
  communication_feedback --- communication_feedback_pages["give feedback"]:::pages
  communication_feedback_pages --- communication_feedback_widgets["feedback prompt"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Community

Meet others with the same interest.

```mermaid
flowchart LR
  community(["<b>community</b>"])
  community --- community_forums["<b>forums</b>"]
  community_forums --- community_forums_pages["forums<br/>thread<br/>start a thread"]:::pages
  community_forums_pages --- community_forums_widgets["latest threads"]:::widgets
  community --- community_groups["<b>groups</b>"]
  community_groups --- community_groups_pages["groups<br/>group"]:::pages
  community_groups_pages --- community_groups_widgets["group card"]:::widgets
  community --- community_stories["<b>stories</b>"]
  community_stories --- community_stories_pages["stories<br/>story<br/>write a story"]:::pages
  community_stories_pages --- community_stories_widgets["story strip"]:::widgets
  community --- community_members["<b>members</b>"]
  community_members --- community_members_pages["member<br/>member directory"]:::pages
  community_members_pages --- community_members_widgets["member card"]:::widgets
  community --- community_experts["<b>experts</b>"]
  community_experts --- community_experts_pages["ask an expert<br/>expert"]:::pages
  community_experts_pages --- community_experts_widgets["expert answer"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Blocks

Fill any page with ready-made sections. 15 domains and 55 widgets, listed in [Components](components.md#blocks).

## Product

Show, check and choose what a kind of product needs.

```mermaid
flowchart LR
  product(["<b>product</b>"])
  product --- product_facts["<b>facts</b>"]
  product_facts --- product_facts_widgets["fact table<br/>share of a day<br/>amount breakdown<br/>headline number"]:::widgets
  product --- product_labels["<b>labels</b>"]
  product_labels --- product_labels_widgets["feature tags<br/>ingredient list<br/>suited for"]:::widgets
  product --- product_records["<b>records</b>"]
  product_records --- product_records_pages["full record"]:::pages
  product_records_pages --- product_records_widgets["dated log<br/>entry table<br/>family tree<br/>programme"]:::widgets
  product --- product_scales["<b>scales</b>"]
  product_scales --- product_scales_widgets["class label<br/>wear meter<br/>level<br/>suitable range<br/>profile"]:::widgets
  product --- product_checklists["<b>checklists</b>"]
  product_checklists --- product_checklists_pages["my checklist"]:::pages
  product_checklists_pages --- product_checklists_widgets["what is included<br/>requirements"]:::widgets
  product --- product_compatibility["<b>compatibility</b>"]
  product_compatibility --- product_compatibility_pages["my things<br/>add a thing"]:::pages
  product_compatibility_pages --- product_compatibility_widgets["fits mine<br/>space check<br/>combination check<br/>code lookup"]:::widgets
  product --- product_sizes["<b>sizes</b>"]
  product_sizes --- product_sizes_pages["my sizes<br/>find my size"]:::pages
  product_sizes_pages --- product_sizes_widgets["size table<br/>size converter<br/>size finder<br/>how it fits<br/>compare with mine"]:::widgets
  product --- product_calculators["<b>calculators</b>"]
  product_calculators --- product_calculators_pages["cost calculator"]:::pages
  product_calculators_pages --- product_calculators_widgets["running costs<br/>quantity needed<br/>bulk price<br/>return on investment<br/>range by conditions<br/>scaled amounts"]:::widgets
  product --- product_advice["<b>advice</b>"]
  product_advice --- product_advice_pages["find what suits me<br/>my result"]:::pages
  product_advice_pages --- product_advice_widgets["needs quiz<br/>match score"]:::widgets
  product --- product_configurator["<b>configurator</b>"]
  product_configurator --- product_configurator_pages["build your own<br/>my builds<br/>shared build"]:::pages
  product_configurator_pages --- product_configurator_widgets["option picker<br/>finish picker<br/>part builder<br/>set builder<br/>personalisation"]:::widgets
  product --- product_plans["<b>plans</b>"]
  product_plans --- product_plans_pages["compare plans"]:::pages
  product_plans_pages --- product_plans_widgets["plan comparison<br/>licence picker<br/>hire or buy"]:::widgets
  product --- product_bookings["<b>bookings</b>"]
  product_bookings --- product_bookings_pages["book<br/>my bookings<br/>booking"]:::pages
  product_bookings_pages --- product_bookings_widgets["time slots<br/>stay calendar<br/>timetable<br/>group size"]:::widgets
  product --- product_requests["<b>requests</b>"]
  product_requests --- product_requests_pages["ask for a quote<br/>compare quotes<br/>my requests<br/>request"]:::pages
  product_requests_pages --- product_requests_widgets["quote request<br/>sample request<br/>document request<br/>made to order"]:::widgets
  product --- product_drawings["<b>drawings</b>"]
  product_drawings --- product_drawings_pages["drawing viewer"]:::pages
  product_drawings_pages --- product_drawings_widgets["marked drawing<br/>dimensions<br/>floor plan"]:::widgets
  product --- product_seating["<b>seating</b>"]
  product_seating --- product_seating_pages["choose your places"]:::pages
  product_seating_pages --- product_seating_widgets["seat map<br/>view from the seat<br/>price zones"]:::widgets
  product --- product_previews["<b>previews</b>"]
  product_previews --- product_previews_pages["try it in your room"]:::pages
  product_previews_pages --- product_previews_widgets["in your room<br/>true to scale<br/>try it on<br/>before and after"]:::widgets
  product --- product_samples["<b>samples</b>"]
  product_samples --- product_samples_pages["sample viewer"]:::pages
  product_samples_pages --- product_samples_widgets["sample pages<br/>listening samples<br/>close-up<br/>example gallery"]:::widgets
  product --- product_places["<b>places</b>"]
  product_places --- product_places_pages["place explorer"]:::pages
  product_places_pages --- product_places_widgets["what is nearby<br/>route map<br/>service area<br/>where it comes from"]:::widgets
  product --- product_measurements["<b>measurements</b>"]
  product_measurements --- product_measurements_widgets["measured curve<br/>benchmark<br/>what it saves"]:::widgets
  product --- product_proof["<b>proof</b>"]
  product_proof --- product_proof_pages["certificate<br/>ask for a check"]:::pages
  product_proof_pages --- product_proof_widgets["certificate card<br/>approval marks<br/>expert opinion<br/>licence check"]:::widgets
  product --- product_people["<b>people</b>"]
  product_people --- product_people_pages["person behind it"]:::pages
  product_people_pages --- product_people_widgets["person card<br/>team list<br/>qualifications"]:::widgets
  product --- product_seasons["<b>seasons</b>"]
  product_seasons --- product_seasons_widgets["month calendar<br/>best period<br/>due dates"]:::widgets
  product --- product_guidance["<b>guidance</b>"]
  product_guidance --- product_guidance_pages["step-by-step guide"]:::pages
  product_guidance_pages --- product_guidance_widgets["step guide<br/>care advice<br/>rules and conditions<br/>warning"]:::widgets
  product --- product_progress["<b>progress</b>"]
  product_progress --- product_progress_pages["follow it"]:::pages
  product_progress_pages --- product_progress_widgets["goal progress<br/>stage tracker<br/>lead time"]:::widgets
  product --- product_sets["<b>sets</b>"]
  product_sets --- product_sets_pages["my collection"]:::pages
  product_sets_pages --- product_sets_widgets["goes well with<br/>substitutes<br/>missing from my set"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Warehouse

Keep goods and get them out of the door.

```mermaid
flowchart LR
  warehouse(["<b>warehouse</b>"])
  warehouse --- warehouse_today["<b>today</b>"]
  warehouse_today --- warehouse_today_pages["warehouse today"]:::pages
  warehouse_today_pages --- warehouse_today_widgets["warehouse load"]:::widgets
  warehouse --- warehouse_receiving["<b>receiving</b>"]
  warehouse_receiving --- warehouse_receiving_pages["expected deliveries<br/>receive a delivery"]:::pages
  warehouse_receiving_pages --- warehouse_receiving_widgets["arrivals today"]:::widgets
  warehouse --- warehouse_places["<b>places</b>"]
  warehouse_places --- warehouse_places_pages["storage places<br/>storage place<br/>warehouse plan"]:::pages
  warehouse_places_pages --- warehouse_places_widgets["free space"]:::widgets
  warehouse --- warehouse_stock["<b>stock</b>"]
  warehouse_stock --- warehouse_stock_pages["stock<br/>stock item<br/>correct the stock"]:::pages
  warehouse_stock_pages --- warehouse_stock_widgets["running low"]:::widgets
  warehouse --- warehouse_movements["<b>movements</b>"]
  warehouse_movements --- warehouse_movements_pages["stock movements<br/>move goods"]:::pages
  warehouse --- warehouse_picking["<b>picking</b>"]
  warehouse_picking --- warehouse_picking_pages["pick lists<br/>pick a list"]:::pages
  warehouse_picking_pages --- warehouse_picking_widgets["waiting picks"]:::widgets
  warehouse --- warehouse_packing["<b>packing</b>"]
  warehouse_packing --- warehouse_packing_pages["orders to pack<br/>pack an order"]:::pages
  warehouse_packing_pages --- warehouse_packing_widgets["packed today"]:::widgets
  warehouse --- warehouse_dispatch["<b>dispatch</b>"]
  warehouse_dispatch --- warehouse_dispatch_pages["loading dock<br/>hand over to a carrier"]:::pages
  warehouse_dispatch_pages --- warehouse_dispatch_widgets["next pickups"]:::widgets
  warehouse --- warehouse_stocktaking["<b>stocktaking</b>"]
  warehouse_stocktaking --- warehouse_stocktaking_pages["stock counts<br/>count a place<br/>count differences"]:::pages
  warehouse_stocktaking_pages --- warehouse_stocktaking_widgets["last count"]:::widgets
  warehouse --- warehouse_returned-goods["<b>returned-goods</b>"]
  warehouse_returned-goods --- warehouse_returned-goods_pages["returned parcels<br/>check a returned item"]:::pages
  warehouse_returned-goods_pages --- warehouse_returned-goods_widgets["returns to check"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Fleet

Bring it to the customer with vehicles of your own.

```mermaid
flowchart LR
  fleet(["<b>fleet</b>"])
  fleet --- fleet_today["<b>today</b>"]
  fleet_today --- fleet_today_pages["deliveries today"]:::pages
  fleet_today_pages --- fleet_today_widgets["drivers on the road"]:::widgets
  fleet --- fleet_routes["<b>routes</b>"]
  fleet_routes --- fleet_routes_pages["routes<br/>route<br/>plan a route"]:::pages
  fleet_routes_pages --- fleet_routes_widgets["late stops"]:::widgets
  fleet --- fleet_my-tour["<b>my-tour</b>"]
  fleet_my-tour --- fleet_my-tour_pages["my tour<br/>stop<br/>proof of delivery"]:::pages
  fleet_my-tour_pages --- fleet_my-tour_widgets["next stop"]:::widgets
  fleet --- fleet_drivers["<b>drivers</b>"]
  fleet_drivers --- fleet_drivers_pages["drivers<br/>driver"]:::pages
  fleet --- fleet_vehicles["<b>vehicles</b>"]
  fleet_vehicles --- fleet_vehicles_pages["vehicles<br/>vehicle<br/>add a vehicle"]:::pages
  fleet_vehicles_pages --- fleet_vehicles_widgets["vehicles off the road"]:::widgets
  fleet --- fleet_maintenance["<b>maintenance</b>"]
  fleet_maintenance --- fleet_maintenance_pages["maintenance plan<br/>report a defect"]:::pages
  fleet_maintenance_pages --- fleet_maintenance_widgets["next inspections"]:::widgets
  fleet --- fleet_delivery-areas["<b>delivery-areas</b>"]
  fleet_delivery-areas --- fleet_delivery-areas_pages["delivery areas<br/>delivery area<br/>draw a delivery area"]:::pages
  fleet --- fleet_time-windows["<b>time-windows</b>"]
  fleet_time-windows --- fleet_time-windows_pages["time windows<br/>edit time windows"]:::pages
  fleet_time-windows_pages --- fleet_time-windows_widgets["bookable times"]:::widgets
  fleet --- fleet_failed-deliveries["<b>failed-deliveries</b>"]
  fleet_failed-deliveries --- fleet_failed-deliveries_pages["failed deliveries<br/>try again"]:::pages
  fleet_failed-deliveries_pages --- fleet_failed-deliveries_widgets["failed today"]:::widgets
  fleet --- fleet_costs["<b>costs</b>"]
  fleet_costs --- fleet_costs_pages["cost per delivery"]:::pages
  fleet_costs_pages --- fleet_costs_widgets["delivery cost trend"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Stores

Sell across the counter.

```mermaid
flowchart LR
  stores(["<b>stores</b>"])
  stores --- stores_today["<b>today</b>"]
  stores_today --- stores_today_pages["store today"]:::pages
  stores_today_pages --- stores_today_widgets["store sales"]:::widgets
  stores --- stores_directory["<b>directory</b>"]
  stores_directory --- stores_directory_pages["stores<br/>store<br/>edit a store"]:::pages
  stores_directory_pages --- stores_directory_widgets["store status"]:::widgets
  stores --- stores_counter["<b>counter</b>"]
  stores_counter --- stores_counter_pages["counter<br/>take a payment<br/>receipt"]:::pages
  stores_counter_pages --- stores_counter_widgets["last receipts"]:::widgets
  stores --- stores_tills["<b>tills</b>"]
  stores_tills --- stores_tills_pages["tills<br/>till<br/>close the till"]:::pages
  stores_tills_pages --- stores_tills_widgets["cash difference"]:::widgets
  stores --- stores_pickup-desk["<b>pickup-desk</b>"]
  stores_pickup-desk --- stores_pickup-desk_pages["orders to pick up<br/>hand over an order"]:::pages
  stores_pickup-desk_pages --- stores_pickup-desk_widgets["waiting pickups"]:::widgets
  stores --- stores_counter-returns["<b>counter-returns</b>"]
  stores_counter-returns --- stores_counter-returns_pages["returns at the counter<br/>take back an item"]:::pages
  stores --- stores_store-stock["<b>store-stock</b>"]
  stores_store-stock --- stores_store-stock_pages["stock in this store<br/>ask another store"]:::pages
  stores_store-stock_pages --- stores_store-stock_widgets["stock in stores"]:::widgets
  stores --- stores_appointments["<b>appointments</b>"]
  stores_appointments --- stores_appointments_pages["store appointments<br/>store appointment"]:::pages
  stores_appointments_pages --- stores_appointments_widgets["next appointments"]:::widgets
  stores --- stores_price-tags["<b>price-tags</b>"]
  stores_price-tags --- stores_price-tags_pages["price tags<br/>print price tags"]:::pages
  stores --- stores_comparison["<b>comparison</b>"]
  stores_comparison --- stores_comparison_pages["stores compared"]:::pages
  stores_comparison_pages --- stores_comparison_widgets["best stores"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Purchasing

Buy what gets sold.

```mermaid
flowchart LR
  purchasing(["<b>purchasing</b>"])
  purchasing --- purchasing_today["<b>today</b>"]
  purchasing_today --- purchasing_today_pages["purchasing today"]:::pages
  purchasing_today_pages --- purchasing_today_widgets["open purchase orders"]:::widgets
  purchasing --- purchasing_suppliers["<b>suppliers</b>"]
  purchasing_suppliers --- purchasing_suppliers_pages["suppliers<br/>supplier<br/>add a supplier"]:::pages
  purchasing_suppliers_pages --- purchasing_suppliers_widgets["supplier card"]:::widgets
  purchasing --- purchasing_supplier-prices["<b>supplier-prices</b>"]
  purchasing_supplier-prices --- purchasing_supplier-prices_pages["supplier prices<br/>compare suppliers"]:::pages
  purchasing_supplier-prices_pages --- purchasing_supplier-prices_widgets["price changes"]:::widgets
  purchasing --- purchasing_purchase-orders["<b>purchase-orders</b>"]
  purchasing_purchase-orders --- purchasing_purchase-orders_pages["purchase orders<br/>purchase order<br/>order goods"]:::pages
  purchasing_purchase-orders_pages --- purchasing_purchase-orders_widgets["late deliveries"]:::widgets
  purchasing --- purchasing_reordering["<b>reordering</b>"]
  purchasing_reordering --- purchasing_reordering_pages["what to reorder<br/>reorder rules"]:::pages
  purchasing_reordering_pages --- purchasing_reordering_widgets["reorder suggestions"]:::widgets
  purchasing --- purchasing_approvals["<b>approvals</b>"]
  purchasing_approvals --- purchasing_approvals_pages["purchases to approve<br/>approve a purchase"]:::pages
  purchasing_approvals_pages --- purchasing_approvals_widgets["purchases to approve"]:::widgets
  purchasing --- purchasing_supplier-bills["<b>supplier-bills</b>"]
  purchasing_supplier-bills --- purchasing_supplier-bills_pages["supplier bills<br/>check a supplier bill"]:::pages
  purchasing_supplier-bills_pages --- purchasing_supplier-bills_widgets["bills to check"]:::widgets
  purchasing --- purchasing_complaints["<b>complaints</b>"]
  purchasing_complaints --- purchasing_complaints_pages["complaints to suppliers<br/>complaint<br/>file a complaint"]:::pages
  purchasing --- purchasing_agreements["<b>agreements</b>"]
  purchasing_agreements --- purchasing_agreements_pages["supply agreements<br/>supply agreement<br/>add an agreement"]:::pages
  purchasing_agreements_pages --- purchasing_agreements_widgets["agreements that end soon"]:::widgets
  purchasing --- purchasing_supplier-quality["<b>supplier-quality</b>"]
  purchasing_supplier-quality --- purchasing_supplier-quality_pages["supplier quality"]:::pages
  purchasing_supplier-quality_pages --- purchasing_supplier-quality_widgets["supplier score"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Product-data

Say the right thing about every product.

```mermaid
flowchart LR
  product-data(["<b>product-data</b>"])
  product-data --- product-data_today["<b>today</b>"]
  product-data_today --- product-data_today_pages["product data today"]:::pages
  product-data_today_pages --- product-data_today_widgets["completeness of products"]:::widgets
  product-data --- product-data_items["<b>items</b>"]
  product-data_items --- product-data_items_pages["items<br/>item<br/>edit an item"]:::pages
  product-data_items_pages --- product-data_items_widgets["recently changed items"]:::widgets
  product-data --- product-data_missing-details["<b>missing-details</b>"]
  product-data_missing-details --- product-data_missing-details_pages["missing details<br/>fill in details"]:::pages
  product-data_missing-details_pages --- product-data_missing-details_widgets["missing details"]:::widgets
  product-data --- product-data_translations["<b>translations</b>"]
  product-data_translations --- product-data_translations_pages["items to translate<br/>translate an item"]:::pages
  product-data_translations_pages --- product-data_translations_widgets["translation progress"]:::widgets
  product-data --- product-data_pictures["<b>pictures</b>"]
  product-data_pictures --- product-data_pictures_pages["item pictures<br/>assign pictures"]:::pages
  product-data_pictures_pages --- product-data_pictures_widgets["items without pictures"]:::widgets
  product-data --- product-data_item-groups["<b>item-groups</b>"]
  product-data_item-groups --- product-data_item-groups_pages["item groups<br/>item group<br/>build an item group"]:::pages
  product-data --- product-data_related-items["<b>related-items</b>"]
  product-data_related-items --- product-data_related-items_pages["related items<br/>relate items"]:::pages
  product-data --- product-data_approvals["<b>approvals</b>"]
  product-data_approvals --- product-data_approvals_pages["items to approve<br/>approve an item"]:::pages
  product-data_approvals_pages --- product-data_approvals_widgets["items to approve"]:::widgets
  product-data --- product-data_duplicates["<b>duplicates</b>"]
  product-data_duplicates --- product-data_duplicates_pages["possible duplicates<br/>merge items"]:::pages
  product-data --- product-data_outlets["<b>outlets</b>"]
  product-data_outlets --- product-data_outlets_pages["where items appear<br/>outlet rules"]:::pages
  product-data_outlets_pages --- product-data_outlets_widgets["outlet errors"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Customers

Know customers and look after them.

```mermaid
flowchart LR
  customers(["<b>customers</b>"])
  customers --- customers_today["<b>today</b>"]
  customers_today --- customers_today_pages["customers today"]:::pages
  customers_today_pages --- customers_today_widgets["new customers"]:::widgets
  customers --- customers_timelines["<b>timelines</b>"]
  customers_timelines --- customers_timelines_pages["customers<br/>customer timeline"]:::pages
  customers_timelines_pages --- customers_timelines_widgets["customer summary"]:::widgets
  customers --- customers_segments["<b>segments</b>"]
  customers_segments --- customers_segments_pages["segments<br/>segment<br/>build a segment"]:::pages
  customers_segments_pages --- customers_segments_widgets["segment size"]:::widgets
  customers --- customers_follow-ups["<b>follow-ups</b>"]
  customers_follow-ups --- customers_follow-ups_pages["follow-ups<br/>plan a follow-up"]:::pages
  customers_follow-ups_pages --- customers_follow-ups_widgets["follow-ups due"]:::widgets
  customers --- customers_calls["<b>calls</b>"]
  customers_calls --- customers_calls_pages["call list<br/>log a call"]:::pages
  customers --- customers_win-back["<b>win-back</b>"]
  customers_win-back --- customers_win-back_pages["customers at risk<br/>win a customer back"]:::pages
  customers_win-back_pages --- customers_win-back_widgets["customers at risk"]:::widgets
  customers --- customers_key-accounts["<b>key-accounts</b>"]
  customers_key-accounts --- customers_key-accounts_pages["key accounts<br/>key account<br/>account plan"]:::pages
  customers_key-accounts_pages --- customers_key-accounts_widgets["key account health"]:::widgets
  customers --- customers_goodwill["<b>goodwill</b>"]
  customers_goodwill --- customers_goodwill_pages["goodwill<br/>offer goodwill"]:::pages
  customers_goodwill_pages --- customers_goodwill_widgets["goodwill this month"]:::widgets
  customers --- customers_portfolios["<b>portfolios</b>"]
  customers_portfolios --- customers_portfolios_pages["my customers<br/>hand over customers"]:::pages
  customers --- customers_letters["<b>letters</b>"]
  customers_letters --- customers_letters_pages["letters<br/>letter<br/>write a letter"]:::pages
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Finance

Know what is owed, paid and left.

```mermaid
flowchart LR
  finance(["<b>finance</b>"])
  finance --- finance_today["<b>today</b>"]
  finance_today --- finance_today_pages["finance today"]:::pages
  finance_today_pages --- finance_today_widgets["cash position"]:::widgets
  finance --- finance_ledger["<b>ledger</b>"]
  finance_ledger --- finance_ledger_pages["ledger<br/>ledger entry<br/>book an entry"]:::pages
  finance_ledger_pages --- finance_ledger_widgets["latest entries"]:::widgets
  finance --- finance_accounts["<b>accounts</b>"]
  finance_accounts --- finance_accounts_pages["ledger accounts<br/>ledger account"]:::pages
  finance_accounts_pages --- finance_accounts_widgets["account balance"]:::widgets
  finance --- finance_bank-matching["<b>bank-matching</b>"]
  finance_bank-matching --- finance_bank-matching_pages["bank transactions<br/>match a payment"]:::pages
  finance_bank-matching_pages --- finance_bank-matching_widgets["unmatched payments"]:::widgets
  finance --- finance_receivables["<b>receivables</b>"]
  finance_receivables --- finance_receivables_pages["open invoices<br/>open invoice"]:::pages
  finance_receivables_pages --- finance_receivables_widgets["overdue invoices"]:::widgets
  finance --- finance_reminders["<b>reminders</b>"]
  finance_reminders --- finance_reminders_pages["payment reminders<br/>send reminders"]:::pages
  finance_reminders_pages --- finance_reminders_widgets["reminders to send"]:::widgets
  finance --- finance_payables["<b>payables</b>"]
  finance_payables --- finance_payables_pages["bills to pay<br/>pay bills"]:::pages
  finance_payables_pages --- finance_payables_widgets["bills due"]:::widgets
  finance --- finance_month-end["<b>month-end</b>"]
  finance_month-end --- finance_month-end_pages["closing checklist<br/>close the month"]:::pages
  finance_month-end_pages --- finance_month-end_widgets["closing progress"]:::widgets
  finance --- finance_tax-returns["<b>tax-returns</b>"]
  finance_tax-returns --- finance_tax-returns_pages["tax returns<br/>tax return"]:::pages
  finance_tax-returns_pages --- finance_tax-returns_widgets["next tax return"]:::widgets
  finance --- finance_budgets["<b>budgets</b>"]
  finance_budgets --- finance_budgets_pages["budgets<br/>budget<br/>plan a budget"]:::pages
  finance_budgets_pages --- finance_budgets_widgets["budget used"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Business

Buy for a company.

```mermaid
flowchart LR
  business(["<b>business</b>"])
  business --- business_today["<b>today</b>"]
  business_today --- business_today_pages["company purchasing"]:::pages
  business_today_pages --- business_today_widgets["company spending"]:::widgets
  business --- business_requisitions["<b>requisitions</b>"]
  business_requisitions --- business_requisitions_pages["purchase requests<br/>purchase request<br/>ask to buy something"]:::pages
  business_requisitions_pages --- business_requisitions_widgets["my purchase requests"]:::widgets
  business --- business_approvals["<b>approvals</b>"]
  business_approvals --- business_approvals_pages["requests to approve<br/>approval rules"]:::pages
  business_approvals_pages --- business_approvals_widgets["requests to approve"]:::widgets
  business --- business_team-budgets["<b>team-budgets</b>"]
  business_team-budgets --- business_team-budgets_pages["team budgets<br/>team budget<br/>set a team budget"]:::pages
  business_team-budgets_pages --- business_team-budgets_widgets["budget left"]:::widgets
  business --- business_order-lists["<b>order-lists</b>"]
  business_order-lists --- business_order-lists_pages["order lists<br/>order list<br/>edit an order list"]:::pages
  business_order-lists_pages --- business_order-lists_widgets["reorder in one step"]:::widgets
  business --- business_quick-order["<b>quick-order</b>"]
  business_quick-order --- business_quick-order_pages["quick order"]:::pages
  business_quick-order_pages --- business_quick-order_widgets["quick order"]:::widgets
  business --- business_agreed-prices["<b>agreed-prices</b>"]
  business_agreed-prices --- business_agreed-prices_pages["agreed prices"]:::pages
  business_agreed-prices_pages --- business_agreed-prices_widgets["your price"]:::widgets
  business --- business_cost-centers["<b>cost-centers</b>"]
  business_cost-centers --- business_cost-centers_pages["cost centers<br/>edit a cost center"]:::pages
  business --- business_spending["<b>spending</b>"]
  business_spending --- business_spending_pages["spending report"]:::pages
  business_spending_pages --- business_spending_widgets["spending by team"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Compliance

Keep the rules, and be able to prove it.

```mermaid
flowchart LR
  compliance(["<b>compliance</b>"])
  compliance --- compliance_today["<b>today</b>"]
  compliance_today --- compliance_today_pages["compliance today"]:::pages
  compliance_today_pages --- compliance_today_widgets["open duties"]:::widgets
  compliance --- compliance_recalls["<b>recalls</b>"]
  compliance_recalls --- compliance_recalls_pages["recalls<br/>recall<br/>start a recall"]:::pages
  compliance_recalls_pages --- compliance_recalls_widgets["recall notice"]:::widgets
  compliance --- compliance_privacy-requests["<b>privacy-requests</b>"]
  compliance_privacy-requests --- compliance_privacy-requests_pages["privacy requests<br/>privacy request"]:::pages
  compliance_privacy-requests_pages --- compliance_privacy-requests_widgets["privacy requests due"]:::widgets
  compliance --- compliance_records["<b>records</b>"]
  compliance_records --- compliance_records_pages["records<br/>record<br/>keep a record"]:::pages
  compliance --- compliance_retention["<b>retention</b>"]
  compliance_retention --- compliance_retention_pages["retention rules<br/>edit a retention rule"]:::pages
  compliance_retention_pages --- compliance_retention_widgets["records to delete"]:::widgets
  compliance --- compliance_product-safety["<b>product-safety</b>"]
  compliance_product-safety --- compliance_product-safety_pages["safety checks<br/>check an item"]:::pages
  compliance_product-safety_pages --- compliance_product-safety_widgets["missing certificates"]:::widgets
  compliance --- compliance_name-checks["<b>name-checks</b>"]
  compliance_name-checks --- compliance_name-checks_pages["name checks<br/>name check"]:::pages
  compliance_name-checks_pages --- compliance_name-checks_widgets["hits to check"]:::widgets
  compliance --- compliance_data-incidents["<b>data-incidents</b>"]
  compliance_data-incidents --- compliance_data-incidents_pages["data incidents<br/>data incident<br/>report a data incident"]:::pages
  compliance --- compliance_policies["<b>policies</b>"]
  compliance_policies --- compliance_policies_pages["policies<br/>policy<br/>confirm a policy"]:::pages
  compliance_policies_pages --- compliance_policies_widgets["policies to confirm"]:::widgets
  compliance --- compliance_audits["<b>audits</b>"]
  compliance_audits --- compliance_audits_pages["audits<br/>audit<br/>prepare an audit"]:::pages
  compliance_audits_pages --- compliance_audits_widgets["next audit"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Staff

Plan the work and look after the team.

```mermaid
flowchart LR
  staff(["<b>staff</b>"])
  staff --- staff_today["<b>today</b>"]
  staff_today --- staff_today_pages["my work day"]:::pages
  staff_today_pages --- staff_today_widgets["my next shift"]:::widgets
  staff --- staff_shifts["<b>shifts</b>"]
  staff_shifts --- staff_shifts_pages["shift plan<br/>shift<br/>plan a shift"]:::pages
  staff_shifts_pages --- staff_shifts_widgets["open shifts"]:::widgets
  staff --- staff_swaps["<b>swaps</b>"]
  staff_swaps --- staff_swaps_pages["shifts to swap<br/>offer a shift"]:::pages
  staff --- staff_time-clock["<b>time-clock</b>"]
  staff_time-clock --- staff_time-clock_pages["my hours<br/>correct my hours"]:::pages
  staff_time-clock_pages --- staff_time-clock_widgets["clock in"]:::widgets
  staff --- staff_absences["<b>absences</b>"]
  staff_absences --- staff_absences_pages["absences<br/>absence<br/>ask for time off"]:::pages
  staff_absences_pages --- staff_absences_widgets["days off left"]:::widgets
  staff --- staff_training["<b>training</b>"]
  staff_training --- staff_training_pages["courses<br/>course"]:::pages
  staff_training_pages --- staff_training_widgets["training due"]:::widgets
  staff --- staff_tasks["<b>tasks</b>"]
  staff_tasks --- staff_tasks_pages["my tasks<br/>task<br/>hand out a task"]:::pages
  staff_tasks_pages --- staff_tasks_widgets["my tasks"]:::widgets
  staff --- staff_handbook["<b>handbook</b>"]
  staff_handbook --- staff_handbook_pages["handbook<br/>handbook page"]:::pages
  staff --- staff_colleagues["<b>colleagues</b>"]
  staff_colleagues --- staff_colleagues_pages["colleagues<br/>colleague"]:::pages
  staff_colleagues_pages --- staff_colleagues_widgets["who is here"]:::widgets
  staff --- staff_first-days["<b>first-days</b>"]
  staff_first-days --- staff_first-days_pages["first days<br/>first days plan"]:::pages
  staff_first-days_pages --- staff_first-days_widgets["first days progress"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Repairs

Fix it, grade it and sell it again.

```mermaid
flowchart LR
  repairs(["<b>repairs</b>"])
  repairs --- repairs_today["<b>today</b>"]
  repairs_today --- repairs_today_pages["workshop today"]:::pages
  repairs_today_pages --- repairs_today_widgets["workshop load"]:::widgets
  repairs --- repairs_intake["<b>intake</b>"]
  repairs_intake --- repairs_intake_pages["items taken in<br/>take in an item"]:::pages
  repairs_intake_pages --- repairs_intake_widgets["waiting items"]:::widgets
  repairs --- repairs_grading["<b>grading</b>"]
  repairs_grading --- repairs_grading_pages["items to grade<br/>grade an item"]:::pages
  repairs_grading_pages --- repairs_grading_widgets["grades this month"]:::widgets
  repairs --- repairs_jobs["<b>jobs</b>"]
  repairs_jobs --- repairs_jobs_pages["repairs<br/>repair<br/>work on a repair"]:::pages
  repairs_jobs_pages --- repairs_jobs_widgets["repair status"]:::widgets
  repairs --- repairs_estimates["<b>estimates</b>"]
  repairs_estimates --- repairs_estimates_pages["repair estimates<br/>estimate a repair"]:::pages
  repairs_estimates_pages --- repairs_estimates_widgets["estimates to approve"]:::widgets
  repairs --- repairs_spare-parts["<b>spare-parts</b>"]
  repairs_spare-parts --- repairs_spare-parts_pages["spare parts<br/>order a spare part"]:::pages
  repairs_spare-parts_pages --- repairs_spare-parts_widgets["missing parts"]:::widgets
  repairs --- repairs_final-checks["<b>final-checks</b>"]
  repairs_final-checks --- repairs_final-checks_pages["items to check<br/>final check"]:::pages
  repairs --- repairs_resale["<b>resale</b>"]
  repairs_resale --- repairs_resale_pages["ready to sell<br/>put it up for sale"]:::pages
  repairs_resale_pages --- repairs_resale_widgets["resale value"]:::widgets
  repairs --- repairs_trade-in["<b>trade-in</b>"]
  repairs_trade-in --- repairs_trade-in_pages["trade in an item<br/>my trade-ins"]:::pages
  repairs_trade-in_pages --- repairs_trade-in_widgets["trade-in value"]:::widgets
  repairs --- repairs_recycling["<b>recycling</b>"]
  repairs_recycling --- repairs_recycling_pages["items to recycle<br/>hand over for recycling"]:::pages
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Saleroom

Run auctions in a room and online.

```mermaid
flowchart LR
  saleroom(["<b>saleroom</b>"])
  saleroom --- saleroom_today["<b>today</b>"]
  saleroom_today --- saleroom_today_pages["saleroom today"]:::pages
  saleroom_today_pages --- saleroom_today_widgets["next sale"]:::widgets
  saleroom --- saleroom_sales["<b>sales</b>"]
  saleroom_sales --- saleroom_sales_pages["auction sales<br/>auction sale<br/>plan a sale"]:::pages
  saleroom_sales_pages --- saleroom_sales_widgets["sale countdown"]:::widgets
  saleroom --- saleroom_consignments["<b>consignments</b>"]
  saleroom_consignments --- saleroom_consignments_pages["consignments<br/>consignment<br/>take in a consignment"]:::pages
  saleroom_consignments_pages --- saleroom_consignments_widgets["consignments to answer"]:::widgets
  saleroom --- saleroom_lots["<b>lots</b>"]
  saleroom_lots --- saleroom_lots_pages["lots<br/>lot<br/>describe a lot"]:::pages
  saleroom_lots_pages --- saleroom_lots_widgets["lots without pictures"]:::widgets
  saleroom --- saleroom_catalogs["<b>catalogs</b>"]
  saleroom_catalogs --- saleroom_catalogs_pages["sale catalogs<br/>sale catalog"]:::pages
  saleroom_catalogs_pages --- saleroom_catalogs_widgets["catalog preview"]:::widgets
  saleroom --- saleroom_bidders["<b>bidders</b>"]
  saleroom_bidders --- saleroom_bidders_pages["bidders<br/>bidder<br/>register to bid"]:::pages
  saleroom_bidders_pages --- saleroom_bidders_widgets["bidders to approve"]:::widgets
  saleroom --- saleroom_live["<b>live</b>"]
  saleroom_live --- saleroom_live_pages["live saleroom<br/>auctioneer desk"]:::pages
  saleroom_live_pages --- saleroom_live_widgets["live sale"]:::widgets
  saleroom --- saleroom_absentee-bids["<b>absentee-bids</b>"]
  saleroom_absentee-bids --- saleroom_absentee-bids_pages["absentee bids<br/>leave a bid"]:::pages
  saleroom --- saleroom_settlement["<b>settlement</b>"]
  saleroom_settlement --- saleroom_settlement_pages["sale results<br/>settle a lot"]:::pages
  saleroom_settlement_pages --- saleroom_settlement_widgets["sale total"]:::widgets
  saleroom --- saleroom_unsold["<b>unsold</b>"]
  saleroom_unsold --- saleroom_unsold_pages["unsold lots<br/>offer after the sale"]:::pages
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Content

Create, translate and publish what people read and see.

```mermaid
flowchart LR
  content(["<b>content</b>"])
  content --- content_home["<b>home</b>"]
  content_home --- content_home_pages["content home"]:::pages
  content_home_pages --- content_home_widgets["waiting for me"]:::widgets
  content --- content_articles["<b>articles</b>"]
  content_articles --- content_articles_pages["articles<br/>article editor<br/>compare versions"]:::pages
  content --- content_page-builder["<b>page-builder</b>"]
  content_page-builder --- content_page-builder_pages["content pages<br/>page builder<br/>page preview"]:::pages
  content --- content_pages["<b>pages</b>"]
  content_pages --- content_pages_pages["page"]:::pages
  content --- content_emails["<b>emails</b>"]
  content_emails --- content_emails_pages["email templates<br/>email editor<br/>test an email"]:::pages
  content --- content_forms["<b>forms</b>"]
  content_forms --- content_forms_pages["forms<br/>form builder<br/>form answers"]:::pages
  content_forms_pages --- content_forms_widgets["form answers today"]:::widgets
  content --- content_surveys["<b>surveys</b>"]
  content_surveys --- content_surveys_pages["surveys<br/>survey builder<br/>survey results"]:::pages
  content --- content_media["<b>media</b>"]
  content_media --- content_media_pages["media<br/>media details<br/>picture editor<br/>video trimmer"]:::pages
  content_media_pages --- content_media_widgets["media picker"]:::widgets
  content --- content_social-posts["<b>social-posts</b>"]
  content_social-posts --- content_social-posts_pages["social posts<br/>write a social post"]:::pages
  content_social-posts_pages --- content_social-posts_widgets["next posts"]:::widgets
  content --- content_calendar["<b>calendar</b>"]
  content_calendar --- content_calendar_pages["content calendar"]:::pages
  content_calendar_pages --- content_calendar_widgets["published this week"]:::widgets
  content --- content_approvals["<b>approvals</b>"]
  content_approvals --- content_approvals_pages["content to approve<br/>review content"]:::pages
  content_approvals_pages --- content_approvals_widgets["content to approve"]:::widgets
  content --- content_translation-desk["<b>translation-desk</b>"]
  content_translation-desk --- content_translation-desk_pages["content to translate<br/>translate side by side<br/>glossary"]:::pages
  content --- content_search-engines["<b>search-engines</b>"]
  content_search-engines --- content_search-engines_pages["search engine check<br/>page titles<br/>redirects"]:::pages
  content_search-engines_pages --- content_search-engines_widgets["search engine score"]:::widgets
  content --- content_content-types["<b>content-types</b>"]
  content_content-types --- content_content-types_pages["content types<br/>content type editor"]:::pages
  content --- content_print["<b>print</b>"]
  content_print --- content_print_pages["print layouts<br/>print editor"]:::pages
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Marketing

Win customers and bring them back.

```mermaid
flowchart LR
  marketing(["<b>marketing</b>"])
  marketing --- marketing_plan["<b>plan</b>"]
  marketing_plan --- marketing_plan_pages["marketing calendar<br/>marketing budget"]:::pages
  marketing_plan_pages --- marketing_plan_widgets["running campaigns"]:::widgets
  marketing --- marketing_campaigns["<b>campaigns</b>"]
  marketing_campaigns --- marketing_campaigns_pages["campaigns<br/>campaign<br/>campaign planner"]:::pages
  marketing_campaigns_pages --- marketing_campaigns_widgets["campaign result"]:::widgets
  marketing --- marketing_landing-pages["<b>landing-pages</b>"]
  marketing_landing-pages --- marketing_landing-pages_pages["landing pages<br/>landing page<br/>landing page editor"]:::pages
  marketing --- marketing_newsletters["<b>newsletters</b>"]
  marketing_newsletters --- marketing_newsletters_pages["newsletters<br/>newsletter<br/>write a newsletter"]:::pages
  marketing_newsletters_pages --- marketing_newsletters_widgets["newsletter result"]:::widgets
  marketing --- marketing_customer-journeys["<b>customer-journeys</b>"]
  marketing_customer-journeys --- marketing_customer-journeys_pages["customer journeys<br/>journey canvas<br/>journey result"]:::pages
  marketing --- marketing_coupons["<b>coupons</b>"]
  marketing_coupons --- marketing_coupons_pages["coupon codes<br/>coupon<br/>create coupons"]:::pages
  marketing_coupons_pages --- marketing_coupons_widgets["coupons used"]:::widgets
  marketing --- marketing_contests["<b>contests</b>"]
  marketing_contests --- marketing_contests_pages["contests<br/>contest<br/>set up a contest<br/>take part"]:::pages
  marketing_contests_pages --- marketing_contests_widgets["running contest"]:::widgets
  marketing --- marketing_launches["<b>launches</b>"]
  marketing_launches --- marketing_launches_pages["product launches<br/>launch room<br/>plan a launch"]:::pages
  marketing_launches_pages --- marketing_launches_widgets["launch countdown"]:::widgets
  marketing --- marketing_partners["<b>partners</b>"]
  marketing_partners --- marketing_partners_pages["partner program<br/>partners<br/>partner<br/>become a partner"]:::pages
  marketing_partners_pages --- marketing_partners_widgets["partner link"]:::widgets
  marketing --- marketing_creators["<b>creators</b>"]
  marketing_creators --- marketing_creators_pages["creators<br/>creator<br/>creator brief"]:::pages
  marketing --- marketing_recommendations["<b>recommendations</b>"]
  marketing_recommendations --- marketing_recommendations_pages["recommendation rules<br/>recommendation editor"]:::pages
  marketing --- marketing_spin-and-win["<b>spin-and-win</b>"]
  marketing_spin-and-win --- marketing_spin-and-win_pages["games<br/>game editor"]:::pages
  marketing_spin-and-win_pages --- marketing_spin-and-win_widgets["wheel of offers<br/>scratch card<br/>advent calendar"]:::widgets
  marketing --- marketing_price-comparison["<b>price-comparison</b>"]
  marketing_price-comparison --- marketing_price-comparison_pages["product feeds<br/>feed editor<br/>feed errors"]:::pages
  marketing_price-comparison_pages --- marketing_price-comparison_widgets["feed health"]:::widgets
  marketing --- marketing_brand-kit["<b>brand-kit</b>"]
  marketing_brand-kit --- marketing_brand-kit_pages["brand kit<br/>brand guidelines"]:::pages
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Company-site

Tell the world who the company is.

```mermaid
flowchart LR
  company-site(["<b>company-site</b>"])
  company-site --- company-site_home["<b>home</b>"]
  company-site_home --- company-site_home_pages["company home"]:::pages
  company-site_home_pages --- company-site_home_widgets["opening<br/>what we do<br/>company in numbers<br/>ways on"]:::widgets
  company-site --- company-site_about["<b>about</b>"]
  company-site_about --- company-site_about_pages["about us<br/>our history<br/>leadership"]:::pages
  company-site_about_pages --- company-site_about_widgets["principles<br/>where the money goes<br/>milestones<br/>leadership team<br/>who decides what"]:::widgets
  company-site --- company-site_press["<b>press</b>"]
  company-site_press --- company-site_press_pages["press room<br/>press release<br/>press pictures"]:::pages
  company-site_press_pages --- company-site_press_widgets["latest press releases<br/>press releases<br/>press release text<br/>press pictures<br/>press contact"]:::widgets
  company-site --- company-site_careers["<b>careers</b>"]
  company-site_careers --- company-site_careers_pages["open jobs<br/>job<br/>apply<br/>life at the company"]:::pages
  company-site_careers_pages --- company-site_careers_widgets["open jobs<br/>job description<br/>application form<br/>how we hire<br/>what you get<br/>a week here<br/>jobs like this"]:::widgets
  company-site --- company-site_applications["<b>applications</b>"]
  company-site_applications --- company-site_applications_pages["applicants<br/>applicant<br/>hiring board<br/>vacancies<br/>vacancy"]:::pages
  company-site_applications_pages --- company-site_applications_widgets["new applicants"]:::widgets
  company-site --- company-site_investors["<b>investors</b>"]
  company-site_investors --- company-site_investors_pages["investors<br/>financial reports<br/>share price"]:::pages
  company-site_investors_pages --- company-site_investors_widgets["share price"]:::widgets
  company-site --- company-site_responsibility["<b>responsibility</b>"]
  company-site_responsibility --- company-site_responsibility_pages["responsibility<br/>footprint calculator"]:::pages
  company-site_responsibility_pages --- company-site_responsibility_widgets["climate progress"]:::widgets
  company-site --- company-site_product-tour["<b>product-tour</b>"]
  company-site_product-tour --- company-site_product-tour_pages["product tour<br/>features<br/>feature"]:::pages
  company-site_product-tour_pages --- company-site_product-tour_widgets["feature finder"]:::widgets
  company-site --- company-site_pricing["<b>pricing</b>"]
  company-site_pricing --- company-site_pricing_pages["pricing"]:::pages
  company-site_pricing_pages --- company-site_pricing_widgets["plans"]:::widgets
  company-site --- company-site_customers-stories["<b>customers-stories</b>"]
  company-site_customers-stories --- company-site_customers-stories_pages["customer stories<br/>customer story"]:::pages
  company-site_customers-stories_pages --- company-site_customers-stories_widgets["story of the week"]:::widgets
  company-site --- company-site_partners["<b>partners</b>"]
  company-site_partners --- company-site_partners_pages["find a partner<br/>partner profile"]:::pages
  company-site --- company-site_trust["<b>trust</b>"]
  company-site_trust --- company-site_trust_pages["trust center<br/>security questions"]:::pages
  company-site_trust_pages --- company-site_trust_widgets["service status now"]:::widgets
  company-site --- company-site_locations["<b>locations</b>"]
  company-site_locations --- company-site_locations_pages["offices<br/>office"]:::pages
  company-site --- company-site_contact["<b>contact</b>"]
  company-site_contact --- company-site_contact_pages["contact<br/>talk to sales<br/>book a demo"]:::pages
  company-site_contact_pages --- company-site_contact_widgets["ways to reach us<br/>talk to sales<br/>book a demo"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Developers

Build on top of the platform.

```mermaid
flowchart LR
  developers(["<b>developers</b>"])
  developers --- developers_home["<b>home</b>"]
  developers_home --- developers_home_pages["developer home"]:::pages
  developers_home_pages --- developers_home_widgets["requests today"]:::widgets
  developers --- developers_docs["<b>docs</b>"]
  developers_docs --- developers_docs_pages["developer guides<br/>developer guide<br/>changelog"]:::pages
  developers --- developers_api-explorer["<b>api-explorer</b>"]
  developers_api-explorer --- developers_api-explorer_pages["api explorer<br/>endpoint"]:::pages
  developers_api-explorer_pages --- developers_api-explorer_widgets["try a request"]:::widgets
  developers --- developers_api-keys["<b>api-keys</b>"]
  developers_api-keys --- developers_api-keys_pages["api keys<br/>create an api key"]:::pages
  developers --- developers_webhooks["<b>webhooks</b>"]
  developers_webhooks --- developers_webhooks_pages["webhooks<br/>webhook<br/>add a webhook"]:::pages
  developers_webhooks_pages --- developers_webhooks_widgets["failed webhooks"]:::widgets
  developers --- developers_request-log["<b>request-log</b>"]
  developers_request-log --- developers_request-log_pages["request log<br/>request details"]:::pages
  developers_request-log_pages --- developers_request-log_widgets["error rate"]:::widgets
  developers --- developers_my-apps["<b>my-apps</b>"]
  developers_my-apps --- developers_my-apps_pages["my apps<br/>app details<br/>submit an app"]:::pages
  developers --- developers_app-store["<b>app-store</b>"]
  developers_app-store --- developers_app-store_pages["app store<br/>app page<br/>install an app"]:::pages
  developers_app-store_pages --- developers_app-store_widgets["featured apps"]:::widgets
  developers --- developers_installed-apps["<b>installed-apps</b>"]
  developers_installed-apps --- developers_installed-apps_pages["installed apps<br/>app settings"]:::pages
  developers_installed-apps_pages --- developers_installed-apps_widgets["app updates"]:::widgets
  developers --- developers_app-review["<b>app-review</b>"]
  developers_app-review --- developers_app-review_pages["apps to review<br/>app review"]:::pages
  developers --- developers_sandbox["<b>sandbox</b>"]
  developers_sandbox --- developers_sandbox_pages["sandbox<br/>test data"]:::pages
  developers --- developers_widgets-for-websites["<b>widgets-for-websites</b>"]
  developers_widgets-for-websites --- developers_widgets-for-websites_pages["website widgets<br/>website widget builder"]:::pages
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Automation

Let routine work happen by itself.

```mermaid
flowchart LR
  automation(["<b>automation</b>"])
  automation --- automation_home["<b>home</b>"]
  automation_home --- automation_home_pages["automation home"]:::pages
  automation_home_pages --- automation_home_widgets["time saved"]:::widgets
  automation --- automation_workflows["<b>workflows</b>"]
  automation_workflows --- automation_workflows_pages["workflows<br/>workflow editor<br/>workflow versions"]:::pages
  automation --- automation_templates["<b>templates</b>"]
  automation_templates --- automation_templates_pages["workflow templates<br/>workflow template"]:::pages
  automation --- automation_runs["<b>runs</b>"]
  automation_runs --- automation_runs_pages["runs<br/>run"]:::pages
  automation_runs_pages --- automation_runs_widgets["failed runs"]:::widgets
  automation --- automation_approvals["<b>approvals</b>"]
  automation_approvals --- automation_approvals_pages["approval chains<br/>approval chain editor<br/>my approvals"]:::pages
  automation_approvals_pages --- automation_approvals_widgets["my approvals"]:::widgets
  automation --- automation_schedules["<b>schedules</b>"]
  automation_schedules --- automation_schedules_pages["schedules<br/>schedule editor"]:::pages
  automation_schedules_pages --- automation_schedules_widgets["next runs"]:::widgets
  automation --- automation_decision-tables["<b>decision-tables</b>"]
  automation_decision-tables --- automation_decision-tables_pages["decision tables<br/>decision table editor"]:::pages
  automation --- automation_connectors["<b>connectors</b>"]
  automation_connectors --- automation_connectors_pages["connectors<br/>connector<br/>connect an account"]:::pages
  automation_connectors_pages --- automation_connectors_widgets["connector health"]:::widgets
  automation --- automation_data-flows["<b>data-flows</b>"]
  automation_data-flows --- automation_data-flows_pages["data flows<br/>data flow editor"]:::pages
  automation --- automation_robots["<b>robots</b>"]
  automation_robots --- automation_robots_pages["assistants at work<br/>assistant setup<br/>try the assistant"]:::pages
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Learning

Teach sellers, staff and customers.

```mermaid
flowchart LR
  learning(["<b>learning</b>"])
  learning --- learning_home["<b>home</b>"]
  learning_home --- learning_home_pages["learning home"]:::pages
  learning_home_pages --- learning_home_widgets["continue learning"]:::widgets
  learning --- learning_catalog["<b>catalog</b>"]
  learning_catalog --- learning_catalog_pages["all courses<br/>course page"]:::pages
  learning_catalog_pages --- learning_catalog_widgets["course tip"]:::widgets
  learning --- learning_lessons["<b>lessons</b>"]
  learning_lessons --- learning_lessons_pages["lesson"]:::pages
  learning --- learning_exercises["<b>exercises</b>"]
  learning_exercises --- learning_exercises_pages["exercise<br/>exercise result"]:::pages
  learning_exercises_pages --- learning_exercises_widgets["question of the day"]:::widgets
  learning --- learning_exams["<b>exams</b>"]
  learning_exams --- learning_exams_pages["exam<br/>exam result"]:::pages
  learning --- learning_certificates["<b>certificates</b>"]
  learning_certificates --- learning_certificates_pages["my certificates<br/>certificate check"]:::pages
  learning --- learning_paths["<b>paths</b>"]
  learning_paths --- learning_paths_pages["learning paths<br/>learning path"]:::pages
  learning_paths_pages --- learning_paths_widgets["path progress"]:::widgets
  learning --- learning_webinars["<b>webinars</b>"]
  learning_webinars --- learning_webinars_pages["webinars<br/>webinar<br/>webinar room"]:::pages
  learning_webinars_pages --- learning_webinars_widgets["next webinar"]:::widgets
  learning --- learning_course-editor["<b>course-editor</b>"]
  learning_course-editor --- learning_course-editor_pages["course editor<br/>lesson editor<br/>question editor"]:::pages
  learning --- learning_groups["<b>groups</b>"]
  learning_groups --- learning_groups_pages["learning groups<br/>learning group<br/>assign a course"]:::pages
  learning_groups_pages --- learning_groups_widgets["overdue courses"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Documents

Write, sign and keep contracts and papers.

```mermaid
flowchart LR
  documents(["<b>documents</b>"])
  documents --- documents_home["<b>home</b>"]
  documents_home --- documents_home_pages["documents home"]:::pages
  documents_home_pages --- documents_home_widgets["papers to sign"]:::widgets
  documents --- documents_library["<b>library</b>"]
  documents_library --- documents_library_pages["documents<br/>document viewer<br/>compare documents"]:::pages
  documents --- documents_contracts["<b>contracts</b>"]
  documents_contracts --- documents_contracts_pages["contracts<br/>contract<br/>contract editor"]:::pages
  documents_contracts_pages --- documents_contracts_widgets["contracts that end soon"]:::widgets
  documents --- documents_clauses["<b>clauses</b>"]
  documents_clauses --- documents_clauses_pages["clauses<br/>clause editor"]:::pages
  documents --- documents_templates["<b>templates</b>"]
  documents_templates --- documents_templates_pages["document templates<br/>template editor<br/>fill in a template"]:::pages
  documents --- documents_signing["<b>signing</b>"]
  documents_signing --- documents_signing_pages["sign<br/>signing order<br/>signing status"]:::pages
  documents_signing_pages --- documents_signing_widgets["waiting for signature"]:::widgets
  documents --- documents_negotiation["<b>negotiation</b>"]
  documents_negotiation --- documents_negotiation_pages["negotiation<br/>suggest a change"]:::pages
  documents --- documents_data-rooms["<b>data-rooms</b>"]
  documents_data-rooms --- documents_data-rooms_pages["data rooms<br/>data room<br/>set up a data room"]:::pages
  documents --- documents_scanning["<b>scanning</b>"]
  documents_scanning --- documents_scanning_pages["scan papers<br/>sort papers"]:::pages
  documents --- documents_labels["<b>labels</b>"]
  documents_labels --- documents_labels_pages["label layouts<br/>label designer"]:::pages
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Live

Sell and entertain in live shows.

```mermaid
flowchart LR
  live(["<b>live</b>"])
  live --- live_home["<b>home</b>"]
  live_home --- live_home_pages["live now"]:::pages
  live_home_pages --- live_home_widgets["live now"]:::widgets
  live --- live_shows["<b>shows</b>"]
  live_shows --- live_shows_pages["shows<br/>show"]:::pages
  live_shows_pages --- live_shows_widgets["next show"]:::widgets
  live --- live_room["<b>room</b>"]
  live_room --- live_room_pages["watch a show"]:::pages
  live --- live_replays["<b>replays</b>"]
  live_replays --- live_replays_pages["replays<br/>replay"]:::pages
  live_replays_pages --- live_replays_widgets["best moments"]:::widgets
  live --- live_planning["<b>planning</b>"]
  live_planning --- live_planning_pages["my shows<br/>plan a show<br/>show script"]:::pages
  live --- live_control-room["<b>control-room</b>"]
  live_control-room --- live_control-room_pages["control room<br/>camera check"]:::pages
  live --- live_audience["<b>audience</b>"]
  live_audience --- live_audience_pages["audience questions<br/>audience vote"]:::pages
  live_audience_pages --- live_audience_widgets["live vote"]:::widgets
  live --- live_moderation["<b>moderation</b>"]
  live_moderation --- live_moderation_pages["show moderation"]:::pages
  live --- live_results["<b>results</b>"]
  live_results --- live_results_pages["show results"]:::pages
  live_results_pages --- live_results_widgets["show sales"]:::widgets
  live --- live_hosts["<b>hosts</b>"]
  live_hosts --- live_hosts_pages["hosts<br/>host<br/>become a host"]:::pages
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Venues

Plan events, sell places and let people in.

```mermaid
flowchart LR
  venues(["<b>venues</b>"])
  venues --- venues_home["<b>home</b>"]
  venues_home --- venues_home_pages["events today"]:::pages
  venues_home_pages --- venues_home_widgets["tickets sold"]:::widgets
  venues --- venues_events["<b>events</b>"]
  venues_events --- venues_events_pages["events<br/>event page<br/>plan an event"]:::pages
  venues --- venues_halls["<b>halls</b>"]
  venues_halls --- venues_halls_pages["halls<br/>hall<br/>seating plan editor"]:::pages
  venues --- venues_price-plans["<b>price-plans</b>"]
  venues_price-plans --- venues_price-plans_pages["price plans<br/>price plan editor"]:::pages
  venues_price-plans_pages --- venues_price-plans_widgets["places left"]:::widgets
  venues --- venues_holds["<b>holds</b>"]
  venues_holds --- venues_holds_pages["held places<br/>hold places"]:::pages
  venues --- venues_guest-lists["<b>guest-lists</b>"]
  venues_guest-lists --- venues_guest-lists_pages["guest list<br/>invite guests"]:::pages
  venues --- venues_box-office["<b>box-office</b>"]
  venues_box-office --- venues_box-office_pages["box office<br/>sell at the door"]:::pages
  venues --- venues_entry["<b>entry</b>"]
  venues_entry --- venues_entry_pages["ticket check<br/>entry gates"]:::pages
  venues_entry_pages --- venues_entry_widgets["people inside"]:::widgets
  venues --- venues_programs["<b>programs</b>"]
  venues_programs --- venues_programs_pages["program<br/>program editor"]:::pages
  venues_programs_pages --- venues_programs_widgets["program today"]:::widgets
  venues --- venues_speakers["<b>speakers</b>"]
  venues_speakers --- venues_speakers_pages["speakers<br/>speaker<br/>call for talks"]:::pages
  venues --- venues_crew["<b>crew</b>"]
  venues_crew --- venues_crew_pages["crew plan<br/>crew briefing"]:::pages
  venues --- venues_exhibitors["<b>exhibitors</b>"]
  venues_exhibitors --- venues_exhibitors_pages["exhibitors<br/>exhibitor<br/>stand planner"]:::pages
  venues --- venues_seasons["<b>seasons</b>"]
  venues_seasons --- venues_seasons_pages["season tickets<br/>season ticket<br/>set up a season ticket"]:::pages
  venues --- venues_resale["<b>resale</b>"]
  venues_resale --- venues_resale_pages["tickets for resale<br/>offer my ticket"]:::pages
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Studio

Configure the markets. A client uses this to make a new market, change its layouts and theme, and define what it sells. It is lazy-loaded, so buyers never download it.

```mermaid
flowchart LR
  studio(["<b>studio</b>"])
  studio --- studio_markets["<b>markets</b>"]
  studio_markets --- studio_markets_pages["markets<br/>market settings<br/>create a market"]:::pages
  studio_markets_pages --- studio_markets_widgets["market switcher"]:::widgets
  studio --- studio_themes["<b>themes</b>"]
  studio_themes --- studio_themes_pages["theme editor<br/>theme gallery<br/>style guide"]:::pages
  studio_themes_pages --- studio_themes_widgets["theme preview"]:::widgets
  studio --- studio_layouts["<b>layouts</b>"]
  studio_layouts --- studio_layouts_pages["pages<br/>layout editor<br/>choose a frame<br/>choose a page template"]:::pages
  studio_layouts_pages --- studio_layouts_widgets["layout preview<br/>screen size preview"]:::widgets
  studio --- studio_widget-library["<b>widget-library</b>"]
  studio_widget-library --- studio_widget-library_pages["widgets<br/>widget options"]:::pages
  studio_widget-library_pages --- studio_widget-library_widgets["widget picker"]:::widgets
  studio --- studio_catalog["<b>catalog</b>"]
  studio_catalog --- studio_catalog_pages["listing types<br/>listing type<br/>listing page<br/>attributes<br/>categories<br/>things<br/>thing"]:::pages
  studio_catalog_pages --- studio_catalog_widgets["kind preview<br/>listing page preview<br/>thing preview<br/>catalog gaps"]:::widgets
  studio --- studio_navigation["<b>navigation</b>"]
  studio_navigation --- studio_navigation_pages["menus<br/>menu editor"]:::pages
  studio --- studio_texts["<b>texts</b>"]
  studio_texts --- studio_texts_pages["texts<br/>translations"]:::pages
  studio_texts_pages --- studio_texts_widgets["missing translations"]:::widgets
  studio --- studio_broadcasts["<b>broadcasts</b>"]
  studio_broadcasts --- studio_broadcasts_pages["broadcasts<br/>create a broadcast"]:::pages
  studio_broadcasts_pages --- studio_broadcasts_widgets["broadcast status"]:::widgets
  studio --- studio_notification-rules["<b>notification-rules</b>"]
  studio_notification-rules --- studio_notification-rules_pages["notification rules<br/>rule editor"]:::pages
  studio --- studio_audience-rules["<b>audience-rules</b>"]
  studio_audience-rules --- studio_audience-rules_pages["audience rules<br/>audience rule"]:::pages
  studio --- studio_experiments["<b>experiments</b>"]
  studio_experiments --- studio_experiments_pages["experiments<br/>experiment<br/>feature flags"]:::pages
  studio_experiments_pages --- studio_experiments_widgets["experiment result"]:::widgets
  studio --- studio_selling-rules["<b>selling-rules</b>"]
  studio_selling-rules --- studio_selling-rules_pages["ways to sell<br/>fees and limits<br/>sale steps<br/>checkout steps"]:::pages
  studio_selling-rules_pages --- studio_selling-rules_widgets["kinds and ways<br/>fee calculator<br/>checkout preview"]:::widgets
  studio --- studio_search-tuning["<b>search-tuning</b>"]
  studio_search-tuning --- studio_search-tuning_pages["ranking<br/>synonyms"]:::pages
  studio_search-tuning_pages --- studio_search-tuning_widgets["ranking preview"]:::widgets
  studio --- studio_publishing["<b>publishing</b>"]
  studio_publishing --- studio_publishing_pages["changes<br/>publish<br/>versions"]:::pages
  studio_publishing_pages --- studio_publishing_widgets["unpublished changes"]:::widgets
  studio --- studio_sources["<b>sources</b>"]
  studio_sources --- studio_sources_pages["connected sources<br/>connect a source<br/>source choice<br/>field matching"]:::pages
  studio_sources_pages --- studio_sources_widgets["source health"]:::widgets
  studio --- studio_imports["<b>imports</b>"]
  studio_imports --- studio_imports_pages["import runs<br/>import run"]:::pages
  studio_imports_pages --- studio_imports_widgets["import status"]:::widgets
  studio --- studio_modules["<b>modules</b>"]
  studio_modules --- studio_modules_pages["modules<br/>module settings"]:::pages
  studio_modules_pages --- studio_modules_widgets["module status"]:::widgets
  studio --- studio_legal["<b>legal</b>"]
  studio_legal --- studio_legal_pages["terms by country<br/>required notices"]:::pages
  studio --- studio_web-addresses["<b>web-addresses</b>"]
  studio_web-addresses --- studio_web-addresses_pages["web addresses"]:::pages
  studio --- studio_presets["<b>presets</b>"]
  studio_presets --- studio_presets_pages["presets<br/>preset editor"]:::pages
  studio_presets_pages --- studio_presets_widgets["preset preview"]:::widgets
  studio --- studio_interactions["<b>interactions</b>"]
  studio_interactions --- studio_interactions_pages["interaction settings"]:::pages
  studio_interactions_pages --- studio_interactions_widgets["interaction preview"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Analytics

Understand how the whole market is doing. For whoever runs a market, about all of it. `widget-performance` shows which widgets and layouts work, which feeds back into the studio.

```mermaid
flowchart LR
  analytics(["<b>analytics</b>"])
  analytics --- analytics_health["<b>health</b>"]
  analytics_health --- analytics_health_pages["market health"]:::pages
  analytics_health_pages --- analytics_health_widgets["metric tile<br/>live activity"]:::widgets
  analytics --- analytics_sales["<b>sales</b>"]
  analytics_sales --- analytics_sales_pages["market sales"]:::pages
  analytics_sales_pages --- analytics_sales_widgets["market sales chart"]:::widgets
  analytics --- analytics_acquisition["<b>acquisition</b>"]
  analytics_acquisition --- analytics_acquisition_pages["acquisition<br/>acquisition channel"]:::pages
  analytics_acquisition_pages --- analytics_acquisition_widgets["channel chart"]:::widgets
  analytics --- analytics_funnels["<b>funnels</b>"]
  analytics_funnels --- analytics_funnels_pages["funnels<br/>funnel"]:::pages
  analytics_funnels_pages --- analytics_funnels_widgets["funnel chart"]:::widgets
  analytics --- analytics_search-quality["<b>search-quality</b>"]
  analytics_search-quality --- analytics_search-quality_pages["search quality<br/>searches without results"]:::pages
  analytics_search-quality_pages --- analytics_search-quality_widgets["zero-result rate"]:::widgets
  analytics --- analytics_supply["<b>supply</b>"]
  analytics_supply --- analytics_supply_pages["supply and demand"]:::pages
  analytics_supply_pages --- analytics_supply_widgets["supply gauge"]:::widgets
  analytics --- analytics_cohorts["<b>cohorts</b>"]
  analytics_cohorts --- analytics_cohorts_pages["cohorts"]:::pages
  analytics_cohorts_pages --- analytics_cohorts_widgets["retention grid"]:::widgets
  analytics --- analytics_seller-performance["<b>seller-performance</b>"]
  analytics_seller-performance --- analytics_seller-performance_pages["seller performance"]:::pages
  analytics_seller-performance_pages --- analytics_seller-performance_widgets["top sellers"]:::widgets
  analytics --- analytics_widget-performance["<b>widget-performance</b>"]
  analytics_widget-performance --- analytics_widget-performance_pages["widget performance"]:::pages
  analytics_widget-performance_pages --- analytics_widget-performance_widgets["widget score"]:::widgets
  analytics --- analytics_service-quality["<b>service-quality</b>"]
  analytics_service-quality --- analytics_service-quality_pages["quality of service"]:::pages
  analytics_service-quality_pages --- analytics_service-quality_widgets["complaint rate"]:::widgets
  analytics --- analytics_dashboards["<b>dashboards</b>"]
  analytics_dashboards --- analytics_dashboards_pages["dashboards<br/>dashboard<br/>dashboard editor"]:::pages
  analytics_dashboards_pages --- analytics_dashboards_widgets["dashboard card"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Operations

Keep the markets safe and running.

```mermaid
flowchart LR
  operations(["<b>operations</b>"])
  operations --- operations_personalisation["<b>personalisation</b>"]
  operations_personalisation --- operations_personalisation_pages["groups<br/>group<br/>person settings"]:::pages
  operations --- operations_moderation["<b>moderation</b>"]
  operations_moderation --- operations_moderation_pages["review queue<br/>house rules"]:::pages
  operations_moderation_pages --- operations_moderation_widgets["queue size"]:::widgets
  operations --- operations_reported["<b>reported</b>"]
  operations_reported --- operations_reported_pages["reports<br/>report"]:::pages
  operations --- operations_disputes["<b>disputes</b>"]
  operations_disputes --- operations_disputes_pages["disputes<br/>dispute<br/>dispute rules"]:::pages
  operations_disputes_pages --- operations_disputes_widgets["open disputes"]:::widgets
  operations --- operations_fraud["<b>fraud</b>"]
  operations_fraud --- operations_fraud_pages["fraud alerts<br/>fraud case<br/>fraud rules"]:::pages
  operations_fraud_pages --- operations_fraud_widgets["risk score"]:::widgets
  operations --- operations_support-desk["<b>support-desk</b>"]
  operations_support-desk --- operations_support-desk_pages["case queue<br/>case<br/>reply templates"]:::pages
  operations_support-desk_pages --- operations_support-desk_widgets["open cases"]:::widgets
  operations --- operations_people["<b>people</b>"]
  operations_people --- operations_people_pages["people<br/>person"]:::pages
  operations_people_pages --- operations_people_widgets["person summary"]:::widgets
  operations --- operations_roles["<b>roles</b>"]
  operations_roles --- operations_roles_pages["roles<br/>role"]:::pages
  operations --- operations_support-access["<b>support-access</b>"]
  operations_support-access --- operations_support-access_pages["request access to an account<br/>access log"]:::pages
  operations_support-access_pages --- operations_support-access_widgets["support access banner"]:::widgets
  operations --- operations_seller-admin["<b>seller-admin</b>"]
  operations_seller-admin --- operations_seller-admin_pages["sellers<br/>seller review"]:::pages
  operations --- operations_order-admin["<b>order-admin</b>"]
  operations_order-admin --- operations_order-admin_pages["order lookup<br/>order record"]:::pages
  operations --- operations_payment-admin["<b>payment-admin</b>"]
  operations_payment-admin --- operations_payment-admin_pages["payment lookup"]:::pages
  operations --- operations_verification-queue["<b>verification-queue</b>"]
  operations_verification-queue --- operations_verification-queue_pages["identity queue<br/>identity review"]:::pages
  operations --- operations_audit["<b>audit</b>"]
  operations_audit --- operations_audit_pages["audit log"]:::pages
  operations --- operations_system["<b>system</b>"]
  operations_system --- operations_system_pages["service status<br/>background jobs"]:::pages
  operations_system_pages --- operations_system_widgets["health light"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Platform

Run the white label itself: clients, packages and releases. For the company that runs the white label, above its clients. Everything else in the app belongs to one client.

```mermaid
flowchart LR
  platform(["<b>platform</b>"])
  platform --- platform_clients["<b>clients</b>"]
  platform_clients --- platform_clients_pages["clients<br/>client<br/>set up a client"]:::pages
  platform_clients_pages --- platform_clients_widgets["client status"]:::widgets
  platform --- platform_packages["<b>packages</b>"]
  platform_packages --- platform_packages_pages["packages<br/>package"]:::pages
  platform_packages_pages --- platform_packages_widgets["package usage"]:::widgets
  platform --- platform_source-catalog["<b>source-catalog</b>"]
  platform_source-catalog --- platform_source-catalog_pages["available sources"]:::pages
  platform_source-catalog_pages --- platform_source-catalog_widgets["source popularity"]:::widgets
  platform --- platform_releases["<b>releases</b>"]
  platform_releases --- platform_releases_pages["releases"]:::pages
  platform_releases_pages --- platform_releases_widgets["release notice"]:::widgets
  platform --- platform_billing["<b>billing</b>"]
  platform_billing --- platform_billing_pages["client bills<br/>client bill"]:::pages
  platform_billing_pages --- platform_billing_widgets["open bills"]:::widgets
  platform --- platform_incidents["<b>incidents</b>"]
  platform_incidents --- platform_incidents_pages["incidents"]:::pages
  platform_incidents_pages --- platform_incidents_widgets["incident notice"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Procurement

Buy for a company under its rules.

```mermaid
flowchart LR
  procurement(["<b>procurement</b>"])
  procurement --- procurement_home["<b>home</b>"]
  procurement_home --- procurement_home_pages["my buying<br/>buying task<br/>start a purchase<br/>buying today<br/>hand over my tasks"]:::pages
  procurement_home_pages --- procurement_home_widgets["waiting for me<br/>my open purchases<br/>buying shortcuts"]:::widgets
  procurement --- procurement_guided-buying["<b>guided-buying</b>"]
  procurement_guided-buying --- procurement_guided-buying_pages["buying guides<br/>buying guide<br/>ask for something new<br/>where to buy it<br/>suggest a guide"]:::pages
  procurement_guided-buying_pages --- procurement_guided-buying_widgets["preferred choice<br/>off-contract warning<br/>guide finder"]:::widgets
  procurement --- procurement_punchout["<b>punchout</b>"]
  procurement_punchout --- procurement_punchout_pages["punchout sessions<br/>punchout session<br/>connect a buying system<br/>punchout health<br/>map buyer fields"]:::pages
  procurement_punchout_pages --- procurement_punchout_widgets["failed transfers<br/>connected buyers<br/>last session"]:::widgets
  procurement --- procurement_hosted-catalogs["<b>hosted-catalogs</b>"]
  procurement_hosted-catalogs --- procurement_hosted-catalogs_pages["hosted catalogs<br/>hosted catalog<br/>upload a catalog<br/>catalog coverage<br/>map catalog columns"]:::pages
  procurement_hosted-catalogs_pages --- procurement_hosted-catalogs_widgets["catalogs to renew<br/>price changes<br/>upload state"]:::widgets
  procurement --- procurement_purchase-lists["<b>purchase-lists</b>"]
  procurement_purchase-lists --- procurement_purchase-lists_pages["shared purchase lists<br/>purchase list<br/>build a purchase list<br/>list usage<br/>share a purchase list"]:::pages
  procurement_purchase-lists_pages --- procurement_purchase-lists_widgets["my usual items<br/>list total<br/>unavailable entries"]:::widgets
  procurement --- procurement_blanket-orders["<b>blanket-orders</b>"]
  procurement_blanket-orders --- procurement_blanket-orders_pages["blanket orders<br/>blanket order<br/>set up a blanket order<br/>blanket consumption<br/>call off a quantity"]:::pages
  procurement_blanket-orders_pages --- procurement_blanket-orders_widgets["quantity left<br/>next call-off<br/>expiring blankets"]:::widgets
  procurement --- procurement_goods-receipt["<b>goods-receipt</b>"]
  procurement_goods-receipt --- procurement_goods-receipt_pages["expected receipts<br/>goods receipt<br/>record a receipt<br/>receiving accuracy<br/>report a short delivery"]:::pages
  procurement_goods-receipt_pages --- procurement_goods-receipt_widgets["arriving today<br/>unconfirmed receipts<br/>damaged goods"]:::widgets
  procurement --- procurement_invoice-matching["<b>invoice-matching</b>"]
  procurement_invoice-matching --- procurement_invoice-matching_pages["invoices to match<br/>match result<br/>resolve a mismatch<br/>matching rate<br/>set tolerances"]:::pages
  procurement_invoice-matching_pages --- procurement_invoice-matching_widgets["mismatch count<br/>discount deadlines<br/>blocked value"]:::widgets
  procurement --- procurement_purchase-cards["<b>purchase-cards</b>"]
  procurement_purchase-cards --- procurement_purchase-cards_pages["purchase cards<br/>purchase card<br/>request a card<br/>card spending<br/>change a card limit"]:::pages
  procurement_purchase-cards_pages --- procurement_purchase-cards_widgets["card balance<br/>missing receipts<br/>declined payments"]:::widgets
  procurement --- procurement_delivery-points["<b>delivery-points</b>"]
  procurement_delivery-points --- procurement_delivery-points_pages["delivery points<br/>delivery point<br/>add a delivery point<br/>delivery point usage<br/>book a delivery slot"]:::pages
  procurement_delivery-points_pages --- procurement_delivery-points_widgets["my delivery point<br/>gate instructions<br/>next arrivals"]:::widgets
  procurement --- procurement_buyer-intake["<b>buyer-intake</b>"]
  procurement_buyer-intake --- procurement_buyer-intake_pages["intake requests<br/>intake request<br/>new intake request<br/>intake turnaround<br/>route an intake request"]:::pages
  procurement_buyer-intake_pages --- procurement_buyer-intake_widgets["request status<br/>stuck requests<br/>request types"]:::widgets
  procurement --- procurement_savings["<b>savings</b>"]
  procurement_savings --- procurement_savings_pages["savings projects<br/>savings project<br/>log a saving<br/>savings pipeline<br/>validate a saving"]:::pages
  procurement_savings_pages --- procurement_savings_widgets["savings this year<br/>target gap<br/>top categories"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Sourcing

Find suppliers and make them compete.

```mermaid
flowchart LR
  sourcing(["<b>sourcing</b>"])
  sourcing --- sourcing_home["<b>home</b>"]
  sourcing_home --- sourcing_home_pages["sourcing events<br/>sourcing event<br/>start a sourcing event<br/>sourcing overview<br/>clone a sourcing event"]:::pages
  sourcing_home_pages --- sourcing_home_widgets["events closing soon<br/>unanswered suppliers<br/>my events"]:::widgets
  sourcing --- sourcing_requests-for-information["<b>requests-for-information</b>"]
  sourcing_requests-for-information --- sourcing_requests-for-information_pages["information requests<br/>information request<br/>write an information request<br/>response rate<br/>score the answers"]:::pages
  sourcing_requests-for-information_pages --- sourcing_requests-for-information_widgets["answers pending<br/>top respondents<br/>closing date"]:::widgets
  sourcing --- sourcing_requests-for-proposal["<b>requests-for-proposal</b>"]
  sourcing_requests-for-proposal --- sourcing_requests-for-proposal_pages["proposal requests<br/>proposal request<br/>write a proposal request<br/>proposal comparison<br/>evaluate a proposal"]:::pages
  sourcing_requests-for-proposal_pages --- sourcing_requests-for-proposal_widgets["weighted ranking<br/>evaluator progress<br/>clarification queue"]:::widgets
  sourcing --- sourcing_reverse-auctions["<b>reverse-auctions</b>"]
  sourcing_reverse-auctions --- sourcing_reverse-auctions_pages["reverse auctions<br/>reverse auction<br/>set up a reverse auction<br/>auction savings<br/>invite bidders to compete"]:::pages
  sourcing_reverse-auctions_pages --- sourcing_reverse-auctions_widgets["live lowest bid<br/>auction clock<br/>participants online"]:::widgets
  sourcing --- sourcing_supplier-discovery["<b>supplier-discovery</b>"]
  sourcing_supplier-discovery --- sourcing_supplier-discovery_pages["supplier search results<br/>supplier candidate<br/>describe what you need<br/>market coverage<br/>invite a candidate"]:::pages
  sourcing_supplier-discovery_pages --- sourcing_supplier-discovery_widgets["new candidates<br/>shortlist size<br/>regional spread"]:::widgets
  sourcing --- sourcing_qualification["<b>qualification</b>"]
  sourcing_qualification --- sourcing_qualification_pages["qualification queue<br/>qualification file<br/>send a qualification questionnaire<br/>qualification status<br/>approve a supplier for spend"]:::pages
  sourcing_qualification_pages --- sourcing_qualification_widgets["expiring certificates<br/>files to review<br/>approved share"]:::widgets
  sourcing --- sourcing_scorecards["<b>scorecards</b>"]
  sourcing_scorecards --- sourcing_scorecards_pages["supplier scorecards<br/>supplier scorecard<br/>rate a supplier<br/>scorecard trends<br/>plan an improvement"]:::pages
  sourcing_scorecards_pages --- sourcing_scorecards_widgets["lowest scores<br/>score movement<br/>reviews due"]:::widgets
  sourcing --- sourcing_awards["<b>awards</b>"]
  sourcing_awards --- sourcing_awards_pages["award decisions<br/>award decision<br/>propose an award<br/>award savings<br/>split an award"]:::pages
  sourcing_awards_pages --- sourcing_awards_widgets["awaiting sign-off<br/>awarded value<br/>unsuccessful bidders"]:::widgets
  sourcing --- sourcing_category-plans["<b>category-plans</b>"]
  sourcing_category-plans --- sourcing_category-plans_pages["category plans<br/>category plan<br/>draft a category plan<br/>spend by category<br/>review a category plan"]:::pages
  sourcing_category-plans_pages --- sourcing_category-plans_widgets["plans due<br/>category spend<br/>supplier concentration"]:::widgets
  sourcing --- sourcing_supplier-portal["<b>supplier-portal</b>"]
  sourcing_supplier-portal --- sourcing_supplier-portal_pages["orders from buyers<br/>buyer order<br/>confirm a buyer order<br/>supplier overview<br/>announce a shipment"]:::pages
  sourcing_supplier-portal_pages --- sourcing_supplier-portal_widgets["unconfirmed orders<br/>payment status<br/>document requests"]:::widgets
  sourcing --- sourcing_supplier-changes["<b>supplier-changes</b>"]
  sourcing_supplier-changes --- sourcing_supplier-changes_pages["change requests<br/>change request<br/>request a data change<br/>change volume<br/>verify a bank change"]:::pages
  sourcing_supplier-changes_pages --- sourcing_supplier-changes_widgets["risky changes<br/>pending verification<br/>turnaround time"]:::widgets
  sourcing --- sourcing_spend-analysis["<b>spend-analysis</b>"]
  sourcing_spend-analysis --- sourcing_spend-analysis_pages["spend records<br/>spend breakdown<br/>upload spend data<br/>spend cube<br/>classify spend"]:::pages
  sourcing_spend-analysis_pages --- sourcing_spend-analysis_widgets["maverick spend<br/>top suppliers<br/>classified share"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Organization

Run a buying company and its people.

```mermaid
flowchart LR
  organization(["<b>organization</b>"])
  organization --- organization_home["<b>home</b>"]
  organization_home --- organization_home_pages["company accounts<br/>company account<br/>register a subsidiary<br/>organization overview<br/>merge two accounts"]:::pages
  organization_home_pages --- organization_home_widgets["members joining<br/>account health<br/>setup steps"]:::widgets
  organization --- organization_units["<b>units</b>"]
  organization_units --- organization_units_pages["business units<br/>business unit<br/>add a business unit<br/>organization chart<br/>move a unit"]:::pages
  organization_units_pages --- organization_units_widgets["unit switcher<br/>units without approver<br/>unit spending"]:::widgets
  organization --- organization_members["<b>members</b>"]
  organization_members --- organization_members_pages["company members<br/>company member<br/>invite a member<br/>member activity<br/>change member access"]:::pages
  organization_members_pages --- organization_members_widgets["my colleagues<br/>inactive members<br/>invite status"]:::widgets
  organization --- organization_roles["<b>roles</b>"]
  organization_roles --- organization_roles_pages["company roles<br/>company role<br/>create a company role<br/>permission coverage<br/>assign a role in bulk"]:::pages
  organization_roles_pages --- organization_roles_widgets["my permissions<br/>roles without holders<br/>risky combinations"]:::widgets
  organization --- organization_approval-rules["<b>approval-rules</b>"]
  organization_approval-rules --- organization_approval-rules_pages["approval rules<br/>approval rule<br/>write an approval rule<br/>approval paths<br/>test an approval rule"]:::pages
  organization_approval-rules_pages --- organization_approval-rules_widgets["who approves this<br/>rule conflicts<br/>slow approvals"]:::widgets
  organization --- organization_spending-limits["<b>spending-limits</b>"]
  organization_spending-limits --- organization_spending-limits_pages["spending limits<br/>spending limit<br/>set a spending limit<br/>limit usage<br/>request a higher limit"]:::pages
  organization_spending-limits_pages --- organization_spending-limits_widgets["my remaining limit<br/>near the limit<br/>raise requests"]:::widgets
  organization --- organization_delegations["<b>delegations</b>"]
  organization_delegations --- organization_delegations_pages["delegations<br/>delegation<br/>hand over approvals<br/>delegation calendar<br/>end a delegation"]:::pages
  organization_delegations_pages --- organization_delegations_widgets["who covers for whom<br/>starting soon<br/>my delegation"]:::widgets
  organization --- organization_payment-terms["<b>payment-terms</b>"]
  organization_payment-terms --- organization_payment-terms_pages["payment terms<br/>payment term<br/>request payment terms<br/>credit overview<br/>submit credit documents"]:::pages
  organization_payment-terms_pages --- organization_payment-terms_widgets["credit left<br/>overdue total<br/>next due date"]:::widgets
  organization --- organization_tax-exemptions["<b>tax-exemptions</b>"]
  organization_tax-exemptions --- organization_tax-exemptions_pages["exemption certificates<br/>exemption certificate<br/>upload a certificate<br/>exemption coverage<br/>renew a certificate"]:::pages
  organization_tax-exemptions_pages --- organization_tax-exemptions_widgets["certificates expiring<br/>covered regions<br/>review state"]:::widgets
  organization --- organization_account-contacts["<b>account-contacts</b>"]
  organization_account-contacts --- organization_account-contacts_pages["account contacts<br/>account contact<br/>add a contact<br/>relationship overview<br/>message an account team"]:::pages
  organization_account-contacts_pages --- organization_account-contacts_widgets["my account manager<br/>escalation contact<br/>open conversations"]:::widgets
  organization --- organization_standing-instructions["<b>standing-instructions</b>"]
  organization_standing-instructions --- organization_standing-instructions_pages["standing instructions<br/>standing instruction<br/>add an instruction<br/>instruction coverage<br/>change packing rules"]:::pages
  organization_standing-instructions_pages --- organization_standing-instructions_widgets["active instructions<br/>unread changes<br/>unit exceptions"]:::widgets
  organization --- organization_account-documents["<b>account-documents</b>"]
  organization_account-documents --- organization_account-documents_pages["company documents<br/>company document<br/>file a company document<br/>document completeness<br/>request a document"]:::pages
  organization_account-documents_pages --- organization_account-documents_widgets["missing documents<br/>recently filed<br/>signature requests"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Contract-pricing

Agree who pays what and keep the prices right.

```mermaid
flowchart LR
  contract-pricing(["<b>contract-pricing</b>"])
  contract-pricing --- contract-pricing_home["<b>home</b>"]
  contract-pricing_home --- contract-pricing_home_pages["price lists<br/>price list<br/>create a price list<br/>pricing overview<br/>copy a price list"]:::pages
  contract-pricing_home_pages --- contract-pricing_home_widgets["lists going live<br/>margin warnings<br/>price list reach"]:::widgets
  contract-pricing --- contract-pricing_tiers["<b>tiers</b>"]
  contract-pricing_tiers --- contract-pricing_tiers_pages["volume tiers<br/>tier table<br/>define volume tiers<br/>tier uptake<br/>simulate a tier change"]:::pages
  contract-pricing_tiers_pages --- contract-pricing_tiers_widgets["next tier<br/>tier revenue<br/>unused tiers"]:::widgets
  contract-pricing --- contract-pricing_customer-prices["<b>customer-prices</b>"]
  contract-pricing_customer-prices --- contract-pricing_customer-prices_pages["customer prices<br/>customer price sheet<br/>add a customer price<br/>customer margin<br/>import customer prices"]:::pages
  contract-pricing_customer-prices_pages --- contract-pricing_customer-prices_widgets["prices expiring<br/>below floor<br/>recent overrides"]:::widgets
  contract-pricing --- contract-pricing_catalogs["<b>catalogs</b>"]
  contract-pricing_catalogs --- contract-pricing_catalogs_pages["assigned catalogs<br/>assigned catalog<br/>build an assigned catalog<br/>catalog visibility<br/>assign a catalog to accounts"]:::pages
  contract-pricing_catalogs_pages --- contract-pricing_catalogs_widgets["catalog preview<br/>accounts without catalog<br/>new items"]:::widgets
  contract-pricing --- contract-pricing_discount-agreements["<b>discount-agreements</b>"]
  contract-pricing_discount-agreements --- contract-pricing_discount-agreements_pages["discount agreements<br/>discount agreement<br/>draft a discount agreement<br/>discount leakage<br/>amend a discount"]:::pages
  contract-pricing_discount-agreements_pages --- contract-pricing_discount-agreements_widgets["agreements ending<br/>discount earned<br/>pending amendments"]:::widgets
  contract-pricing --- contract-pricing_rebates["<b>rebates</b>"]
  contract-pricing_rebates --- contract-pricing_rebates_pages["rebate programs<br/>rebate program<br/>set up a rebate<br/>rebate accruals<br/>settle a rebate"]:::pages
  contract-pricing_rebates_pages --- contract-pricing_rebates_widgets["rebate progress<br/>accrued total<br/>due settlements"]:::widgets
  contract-pricing --- contract-pricing_price-floors["<b>price-floors</b>"]
  contract-pricing_price-floors --- contract-pricing_price-floors_pages["price floors<br/>price floor<br/>set a price floor<br/>floor breaches<br/>request a floor exception"]:::pages
  contract-pricing_price-floors_pages --- contract-pricing_price-floors_widgets["blocked quotes<br/>exceptions waiting<br/>floor coverage"]:::widgets
  contract-pricing --- contract-pricing_price-changes["<b>price-changes</b>"]
  contract-pricing_price-changes --- contract-pricing_price-changes_pages["planned price changes<br/>price change<br/>schedule a price change<br/>change impact<br/>approve a price change"]:::pages
  contract-pricing_price-changes_pages --- contract-pricing_price-changes_widgets["changes this week<br/>affected accounts<br/>rollback ready"]:::widgets
  contract-pricing --- contract-pricing_currencies["<b>currencies</b>"]
  contract-pricing_currencies --- contract-pricing_currencies_pages["currency price books<br/>currency price book<br/>add a currency price book<br/>exchange exposure<br/>set rounding rules"]:::pages
  contract-pricing_currencies_pages --- contract-pricing_currencies_widgets["rate movement<br/>unpriced currencies<br/>next refresh"]:::widgets
  contract-pricing --- contract-pricing_cost-inputs["<b>cost-inputs</b>"]
  contract-pricing_cost-inputs --- contract-pricing_cost-inputs_pages["cost records<br/>cost record<br/>update costs<br/>margin by item<br/>upload a cost file"]:::pages
  contract-pricing_cost-inputs_pages --- contract-pricing_cost-inputs_widgets["margin at risk<br/>stale costs<br/>largest increases"]:::widgets
  contract-pricing --- contract-pricing_competitor-watch["<b>competitor-watch</b>"]
  contract-pricing_competitor-watch --- contract-pricing_competitor-watch_pages["tracked competitor prices<br/>competitor offer<br/>track a competitor price<br/>price position<br/>set a matching rule"]:::pages
  contract-pricing_competitor-watch_pages --- contract-pricing_competitor-watch_widgets["cheaper elsewhere<br/>position shift<br/>watch coverage"]:::widgets
  contract-pricing --- contract-pricing_promotion-budgets["<b>promotion-budgets</b>"]
  contract-pricing_promotion-budgets --- contract-pricing_promotion-budgets_pages["promotion budgets<br/>promotion budget<br/>open a promotion budget<br/>budget burn<br/>move promotion money"]:::pages
  contract-pricing_promotion-budgets_pages --- contract-pricing_promotion-budgets_widgets["budget remaining<br/>overspend risk<br/>campaign split"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Quoting

Configure an offer, price it and close it.

```mermaid
flowchart LR
  quoting(["<b>quoting</b>"])
  quoting --- quoting_home["<b>home</b>"]
  quoting_home --- quoting_home_pages["quote pipeline<br/>quote file<br/>start a quote<br/>quoting overview<br/>duplicate a quote"]:::pages
  quoting_home_pages --- quoting_home_widgets["quotes expiring<br/>my quotes<br/>win rate"]:::widgets
  quoting --- quoting_configurator["<b>configurator</b>"]
  quoting_configurator --- quoting_configurator_pages["configurable offers<br/>configurable offer<br/>model a configurable offer<br/>option popularity<br/>add a compatibility rule"]:::pages
  quoting_configurator_pages --- quoting_configurator_widgets["configuration check<br/>popular options<br/>broken rules"]:::widgets
  quoting --- quoting_templates["<b>templates</b>"]
  quoting_templates --- quoting_templates_pages["quote templates<br/>quote template<br/>design a quote template<br/>template usage<br/>add a legal block"]:::pages
  quoting_templates_pages --- quoting_templates_widgets["default template<br/>outdated clauses<br/>top templates"]:::widgets
  quoting --- quoting_negotiations["<b>negotiations</b>"]
  quoting_negotiations --- quoting_negotiations_pages["negotiations<br/>negotiation thread<br/>send a counter offer<br/>negotiation outcomes<br/>set walk-away terms"]:::pages
  quoting_negotiations_pages --- quoting_negotiations_widgets["awaiting our reply<br/>discount asked<br/>deal temperature"]:::widgets
  quoting --- quoting_deal-desk["<b>deal-desk</b>"]
  quoting_deal-desk --- quoting_deal-desk_pages["deal requests<br/>deal request<br/>submit a deal<br/>deal desk load<br/>decide on a deal"]:::pages
  quoting_deal-desk_pages --- quoting_deal-desk_widgets["deals waiting<br/>approval time<br/>largest deals"]:::widgets
  quoting --- quoting_bundles["<b>bundles</b>"]
  quoting_bundles --- quoting_bundles_pages["quote bundles<br/>quote bundle<br/>compose a bundle<br/>bundle margin<br/>retire a bundle"]:::pages
  quoting_bundles_pages --- quoting_bundles_widgets["best bundle<br/>bundle savings<br/>missing stock"]:::widgets
  quoting --- quoting_opportunities["<b>opportunities</b>"]
  quoting_opportunities --- quoting_opportunities_pages["sales opportunities<br/>sales opportunity<br/>log an opportunity<br/>sales forecast<br/>plan next steps"]:::pages
  quoting_opportunities_pages --- quoting_opportunities_widgets["closing this month<br/>stalled opportunities<br/>forecast value"]:::widgets
  quoting --- quoting_territories["<b>territories</b>"]
  quoting_territories --- quoting_territories_pages["sales territories<br/>sales territory<br/>draw a territory<br/>territory balance<br/>reassign accounts"]:::pages
  quoting_territories_pages --- quoting_territories_widgets["my territory<br/>coverage gaps<br/>account count"]:::widgets
  quoting --- quoting_quotas["<b>quotas</b>"]
  quoting_quotas --- quoting_quotas_pages["sales quotas<br/>sales quota<br/>set a quota<br/>quota attainment<br/>adjust a quota"]:::pages
  quoting_quotas_pages --- quoting_quotas_widgets["my attainment<br/>team leaders<br/>days remaining"]:::widgets
  quoting --- quoting_incentives["<b>incentives</b>"]
  quoting_incentives --- quoting_incentives_pages["sales incentives<br/>incentive plan<br/>create an incentive plan<br/>incentive forecast<br/>dispute an incentive"]:::pages
  quoting_incentives_pages --- quoting_incentives_widgets["earned so far<br/>next threshold<br/>open disputes"]:::widgets
  quoting --- quoting_renewals["<b>renewals</b>"]
  quoting_renewals --- quoting_renewals_pages["upcoming renewals<br/>renewal file<br/>prepare a renewal<br/>renewal rate<br/>record a churn reason"]:::pages
  quoting_renewals_pages --- quoting_renewals_widgets["renewals at risk<br/>renewal value<br/>owner workload"]:::widgets
  quoting --- quoting_order-conversion["<b>order-conversion</b>"]
  quoting_order-conversion --- quoting_order-conversion_pages["accepted quotes<br/>conversion check<br/>convert to an order<br/>conversion funnel<br/>fix conversion errors"]:::pages
  quoting_order-conversion_pages --- quoting_order-conversion_widgets["ready to convert<br/>blocked conversions<br/>converted today"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Recurring

Sell by subscription and keep subscribers.

```mermaid
flowchart LR
  recurring(["<b>recurring</b>"])
  recurring --- recurring_home["<b>home</b>"]
  recurring_home --- recurring_home_pages["subscriptions<br/>subscription file<br/>start a subscription<br/>recurring overview<br/>change a subscription in bulk"]:::pages
  recurring_home_pages --- recurring_home_widgets["recurring revenue<br/>new this week<br/>churn today"]:::widgets
  recurring --- recurring_plans["<b>plans</b>"]
  recurring_plans --- recurring_plans_pages["subscription plans<br/>subscription plan<br/>design a plan<br/>plan mix<br/>compare plan changes"]:::pages
  recurring_plans_pages --- recurring_plans_widgets["popular plan<br/>trial conversion<br/>plan margin"]:::widgets
  recurring --- recurring_usage["<b>usage</b>"]
  recurring_usage --- recurring_usage_pages["usage meters<br/>usage meter<br/>define a meter<br/>usage trends<br/>correct usage records"]:::pages
  recurring_usage_pages --- recurring_usage_widgets["usage spikes<br/>unbilled usage<br/>meter status"]:::widgets
  recurring --- recurring_billing-runs["<b>billing-runs</b>"]
  recurring_billing-runs --- recurring_billing-runs_pages["billing runs<br/>billing run<br/>schedule a billing run<br/>billing calendar<br/>rerun failed invoices"]:::pages
  recurring_billing-runs_pages --- recurring_billing-runs_widgets["next run<br/>invoices held<br/>run duration"]:::widgets
  recurring --- recurring_dunning["<b>dunning</b>"]
  recurring_dunning --- recurring_dunning_pages["failed renewals<br/>recovery case<br/>write a dunning schedule<br/>recovery rate<br/>offer a payment pause"]:::pages
  recurring_dunning_pages --- recurring_dunning_widgets["at-risk revenue<br/>retry queue<br/>expiring cards"]:::widgets
  recurring --- recurring_delivery-schedules["<b>delivery-schedules</b>"]
  recurring_delivery-schedules --- recurring_delivery-schedules_pages["delivery schedules<br/>delivery schedule<br/>change a schedule<br/>upcoming volume<br/>skip a delivery"]:::pages
  recurring_delivery-schedules_pages --- recurring_delivery-schedules_widgets["next boxes<br/>packing demand<br/>paused schedules"]:::widgets
  recurring --- recurring_boxes["<b>boxes</b>"]
  recurring_boxes --- recurring_boxes_pages["subscription boxes<br/>box edition<br/>plan a box edition<br/>box satisfaction<br/>choose box contents"]:::pages
  recurring_boxes_pages --- recurring_boxes_widgets["this month's box<br/>swap deadline<br/>stock for boxes"]:::widgets
  recurring --- recurring_retention["<b>retention</b>"]
  recurring_retention --- recurring_retention_pages["cancellation requests<br/>cancellation case<br/>build a save offer<br/>retention results<br/>record why they left"]:::pages
  recurring_retention_pages --- recurring_retention_widgets["save rate<br/>cancel reasons<br/>offers running"]:::widgets
  recurring --- recurring_entitlements["<b>entitlements</b>"]
  recurring_entitlements --- recurring_entitlements_pages["entitlements<br/>entitlement<br/>grant an entitlement<br/>entitlement usage<br/>revoke access"]:::pages
  recurring_entitlements_pages --- recurring_entitlements_widgets["seats in use<br/>expiring access<br/>over-used"]:::widgets
  recurring --- recurring_trials["<b>trials</b>"]
  recurring_trials --- recurring_trials_pages["free trials<br/>free trial<br/>set up a trial<br/>trial funnel<br/>extend a trial"]:::pages
  recurring_trials_pages --- recurring_trials_widgets["trials ending<br/>activation rate<br/>extension requests"]:::widgets
  recurring --- recurring_memberships["<b>memberships</b>"]
  recurring_memberships --- recurring_memberships_pages["member tiers<br/>member tier<br/>create a member tier<br/>membership value<br/>move members between tiers"]:::pages
  recurring_memberships_pages --- recurring_memberships_widgets["member count<br/>benefit use<br/>renewals due"]:::widgets
  recurring --- recurring_revenue-schedules["<b>revenue-schedules</b>"]
  recurring_revenue-schedules --- recurring_revenue-schedules_pages["revenue schedules<br/>revenue schedule<br/>adjust a schedule<br/>deferred revenue<br/>close a revenue month"]:::pages
  recurring_revenue-schedules_pages --- recurring_revenue-schedules_widgets["recognised this month<br/>deferred balance<br/>unposted lines"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Seller-success

Help sellers start well and stay in good standing.

```mermaid
flowchart LR
  seller-success(["<b>seller-success</b>"])
  seller-success --- seller-success_home["<b>home</b>"]
  seller-success_home --- seller-success_home_pages["seller tasks<br/>seller task<br/>ask for help with a task<br/>seller today<br/>set selling goals"]:::pages
  seller-success_home_pages --- seller-success_home_widgets["health score<br/>next best action<br/>policy news"]:::widgets
  seller-success --- seller-success_account-health["<b>account-health</b>"]
  seller-success_account-health --- seller-success_account-health_pages["health issues<br/>health issue<br/>appeal a health issue<br/>account health<br/>write an action plan"]:::pages
  seller-success_account-health_pages --- seller-success_account-health_widgets["standing<br/>metric at risk<br/>appeal status"]:::widgets
  seller-success --- seller-success_service-levels["<b>service-levels</b>"]
  seller-success_service-levels --- seller-success_service-levels_pages["late orders report<br/>order breach<br/>explain a late order<br/>service levels<br/>set handling times"]:::pages
  seller-success_service-levels_pages --- seller-success_service-levels_widgets["ship on time<br/>response time<br/>cancellation rate"]:::widgets
  seller-success --- seller-success_policy-center["<b>policy-center</b>"]
  seller-success_policy-center --- seller-success_policy-center_pages["selling policies<br/>selling policy<br/>acknowledge a policy<br/>policy compliance<br/>ask about a policy"]:::pages
  seller-success_policy-center_pages --- seller-success_policy-center_widgets["unread policies<br/>upcoming changes<br/>my acknowledgements"]:::widgets
  seller-success --- seller-success_verification["<b>verification</b>"]
  seller-success_verification --- seller-success_verification_pages["verification steps<br/>verification step<br/>submit business proof<br/>verification progress<br/>update ownership details"]:::pages
  seller-success_verification_pages --- seller-success_verification_widgets["what is missing<br/>review time<br/>payout hold"]:::widgets
  seller-success --- seller-success_permits["<b>permits</b>"]
  seller-success_permits --- seller-success_permits_pages["category permits<br/>category permit<br/>apply to sell a category<br/>permit coverage<br/>renew a permit"]:::pages
  seller-success_permits_pages --- seller-success_permits_widgets["open categories<br/>permits expiring<br/>application state"]:::widgets
  seller-success --- seller-success_listing-quality["<b>listing-quality</b>"]
  seller-success_listing-quality --- seller-success_listing-quality_pages["listings to improve<br/>listing diagnosis<br/>fix a listing<br/>quality score<br/>rewrite titles in bulk"]:::pages
  seller-success_listing-quality_pages --- seller-success_listing-quality_widgets["worst listings<br/>score trend<br/>quick fixes"]:::widgets
  seller-success --- seller-success_growth-advisor["<b>growth-advisor</b>"]
  seller-success_growth-advisor --- seller-success_growth-advisor_pages["growth opportunities<br/>growth opportunity<br/>accept a suggestion<br/>growth potential<br/>dismiss suggestions"]:::pages
  seller-success_growth-advisor_pages --- seller-success_growth-advisor_widgets["missed sales<br/>demand near you<br/>price advice"]:::widgets
  seller-success --- seller-success_academy["<b>academy</b>"]
  seller-success_academy --- seller-success_academy_pages["seller lessons<br/>seller lesson<br/>book a coaching call<br/>learning progress<br/>rate a lesson"]:::pages
  seller-success_academy_pages --- seller-success_academy_widgets["recommended lesson<br/>certificate progress<br/>next webinar"]:::widgets
  seller-success --- seller-success_holidays["<b>holidays</b>"]
  seller-success_holidays --- seller-success_holidays_pages["closures<br/>closure<br/>plan a closure<br/>selling calendar<br/>set an away message"]:::pages
  seller-success_holidays_pages --- seller-success_holidays_widgets["shop closed soon<br/>peak dates<br/>affected orders"]:::widgets
  seller-success --- seller-success_seller-support["<b>seller-support</b>"]
  seller-success_seller-support --- seller-success_seller-support_pages["my support cases<br/>my support case<br/>open a support case<br/>support response<br/>escalate a case"]:::pages
  seller-success_seller-support_pages --- seller-success_seller-support_widgets["open cases<br/>suggested answers<br/>callback slot"]:::widgets
  seller-success --- seller-success_fee-estimator["<b>fee-estimator</b>"]
  seller-success_fee-estimator --- seller-success_fee-estimator_pages["fee schedules<br/>fee schedule<br/>estimate my fees<br/>fee breakdown<br/>compare selling plans"]:::pages
  seller-success_fee-estimator_pages --- seller-success_fee-estimator_widgets["fee preview<br/>take rate<br/>upcoming fee changes"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Catalog-ops

Get many products listed, matched and kept complete.

```mermaid
flowchart LR
  catalog-ops(["<b>catalog-ops</b>"])
  catalog-ops --- catalog-ops_home["<b>home</b>"]
  catalog-ops_home --- catalog-ops_home_pages["catalog batches<br/>catalog batch<br/>upload products<br/>catalog health<br/>retry a batch"]:::pages
  catalog-ops_home_pages --- catalog-ops_home_widgets["batches running<br/>error rate<br/>products live"]:::widgets
  catalog-ops --- catalog-ops_feeds["<b>feeds</b>"]
  catalog-ops_feeds --- catalog-ops_feeds_pages["product feeds<br/>product feed<br/>add a product feed<br/>feed freshness<br/>map feed fields"]:::pages
  catalog-ops_feeds_pages --- catalog-ops_feeds_widgets["stale feeds<br/>last import<br/>rows rejected"]:::widgets
  catalog-ops --- catalog-ops_matching["<b>matching</b>"]
  catalog-ops_matching --- catalog-ops_matching_pages["match candidates<br/>match candidate<br/>confirm a match<br/>match rate<br/>propose a new product"]:::pages
  catalog-ops_matching_pages --- catalog-ops_matching_widgets["to review<br/>confident matches<br/>unmatched offers"]:::widgets
  catalog-ops --- catalog-ops_offers["<b>offers</b>"]
  catalog-ops_offers --- catalog-ops_offers_pages["offers<br/>offer<br/>add an offer<br/>offer competitiveness<br/>update offers in bulk"]:::pages
  catalog-ops_offers_pages --- catalog-ops_offers_widgets["winning offers<br/>out of stock offers<br/>price gaps"]:::widgets
  catalog-ops --- catalog-ops_variants["<b>variants</b>"]
  catalog-ops_variants --- catalog-ops_variants_pages["variant families<br/>variant family<br/>group variants<br/>family completeness<br/>split a family"]:::pages
  catalog-ops_variants_pages --- catalog-ops_variants_widgets["broken families<br/>missing sizes<br/>merge suggestions"]:::widgets
  catalog-ops --- catalog-ops_attribute-mapping["<b>attribute-mapping</b>"]
  catalog-ops_attribute-mapping --- catalog-ops_attribute-mapping_pages["attribute maps<br/>attribute map<br/>map an attribute<br/>mapping coverage<br/>test a mapping"]:::pages
  catalog-ops_attribute-mapping_pages --- catalog-ops_attribute-mapping_widgets["unmapped count<br/>new source values<br/>auto mapped"]:::widgets
  catalog-ops --- catalog-ops_media-intake["<b>media-intake</b>"]
  catalog-ops_media-intake --- catalog-ops_media-intake_pages["image batches<br/>image review<br/>upload product images<br/>image coverage<br/>crop and tag images"]:::pages
  catalog-ops_media-intake_pages --- catalog-ops_media-intake_widgets["missing images<br/>low resolution<br/>background problems"]:::widgets
  catalog-ops --- catalog-ops_content-enrichment["<b>content-enrichment</b>"]
  catalog-ops_content-enrichment --- catalog-ops_content-enrichment_pages["enrichment jobs<br/>enrichment job<br/>request better content<br/>content lift<br/>review suggested text"]:::pages
  catalog-ops_content-enrichment_pages --- catalog-ops_content-enrichment_widgets["drafts to check<br/>language gaps<br/>lift estimate"]:::widgets
  catalog-ops --- catalog-ops_identifiers["<b>identifiers</b>"]
  catalog-ops_identifiers --- catalog-ops_identifiers_pages["product identifiers<br/>identifier record<br/>claim an identifier range<br/>identifier conflicts<br/>request an exemption"]:::pages
  catalog-ops_identifiers_pages --- catalog-ops_identifiers_widgets["duplicates found<br/>invalid codes<br/>free numbers"]:::widgets
  catalog-ops --- catalog-ops_brand-registry["<b>brand-registry</b>"]
  catalog-ops_brand-registry --- catalog-ops_brand-registry_pages["registered brands<br/>registered brand<br/>register a brand<br/>brand usage<br/>report a brand misuse"]:::pages
  catalog-ops_brand-registry_pages --- catalog-ops_brand-registry_widgets["my brands<br/>unauthorised sellers<br/>claim status"]:::widgets
  catalog-ops --- catalog-ops_lifecycle["<b>lifecycle</b>"]
  catalog-ops_lifecycle --- catalog-ops_lifecycle_pages["product lifecycle<br/>product record<br/>retire a product<br/>lifecycle stages<br/>announce a successor"]:::pages
  catalog-ops_lifecycle_pages --- catalog-ops_lifecycle_widgets["ending soon<br/>stock of retiring<br/>successor gaps"]:::widgets
  catalog-ops --- catalog-ops_validation-rules["<b>validation-rules</b>"]
  catalog-ops_validation-rules --- catalog-ops_validation-rules_pages["validation rules<br/>validation rule<br/>write a validation rule<br/>rule hit rate<br/>try a rule on samples"]:::pages
  catalog-ops_validation-rules_pages --- catalog-ops_validation-rules_widgets["noisiest rule<br/>blocked rows<br/>draft rules"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Wholesale

Sell in quantity to dealers and resellers.

```mermaid
flowchart LR
  wholesale(["<b>wholesale</b>"])
  wholesale --- wholesale_home["<b>home</b>"]
  wholesale_home --- wholesale_home_pages["wholesale orders<br/>wholesale order<br/>key in a wholesale order<br/>wholesale today<br/>release held orders"]:::pages
  wholesale_home_pages --- wholesale_home_widgets["order intake<br/>credit holds<br/>fill rate"]:::widgets
  wholesale --- wholesale_dealers["<b>dealers</b>"]
  wholesale_dealers --- wholesale_dealers_pages["dealers<br/>dealer profile<br/>appoint a dealer<br/>dealer network<br/>change a dealer level"]:::pages
  wholesale_dealers_pages --- wholesale_dealers_widgets["new dealers<br/>dealer ranking<br/>inactive dealers"]:::widgets
  wholesale --- wholesale_applications["<b>applications</b>"]
  wholesale_applications --- wholesale_applications_pages["dealer applications<br/>dealer application<br/>apply as a dealer<br/>application funnel<br/>ask for more proof"]:::pages
  wholesale_applications_pages --- wholesale_applications_widgets["to review<br/>time to approve<br/>regions wanted"]:::widgets
  wholesale --- wholesale_line-sheets["<b>line-sheets</b>"]
  wholesale_line-sheets --- wholesale_line-sheets_pages["line sheets<br/>line sheet<br/>compose a line sheet<br/>line sheet reach<br/>schedule a release"]:::pages
  wholesale_line-sheets_pages --- wholesale_line-sheets_widgets["latest collection<br/>opened by<br/>order by date"]:::widgets
  wholesale --- wholesale_order-grids["<b>order-grids</b>"]
  wholesale_order-grids --- wholesale_order-grids_pages["order grids<br/>order grid<br/>build an order grid<br/>grid ordering<br/>paste an order"]:::pages
  wholesale_order-grids_pages --- wholesale_order-grids_widgets["matrix totals<br/>minimum check<br/>cut sizes"]:::widgets
  wholesale --- wholesale_allocations["<b>allocations</b>"]
  wholesale_allocations --- wholesale_allocations_pages["allocations<br/>allocation<br/>allocate scarce stock<br/>allocation fairness<br/>release unused stock"]:::pages
  wholesale_allocations_pages --- wholesale_allocations_widgets["unallocated<br/>unused share<br/>next drop"]:::widgets
  wholesale --- wholesale_pre-season["<b>pre-season</b>"]
  wholesale_pre-season --- wholesale_pre-season_pages["season orders<br/>season order<br/>book a season order<br/>booking progress<br/>amend before cut-off"]:::pages
  wholesale_pre-season_pages --- wholesale_pre-season_widgets["booked value<br/>amendment window<br/>delivery drops"]:::widgets
  wholesale --- wholesale_stock-orders["<b>stock-orders</b>"]
  wholesale_stock-orders --- wholesale_stock-orders_pages["replenishment orders<br/>replenishment order<br/>set auto replenishment<br/>dealer stock levels<br/>upload dealer stock"]:::pages
  wholesale_stock-orders_pages --- wholesale_stock-orders_widgets["dealers running low<br/>suggested order<br/>sell through"]:::widgets
  wholesale --- wholesale_consigned-stock["<b>consigned-stock</b>"]
  wholesale_consigned-stock --- wholesale_consigned-stock_pages["stock at dealers<br/>dealer consignment<br/>place consigned stock<br/>consignment turnover<br/>report consigned sales"]:::pages
  wholesale_consigned-stock_pages --- wholesale_consigned-stock_widgets["unsold at dealers<br/>to invoice<br/>counting due"]:::widgets
  wholesale --- wholesale_territory-rules["<b>territory-rules</b>"]
  wholesale_territory-rules --- wholesale_territory-rules_pages["dealer territories<br/>dealer territory<br/>grant a territory<br/>territory overlap<br/>request an exclusive area"]:::pages
  wholesale_territory-rules_pages --- wholesale_territory-rules_widgets["overlaps<br/>uncovered demand<br/>expiring grants"]:::widgets
  wholesale --- wholesale_marketing-support["<b>marketing-support</b>"]
  wholesale_marketing-support --- wholesale_marketing-support_pages["co-marketing funds<br/>co-marketing request<br/>claim marketing funds<br/>fund usage<br/>share dealer materials"]:::pages
  wholesale_marketing-support_pages --- wholesale_marketing-support_widgets["funds left<br/>claims waiting<br/>top assets"]:::widgets
  wholesale --- wholesale_dealer-finance["<b>dealer-finance</b>"]
  wholesale_dealer-finance --- wholesale_dealer-finance_pages["dealer accounts<br/>dealer statement<br/>request a credit extension<br/>receivable ageing<br/>record a dealer payment"]:::pages
  wholesale_dealer-finance_pages --- wholesale_dealer-finance_widgets["overdue dealers<br/>limit usage<br/>cash expected"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Trust-safety

Keep the marketplace lawful and safe.

```mermaid
flowchart LR
  trust-safety(["<b>trust-safety</b>"])
  trust-safety --- trust-safety_home["<b>home</b>"]
  trust-safety_home --- trust-safety_home_pages["safety queue<br/>safety case<br/>open a safety case<br/>safety overview<br/>bulk decide reports"]:::pages
  trust-safety_home_pages --- trust-safety_home_widgets["urgent cases<br/>queue age<br/>repeat offenders"]:::widgets
  trust-safety --- trust-safety_notices["<b>notices</b>"]
  trust-safety_notices --- trust-safety_notices_pages["legal notices<br/>legal notice<br/>submit a legal notice<br/>notice volume<br/>answer a notifier"]:::pages
  trust-safety_notices_pages --- trust-safety_notices_widgets["deadlines<br/>trusted flaggers<br/>pending replies"]:::widgets
  trust-safety --- trust-safety_statements-of-reasons["<b>statements-of-reasons</b>"]
  trust-safety_statements-of-reasons --- trust-safety_statements-of-reasons_pages["statements of reasons<br/>statement of reasons<br/>write a statement<br/>restriction mix<br/>template a statement"]:::pages
  trust-safety_statements-of-reasons_pages --- trust-safety_statements-of-reasons_widgets["unsent statements<br/>automated share<br/>appeal rate"]:::widgets
  trust-safety --- trust-safety_appeals["<b>appeals</b>"]
  trust-safety_appeals --- trust-safety_appeals_pages["appeals<br/>appeal<br/>file an appeal<br/>appeal outcomes<br/>decide an appeal"]:::pages
  trust-safety_appeals_pages --- trust-safety_appeals_widgets["appeals waiting<br/>overturned share<br/>oldest appeal"]:::widgets
  trust-safety --- trust-safety_trader-checks["<b>trader-checks</b>"]
  trust-safety_trader-checks --- trust-safety_trader-checks_pages["trader records<br/>trader record<br/>request trader details<br/>traceability gaps<br/>suspend a trader"]:::pages
  trust-safety_trader-checks_pages --- trust-safety_trader-checks_widgets["incomplete traders<br/>expiring proof<br/>checks today"]:::widgets
  trust-safety --- trust-safety_listing-screening["<b>listing-screening</b>"]
  trust-safety_listing-screening --- trust-safety_listing-screening_pages["screened listings<br/>screening hit<br/>write a screening rule<br/>screening accuracy<br/>add a banned term"]:::pages
  trust-safety_listing-screening_pages --- trust-safety_listing-screening_widgets["held listings<br/>false alarms<br/>new terms"]:::widgets
  trust-safety --- trust-safety_counterfeits["<b>counterfeits</b>"]
  trust-safety_counterfeits --- trust-safety_counterfeits_pages["counterfeit reports<br/>counterfeit case<br/>report a fake<br/>brand protection<br/>submit rights proof"]:::pages
  trust-safety_counterfeits_pages --- trust-safety_counterfeits_widgets["fakes removed<br/>rights to verify<br/>hot brands"]:::widgets
  trust-safety --- trust-safety_product-recalls["<b>product-recalls</b>"]
  trust-safety_product-recalls --- trust-safety_product-recalls_pages["recall notices<br/>recall match<br/>publish a recall warning<br/>recall reach<br/>notify affected buyers"]:::pages
  trust-safety_product-recalls_pages --- trust-safety_product-recalls_widgets["buyers to tell<br/>listings pulled<br/>new recalls"]:::widgets
  trust-safety --- trust-safety_account-risk["<b>account-risk</b>"]
  trust-safety_account-risk --- trust-safety_account-risk_pages["risky accounts<br/>account risk file<br/>restrict an account<br/>risk signals<br/>set a risk rule"]:::pages
  trust-safety_account-risk_pages --- trust-safety_account-risk_widgets["risk spikes<br/>linked accounts<br/>blocked logins"]:::widgets
  trust-safety --- trust-safety_review-integrity["<b>review-integrity</b>"]
  trust-safety_review-integrity --- trust-safety_review-integrity_pages["suspect reviews<br/>suspect review<br/>remove a review<br/>review manipulation<br/>explain a removal"]:::pages
  trust-safety_review-integrity_pages --- trust-safety_review-integrity_widgets["bursts detected<br/>incentivised share<br/>waiting reviews"]:::widgets
  trust-safety --- trust-safety_transparency["<b>transparency</b>"]
  trust-safety_transparency --- trust-safety_transparency_pages["transparency reports<br/>transparency report<br/>compile a transparency report<br/>moderation figures<br/>respond to an authority"]:::pages
  trust-safety_transparency_pages --- trust-safety_transparency_widgets["next report<br/>requests open<br/>median action time"]:::widgets
  trust-safety --- trust-safety_policy-lab["<b>policy-lab</b>"]
  trust-safety_policy-lab --- trust-safety_policy-lab_pages["community rules<br/>community rule<br/>draft a community rule<br/>rule enforcement<br/>consult on a change"]:::pages
  trust-safety_policy-lab_pages --- trust-safety_policy-lab_widgets["rules changing<br/>violations by rule<br/>comments received"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Commissions

Decide what the marketplace earns and collect it.

```mermaid
flowchart LR
  commissions(["<b>commissions</b>"])
  commissions --- commissions_home["<b>home</b>"]
  commissions_home --- commissions_home_pages["commission lines<br/>commission line<br/>adjust a commission<br/>take rate overview<br/>correct commissions in bulk"]:::pages
  commissions_home_pages --- commissions_home_widgets["earned today<br/>effective rate<br/>disputes open"]:::widgets
  commissions --- commissions_schedules["<b>schedules</b>"]
  commissions_schedules --- commissions_schedules_pages["commission schedules<br/>commission schedule<br/>create a commission schedule<br/>rate coverage<br/>simulate a schedule"]:::pages
  commissions_schedules_pages --- commissions_schedules_widgets["unrated categories<br/>upcoming change<br/>average rate"]:::widgets
  commissions --- commissions_seller-plans["<b>seller-plans</b>"]
  commissions_seller-plans --- commissions_seller-plans_pages["seller plans<br/>seller plan<br/>design a seller plan<br/>plan adoption<br/>move sellers to a plan"]:::pages
  commissions_seller-plans_pages --- commissions_seller-plans_widgets["upgrades<br/>downgrade risk<br/>plan revenue"]:::widgets
  commissions --- commissions_listing-fees["<b>listing-fees</b>"]
  commissions_listing-fees --- commissions_listing-fees_pages["listing fees<br/>listing fee<br/>set a listing fee<br/>fee revenue<br/>refund a fee"]:::pages
  commissions_listing-fees_pages --- commissions_listing-fees_widgets["fees today<br/>free allowance<br/>unpaid fees"]:::widgets
  commissions --- commissions_incentive-offers["<b>incentive-offers</b>"]
  commissions_incentive-offers --- commissions_incentive-offers_pages["fee waivers<br/>fee waiver<br/>grant a fee waiver<br/>waiver cost<br/>target new sellers"]:::pages
  commissions_incentive-offers_pages --- commissions_incentive-offers_widgets["cost this month<br/>expiring waivers<br/>activation"]:::widgets
  commissions --- commissions_seller-invoices["<b>seller-invoices</b>"]
  commissions_seller-invoices --- commissions_seller-invoices_pages["seller invoices<br/>seller invoice<br/>issue a manual invoice<br/>invoicing cycle<br/>credit a seller"]:::pages
  commissions_seller-invoices_pages --- commissions_seller-invoices_widgets["cycle status<br/>unpaid invoices<br/>disputed lines"]:::widgets
  commissions --- commissions_payout-runs["<b>payout-runs</b>"]
  commissions_payout-runs --- commissions_payout-runs_pages["payout runs<br/>payout run<br/>schedule a payout run<br/>cash flow<br/>hold a payout"]:::pages
  commissions_payout-runs_pages --- commissions_payout-runs_widgets["next payout<br/>held amount<br/>failed transfers"]:::widgets
  commissions --- commissions_reserves-holds["<b>reserves-holds</b>"]
  commissions_reserves-holds --- commissions_reserves-holds_pages["rolling reserves<br/>rolling reserve<br/>set a reserve<br/>reserve exposure<br/>release a reserve"]:::pages
  commissions_reserves-holds_pages --- commissions_reserves-holds_widgets["negative balances<br/>release queue<br/>exposure"]:::widgets
  commissions --- commissions_reconciliation["<b>reconciliation</b>"]
  commissions_reconciliation --- commissions_reconciliation_pages["provider transactions<br/>transaction match<br/>match by hand<br/>unmatched money<br/>import a settlement file"]:::pages
  commissions_reconciliation_pages --- commissions_reconciliation_widgets["difference today<br/>unmatched lines<br/>last file"]:::widgets
  commissions --- commissions_tax-collection["<b>tax-collection</b>"]
  commissions_tax-collection --- commissions_tax-collection_pages["marketplace tax lines<br/>tax line<br/>set a tax responsibility<br/>collected tax<br/>file a marketplace return"]:::pages
  commissions_tax-collection_pages --- commissions_tax-collection_widgets["due to authorities<br/>missing tax ids<br/>next filing"]:::widgets
  commissions --- commissions_negotiated-terms["<b>negotiated-terms</b>"]
  commissions_negotiated-terms --- commissions_negotiated-terms_pages["seller agreements<br/>seller agreement<br/>negotiate seller terms<br/>special rate impact<br/>renew seller terms"]:::pages
  commissions_negotiated-terms_pages --- commissions_negotiated-terms_widgets["terms expiring<br/>rate exceptions<br/>approval queue"]:::widgets
  commissions --- commissions_revenue-planning["<b>revenue-planning</b>"]
  commissions_revenue-planning --- commissions_revenue-planning_pages["revenue scenarios<br/>revenue scenario<br/>model a scenario<br/>revenue forecast<br/>set revenue targets"]:::pages
  commissions_revenue-planning_pages --- commissions_revenue-planning_widgets["forecast gap<br/>best scenario<br/>driver changes"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Seller-relations

Recruit sellers, bring them on and help them grow.

```mermaid
flowchart LR
  seller-relations(["<b>seller-relations</b>"])
  seller-relations --- seller-relations_home["<b>home</b>"]
  seller-relations_home --- seller-relations_home_pages["seller portfolio<br/>seller account file<br/>add a seller lead<br/>seller base<br/>assign account managers"]:::pages
  seller-relations_home_pages --- seller-relations_home_widgets["my sellers<br/>at-risk sellers<br/>new this month"]:::widgets
  seller-relations --- seller-relations_recruitment["<b>recruitment</b>"]
  seller-relations_recruitment --- seller-relations_recruitment_pages["seller prospects<br/>seller prospect<br/>record a prospect<br/>recruitment funnel<br/>send an invitation batch"]:::pages
  seller-relations_recruitment_pages --- seller-relations_recruitment_widgets["response rate<br/>hot prospects<br/>category gaps"]:::widgets
  seller-relations --- seller-relations_onboarding-program["<b>onboarding-program</b>"]
  seller-relations_onboarding-program --- seller-relations_onboarding-program_pages["sellers onboarding<br/>onboarding file<br/>build an onboarding checklist<br/>onboarding speed<br/>unblock a seller"]:::pages
  seller-relations_onboarding-program_pages --- seller-relations_onboarding-program_widgets["stuck sellers<br/>days to first sale<br/>steps failing"]:::widgets
  seller-relations --- seller-relations_applications-review["<b>applications-review</b>"]
  seller-relations_applications-review --- seller-relations_applications-review_pages["seller applications<br/>seller application<br/>decide an application<br/>application mix<br/>design the application"]:::pages
  seller-relations_applications-review_pages --- seller-relations_applications-review_widgets["awaiting review<br/>approval rate<br/>missing answers"]:::widgets
  seller-relations --- seller-relations_account-reviews["<b>account-reviews</b>"]
  seller-relations_account-reviews --- seller-relations_account-reviews_pages["business reviews<br/>business review<br/>plan a business review<br/>review coverage<br/>agree actions"]:::pages
  seller-relations_account-reviews_pages --- seller-relations_account-reviews_widgets["reviews due<br/>open actions<br/>growth versus plan"]:::widgets
  seller-relations --- seller-relations_assortment-gaps["<b>assortment-gaps</b>"]
  seller-relations_assortment-gaps --- seller-relations_assortment-gaps_pages["assortment gaps<br/>assortment gap<br/>request sellers for a gap<br/>demand without supply<br/>assign a gap"]:::pages
  seller-relations_assortment-gaps_pages --- seller-relations_assortment-gaps_widgets["unmet searches<br/>biggest gap<br/>gaps closed"]:::widgets
  seller-relations --- seller-relations_announcements-desk["<b>announcements-desk</b>"]
  seller-relations_announcements-desk --- seller-relations_announcements-desk_pages["seller bulletins<br/>seller bulletin<br/>write a seller bulletin<br/>bulletin reach<br/>target sellers"]:::pages
  seller-relations_announcements-desk_pages --- seller-relations_announcements-desk_widgets["unread bulletins<br/>next send<br/>feedback received"]:::widgets
  seller-relations --- seller-relations_seller-tiers["<b>seller-tiers</b>"]
  seller-relations_seller-tiers --- seller-relations_seller-tiers_pages["seller levels<br/>seller level<br/>define a seller level<br/>level distribution<br/>grant a level exception"]:::pages
  seller-relations_seller-tiers_pages --- seller-relations_seller-tiers_widgets["promoted sellers<br/>about to drop<br/>benefit cost"]:::widgets
  seller-relations --- seller-relations_interventions["<b>interventions</b>"]
  seller-relations_interventions --- seller-relations_interventions_pages["seller warnings<br/>seller warning<br/>warn a seller<br/>intervention results<br/>lift a suspension"]:::pages
  seller-relations_interventions_pages --- seller-relations_interventions_widgets["follow-ups due<br/>improved sellers<br/>repeat warnings"]:::widgets
  seller-relations --- seller-relations_seller-surveys["<b>seller-surveys</b>"]
  seller-relations_seller-surveys --- seller-relations_seller-surveys_pages["seller surveys<br/>seller survey<br/>ask sellers<br/>seller sentiment<br/>answer seller ideas"]:::pages
  seller-relations_seller-surveys_pages --- seller-relations_seller-surveys_widgets["sentiment score<br/>top requests<br/>ideas planned"]:::widgets
  seller-relations --- seller-relations_managed-services["<b>managed-services</b>"]
  seller-relations_managed-services --- seller-relations_managed-services_pages["service providers for sellers<br/>seller service provider<br/>list a service provider<br/>service uptake<br/>match a seller to help"]:::pages
  seller-relations_managed-services_pages --- seller-relations_managed-services_widgets["popular services<br/>provider ratings<br/>requests waiting"]:::widgets
  seller-relations --- seller-relations_expansion["<b>expansion</b>"]
  seller-relations_expansion --- seller-relations_expansion_pages["cross-market invitations<br/>expansion case<br/>invite a seller to a market<br/>expansion results<br/>copy listings to a market"]:::pages
  seller-relations_expansion_pages --- seller-relations_expansion_widgets["ready sellers<br/>blocked expansions<br/>new revenue"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Integrations

Connect other systems and watch them work.

```mermaid
flowchart LR
  integrations(["<b>integrations</b>"])
  integrations --- integrations_home["<b>home</b>"]
  integrations_home --- integrations_home_pages["connections<br/>connection detail<br/>set up a connection<br/>integration health<br/>rotate credentials"]:::pages
  integrations_home_pages --- integrations_home_widgets["failing now<br/>sync volume<br/>expiring credentials"]:::widgets
  integrations --- integrations_connector-catalog["<b>connector-catalog</b>"]
  integrations_connector-catalog --- integrations_connector-catalog_pages["available connectors<br/>connector profile<br/>request a connector<br/>connector adoption<br/>publish a connector"]:::pages
  integrations_connector-catalog_pages --- integrations_connector-catalog_widgets["new connectors<br/>most used<br/>deprecated"]:::widgets
  integrations --- integrations_sync-jobs["<b>sync-jobs</b>"]
  integrations_sync-jobs --- integrations_sync-jobs_pages["sync runs<br/>sync run<br/>schedule a sync<br/>throughput<br/>replay a run"]:::pages
  integrations_sync-jobs_pages --- integrations_sync-jobs_widgets["running now<br/>next run<br/>slowest job"]:::widgets
  integrations --- integrations_field-mappings["<b>field-mappings</b>"]
  integrations_field-mappings --- integrations_field-mappings_pages["field mappings<br/>field mapping<br/>map two systems<br/>mapping coverage<br/>add a value translation"]:::pages
  integrations_field-mappings_pages --- integrations_field-mappings_widgets["unmapped fields<br/>broken mappings<br/>last change"]:::widgets
  integrations --- integrations_error-queue["<b>error-queue</b>"]
  integrations_error-queue --- integrations_error-queue_pages["failed messages<br/>failed message<br/>repair a message<br/>error patterns<br/>set retry rules"]:::pages
  integrations_error-queue_pages --- integrations_error-queue_widgets["queue depth<br/>oldest error<br/>error spike"]:::widgets
  integrations --- integrations_erp["<b>erp</b>"]
  integrations_erp --- integrations_erp_pages["ledger sync records<br/>ledger sync record<br/>configure order posting<br/>posting status<br/>map accounts for posting"]:::pages
  integrations_erp_pages --- integrations_erp_widgets["unposted orders<br/>last posting<br/>mismatched totals"]:::widgets
  integrations --- integrations_edi["<b>edi</b>"]
  integrations_edi --- integrations_edi_pages["electronic documents<br/>electronic document<br/>onboard a trading partner<br/>message traffic<br/>map a document type"]:::pages
  integrations_edi_pages --- integrations_edi_widgets["unacknowledged<br/>rejected messages<br/>partner status"]:::widgets
  integrations --- integrations_files["<b>files</b>"]
  integrations_files --- integrations_files_pages["file exchanges<br/>file exchange<br/>schedule a file drop<br/>file arrivals<br/>upload a sample file"]:::pages
  integrations_files_pages --- integrations_files_widgets["missing file<br/>late arrivals<br/>file size alert"]:::widgets
  integrations --- integrations_events-stream["<b>events-stream</b>"]
  integrations_events-stream --- integrations_events-stream_pages["event types<br/>event type<br/>subscribe to events<br/>delivery lag<br/>filter a subscription"]:::pages
  integrations_events-stream_pages --- integrations_events-stream_widgets["lagging consumers<br/>events per minute<br/>dead letters"]:::widgets
  integrations --- integrations_api-usage["<b>api-usage</b>"]
  integrations_api-usage --- integrations_api-usage_pages["consumers<br/>consumer usage<br/>set a quota for a consumer<br/>traffic<br/>block a consumer"]:::pages
  integrations_api-usage_pages --- integrations_api-usage_widgets["top consumer<br/>near quota<br/>error share"]:::widgets
  integrations --- integrations_environments["<b>environments</b>"]
  integrations_environments --- integrations_environments_pages["integration environments<br/>integration environment<br/>clone an environment<br/>promotion status<br/>promote a configuration"]:::pages
  integrations_environments_pages --- integrations_environments_widgets["drift found<br/>pending promotion<br/>last release"]:::widgets
  integrations --- integrations_monitoring["<b>monitoring</b>"]
  integrations_monitoring --- integrations_monitoring_pages["integration alerts<br/>integration alert<br/>create an alert<br/>uptime<br/>silence an alert"]:::pages
  integrations_monitoring_pages --- integrations_monitoring_widgets["open alerts<br/>uptime today<br/>on call"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Identity

Say who may sign in and what they may do.

```mermaid
flowchart LR
  identity(["<b>identity</b>"])
  identity --- identity_home["<b>home</b>"]
  identity_home --- identity_home_pages["accounts<br/>account detail<br/>provision an account<br/>identity overview<br/>deactivate in bulk"]:::pages
  identity_home_pages --- identity_home_widgets["sign-ins today<br/>locked accounts<br/>dormant accounts"]:::widgets
  identity --- identity_single-sign-on["<b>single-sign-on</b>"]
  identity_single-sign-on --- identity_single-sign-on_pages["identity providers<br/>identity provider<br/>add an identity provider<br/>sign-on success<br/>map sign-on claims"]:::pages
  identity_single-sign-on_pages --- identity_single-sign-on_widgets["failing provider<br/>certificate expiry<br/>fallback use"]:::widgets
  identity --- identity_provisioning["<b>provisioning</b>"]
  identity_provisioning --- identity_provisioning_pages["provisioning runs<br/>provisioning run<br/>set up provisioning<br/>provisioning coverage<br/>map a group to a role"]:::pages
  identity_provisioning_pages --- identity_provisioning_widgets["pending changes<br/>orphan accounts<br/>last sync"]:::widgets
  identity --- identity_role-catalog["<b>role-catalog</b>"]
  identity_role-catalog --- identity_role-catalog_pages["platform roles<br/>platform role<br/>create a platform role<br/>permission matrix<br/>compare two roles"]:::pages
  identity_role-catalog_pages --- identity_role-catalog_widgets["unused permissions<br/>wide roles<br/>recent changes"]:::widgets
  identity --- identity_access-requests["<b>access-requests</b>"]
  identity_access-requests --- identity_access-requests_pages["access requests<br/>access request<br/>ask for access<br/>request turnaround<br/>approve access"]:::pages
  identity_access-requests_pages --- identity_access-requests_widgets["waiting on me<br/>expiring grants<br/>my access"]:::widgets
  identity --- identity_access-reviews["<b>access-reviews</b>"]
  identity_access-reviews --- identity_access-reviews_pages["review campaigns<br/>review campaign<br/>start an access review<br/>certification progress<br/>revoke in a review"]:::pages
  identity_access-reviews_pages --- identity_access-reviews_widgets["reviews overdue<br/>items left<br/>risky grants"]:::widgets
  identity --- identity_separation-of-duties["<b>separation-of-duties</b>"]
  identity_separation-of-duties --- identity_separation-of-duties_pages["conflict rules<br/>conflict rule<br/>define a conflict<br/>conflicts found<br/>grant an exception"]:::pages
  identity_separation-of-duties_pages --- identity_separation-of-duties_widgets["open conflicts<br/>exceptions ending<br/>top conflict"]:::widgets
  identity --- identity_sessions["<b>sessions</b>"]
  identity_sessions --- identity_sessions_pages["active sessions<br/>session detail<br/>set session rules<br/>session map<br/>end sessions in bulk"]:::pages
  identity_sessions_pages --- identity_sessions_widgets["concurrent now<br/>odd locations<br/>long sessions"]:::widgets
  identity --- identity_authentication-policy["<b>authentication-policy</b>"]
  identity_authentication-policy --- identity_authentication-policy_pages["sign-in policies<br/>sign-in policy<br/>write a sign-in policy<br/>second factor adoption<br/>reset a second factor"]:::pages
  identity_authentication-policy_pages --- identity_authentication-policy_widgets["without second factor<br/>blocked attempts<br/>policy exceptions"]:::widgets
  identity --- identity_service-accounts["<b>service-accounts</b>"]
  identity_service-accounts --- identity_service-accounts_pages["service accounts<br/>service account<br/>create a service account<br/>machine access<br/>rotate a secret"]:::pages
  identity_service-accounts_pages --- identity_service-accounts_widgets["secrets ageing<br/>unowned accounts<br/>last used"]:::widgets
  identity --- identity_delegated-admin["<b>delegated-admin</b>"]
  identity_delegated-admin --- identity_delegated-admin_pages["delegated administrators<br/>delegated administrator<br/>appoint an administrator<br/>delegation coverage<br/>limit an administrator"]:::pages
  identity_delegated-admin_pages --- identity_delegated-admin_widgets["companies without admin<br/>recent appointments<br/>admin actions"]:::widgets
  identity --- identity_activity-trail["<b>activity-trail</b>"]
  identity_activity-trail --- identity_activity-trail_pages["audit events<br/>audit event<br/>export the trail<br/>activity overview<br/>set a retention period"]:::pages
  identity_activity-trail_pages --- identity_activity-trail_widgets["sensitive actions<br/>after hours<br/>export status"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Reporting

Build reports and send them where they are needed.

```mermaid
flowchart LR
  reporting(["<b>reporting</b>"])
  reporting --- reporting_home["<b>home</b>"]
  reporting_home --- reporting_home_pages["report library<br/>report view<br/>create a report<br/>reporting overview<br/>organise folders"]:::pages
  reporting_home_pages --- reporting_home_widgets["favourite reports<br/>shared with me<br/>broken reports"]:::widgets
  reporting --- reporting_builder["<b>builder</b>"]
  reporting_builder --- reporting_builder_pages["report drafts<br/>report draft<br/>pick columns and filters<br/>column usage<br/>add a calculated field"]:::pages
  reporting_builder_pages --- reporting_builder_widgets["preview rows<br/>query cost<br/>field suggestions"]:::widgets
  reporting --- reporting_dashboards-studio["<b>dashboards-studio</b>"]
  reporting_dashboards-studio --- reporting_dashboards-studio_pages["custom dashboards<br/>custom dashboard<br/>design a dashboard<br/>dashboard adoption<br/>share a dashboard"]:::pages
  reporting_dashboards-studio_pages --- reporting_dashboards-studio_widgets["my dashboard<br/>stale tiles<br/>most viewed"]:::widgets
  reporting --- reporting_schedules["<b>schedules</b>"]
  reporting_schedules --- reporting_schedules_pages["scheduled reports<br/>scheduled report<br/>schedule a report<br/>delivery success<br/>add recipients"]:::pages
  reporting_schedules_pages --- reporting_schedules_widgets["next delivery<br/>failed deliveries<br/>recipient count"]:::widgets
  reporting --- reporting_data-exports["<b>data-exports</b>"]
  reporting_data-exports --- reporting_data-exports_pages["exports<br/>export job<br/>request an export<br/>export volume<br/>choose an export format"]:::pages
  reporting_data-exports_pages --- reporting_data-exports_widgets["ready downloads<br/>running exports<br/>large exports"]:::widgets
  reporting --- reporting_data-sources["<b>data-sources</b>"]
  reporting_data-sources --- reporting_data-sources_pages["report datasets<br/>report dataset<br/>add a dataset<br/>dataset freshness<br/>join two datasets"]:::pages
  reporting_data-sources_pages --- reporting_data-sources_widgets["out of date<br/>row counts<br/>sensitive columns"]:::widgets
  reporting --- reporting_metric-definitions["<b>metric-definitions</b>"]
  reporting_metric-definitions --- reporting_metric-definitions_pages["defined figures<br/>defined figure<br/>define a figure<br/>figure usage<br/>propose a change to a figure"]:::pages
  reporting_metric-definitions_pages --- reporting_metric-definitions_widgets["disputed figures<br/>owners missing<br/>new figures"]:::widgets
  reporting --- reporting_targets["<b>targets</b>"]
  reporting_targets --- reporting_targets_pages["targets<br/>target<br/>set a target<br/>target progress<br/>revise a target"]:::pages
  reporting_targets_pages --- reporting_targets_widgets["off track<br/>nearly there<br/>owner list"]:::widgets
  reporting --- reporting_alerts-on-data["<b>alerts-on-data</b>"]
  reporting_alerts-on-data --- reporting_alerts-on-data_pages["data alerts<br/>data alert<br/>watch a figure<br/>alert activity<br/>tune a threshold"]:::pages
  reporting_alerts-on-data_pages --- reporting_alerts-on-data_widgets["fired today<br/>noisy alerts<br/>muted"]:::widgets
  reporting --- reporting_commentary["<b>commentary</b>"]
  reporting_commentary --- reporting_commentary_pages["report notes<br/>report note<br/>annotate a report<br/>discussion activity<br/>ask about a figure"]:::pages
  reporting_commentary_pages --- reporting_commentary_widgets["unanswered<br/>latest notes<br/>mentions of me"]:::widgets
  reporting --- reporting_statements-pack["<b>statements-pack</b>"]
  reporting_statements-pack --- reporting_statements-pack_pages["board packs<br/>board pack<br/>assemble a board pack<br/>pack readiness<br/>add commentary"]:::pages
  reporting_statements-pack_pages --- reporting_statements-pack_widgets["missing sections<br/>due date<br/>reviewers"]:::widgets
  reporting --- reporting_access-to-data["<b>access-to-data</b>"]
  reporting_access-to-data --- reporting_access-to-data_pages["report permissions<br/>report permission<br/>grant report access<br/>sensitive data reach<br/>mask a column"]:::pages
  reporting_access-to-data_pages --- reporting_access-to-data_widgets["who can see<br/>external shares<br/>access changes"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Personalization

Show each person what fits them.

```mermaid
flowchart LR
  personalization(["<b>personalization</b>"])
  personalization --- personalization_home["<b>home</b>"]
  personalization_home --- personalization_home_pages["personalized placements<br/>placement<br/>create a placement<br/>personalization lift<br/>pause placements"]:::pages
  personalization_home_pages --- personalization_home_widgets["lift today<br/>traffic covered<br/>conflicts"]:::widgets
  personalization --- personalization_audiences["<b>audiences</b>"]
  personalization_audiences --- personalization_audiences_pages["audiences<br/>audience<br/>define an audience<br/>audience sizes<br/>combine audiences"]:::pages
  personalization_audiences_pages --- personalization_audiences_widgets["growing audiences<br/>overlap<br/>empty audiences"]:::widgets
  personalization --- personalization_signals["<b>signals</b>"]
  personalization_signals --- personalization_signals_pages["behavior signals<br/>behavior signal<br/>add a signal<br/>signal coverage<br/>weigh signals"]:::pages
  personalization_signals_pages --- personalization_signals_widgets["strongest signal<br/>missing data<br/>consent share"]:::widgets
  personalization --- personalization_content-targeting["<b>content-targeting</b>"]
  personalization_content-targeting --- personalization_content-targeting_pages["targeted content<br/>content variant<br/>target a content block<br/>variant reach<br/>set a fallback"]:::pages
  personalization_content-targeting_pages --- personalization_content-targeting_widgets["winning variant<br/>unseen variants<br/>expiring targets"]:::widgets
  personalization --- personalization_recommendation-models["<b>recommendation-models</b>"]
  personalization_recommendation-models --- personalization_recommendation-models_pages["recommendation strategies<br/>recommendation strategy<br/>configure a strategy<br/>recommendation revenue<br/>exclude items"]:::pages
  personalization_recommendation-models_pages --- personalization_recommendation-models_widgets["click rate<br/>cold items<br/>strategy mix"]:::widgets
  personalization --- personalization_affinities["<b>affinities</b>"]
  personalization_affinities --- personalization_affinities_pages["affinity profiles<br/>affinity profile<br/>tune an affinity<br/>affinity map<br/>merge affinities"]:::pages
  personalization_affinities_pages --- personalization_affinities_widgets["rising interests<br/>fading interests<br/>cross sell"]:::widgets
  personalization --- personalization_journeys-onsite["<b>journeys-onsite</b>"]
  personalization_journeys-onsite --- personalization_journeys-onsite_pages["onsite journeys<br/>onsite journey<br/>design a journey<br/>journey completion<br/>add a journey step"]:::pages
  personalization_journeys-onsite_pages --- personalization_journeys-onsite_widgets["drop-off step<br/>people inside<br/>journey revenue"]:::widgets
  personalization --- personalization_triggered-messages["<b>triggered-messages</b>"]
  personalization_triggered-messages --- personalization_triggered-messages_pages["triggered messages<br/>triggered message<br/>set up a trigger<br/>trigger performance<br/>set sending limits"]:::pages
  personalization_triggered-messages_pages --- personalization_triggered-messages_widgets["sent today<br/>fatigue risk<br/>top trigger"]:::widgets
  personalization --- personalization_consent-preferences["<b>consent-preferences</b>"]
  personalization_consent-preferences --- personalization_consent-preferences_pages["consent records<br/>consent record<br/>design a consent choice<br/>consent rates<br/>honor a withdrawal"]:::pages
  personalization_consent-preferences_pages --- personalization_consent-preferences_widgets["opt-in trend<br/>purposes missing<br/>expiring consent"]:::widgets
  personalization --- personalization_a-b-tests["<b>a-b-tests</b>"]
  personalization_a-b-tests --- personalization_a-b-tests_pages["tests<br/>test result<br/>plan a test<br/>test calendar<br/>stop a test early"]:::pages
  personalization_a-b-tests_pages --- personalization_a-b-tests_widgets["significant results<br/>running tests<br/>sample progress"]:::widgets
  personalization --- personalization_personal-offers["<b>personal-offers</b>"]
  personalization_personal-offers --- personalization_personal-offers_pages["personal offers<br/>personal offer<br/>create a personal offer<br/>offer redemption<br/>cap offer spend"]:::pages
  personalization_personal-offers_pages --- personalization_personal-offers_widgets["redeemed today<br/>spend left<br/>best segment"]:::widgets
  personalization --- personalization_profiles["<b>profiles</b>"]
  personalization_profiles --- personalization_profiles_pages["visitor profiles<br/>visitor profile<br/>merge two profiles<br/>identity resolution<br/>forget a visitor"]:::pages
  personalization_profiles_pages --- personalization_profiles_widgets["known share<br/>duplicate profiles<br/>recent merges"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Merchandising

Arrange what shoppers see and in what order.

```mermaid
flowchart LR
  merchandising(["<b>merchandising</b>"])
  merchandising --- merchandising_home["<b>home</b>"]
  merchandising_home --- merchandising_home_pages["merchandising tasks<br/>merchandising task<br/>create a merchandising task<br/>storefront overview<br/>plan the week"]:::pages
  merchandising_home_pages --- merchandising_home_widgets["slots empty<br/>today's launches<br/>underperformers"]:::widgets
  merchandising --- merchandising_category-curation["<b>category-curation</b>"]
  merchandising_category-curation --- merchandising_category-curation_pages["curated categories<br/>curated category<br/>pin listings<br/>category performance<br/>bury listings"]:::pages
  merchandising_category-curation_pages --- merchandising_category-curation_widgets["pinned items<br/>dead ends<br/>conversion by rank"]:::widgets
  merchandising --- merchandising_ranking-rules["<b>ranking-rules</b>"]
  merchandising_ranking-rules --- merchandising_ranking-rules_pages["ranking rules<br/>ranking rule<br/>write a boost rule<br/>ranking effect<br/>preview a ranking"]:::pages
  merchandising_ranking-rules_pages --- merchandising_ranking-rules_widgets["active boosts<br/>clashing rules<br/>biggest mover"]:::widgets
  merchandising --- merchandising_synonyms["<b>synonyms</b>"]
  merchandising_synonyms --- merchandising_synonyms_pages["synonym groups<br/>synonym group<br/>add synonyms<br/>zero result searches<br/>redirect a search term"]:::pages
  merchandising_synonyms_pages --- merchandising_synonyms_widgets["no results today<br/>new terms<br/>helpful synonyms"]:::widgets
  merchandising --- merchandising_collections-planning["<b>collections-planning</b>"]
  merchandising_collections-planning --- merchandising_collections-planning_pages["planned collections<br/>planned collection<br/>plan a collection<br/>seasonal calendar<br/>fill a collection by rules"]:::pages
  merchandising_collections-planning_pages --- merchandising_collections-planning_widgets["going live<br/>thin collections<br/>sold-out share"]:::widgets
  merchandising --- merchandising_assortment["<b>assortment</b>"]
  merchandising_assortment --- merchandising_assortment_pages["assortment plans<br/>assortment plan<br/>build an assortment<br/>assortment breadth<br/>drop a range"]:::pages
  merchandising_assortment_pages --- merchandising_assortment_widgets["range health<br/>gaps<br/>long tail"]:::widgets
  merchandising --- merchandising_visual["<b>visual</b>"]
  merchandising_visual --- merchandising_visual_pages["lookbooks<br/>lookbook<br/>compose a lookbook<br/>image engagement<br/>tag shoppable spots"]:::pages
  merchandising_visual_pages --- merchandising_visual_widgets["top image<br/>spots missing<br/>fresh looks"]:::widgets
  merchandising --- merchandising_slots["<b>slots</b>"]
  merchandising_slots --- merchandising_slots_pages["promotional slots<br/>promotional slot<br/>book a slot<br/>slot yield<br/>price a slot"]:::pages
  merchandising_slots_pages --- merchandising_slots_widgets["unsold slots<br/>next change<br/>yield today"]:::widgets
  merchandising --- merchandising_cross-sell["<b>cross-sell</b>"]
  merchandising_cross-sell --- merchandising_cross-sell_pages["product pairings<br/>product pairing<br/>pair products<br/>basket affinity<br/>import pairings"]:::pages
  merchandising_cross-sell_pages --- merchandising_cross-sell_widgets["suggested pairs<br/>attach rate<br/>stale pairs"]:::widgets
  merchandising --- merchandising_labels-badges["<b>labels-badges</b>"]
  merchandising_labels-badges --- merchandising_labels-badges_pages["badges<br/>badge<br/>design a badge<br/>badge effect<br/>assign badges by rule"]:::pages
  merchandising_labels-badges_pages --- merchandising_labels-badges_widgets["over-badged<br/>expiring badges<br/>click uplift"]:::widgets
  merchandising --- merchandising_brand-stores["<b>brand-stores</b>"]
  merchandising_brand-stores --- merchandising_brand-stores_pages["brand stores<br/>brand store<br/>open a brand store<br/>brand traffic<br/>arrange brand modules"]:::pages
  merchandising_brand-stores_pages --- merchandising_brand-stores_widgets["brand visits<br/>followers gained<br/>stale stores"]:::widgets
  merchandising --- merchandising_launch-control["<b>launch-control</b>"]
  merchandising_launch-control --- merchandising_launch-control_pages["timed launches<br/>timed launch<br/>schedule a launch<br/>launch readiness<br/>set a queue for demand"]:::pages
  merchandising_launch-control_pages --- merchandising_launch-control_widgets["countdown<br/>waiting visitors<br/>stock for launch"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Rules-engine

Change how the marketplace behaves without a release.

```mermaid
flowchart LR
  rules-engine(["<b>rules-engine</b>"])
  rules-engine --- rules-engine_home["<b>home</b>"]
  rules-engine_home --- rules-engine_home_pages["rule sets<br/>rule set<br/>create a rule set<br/>rules overview<br/>clone a rule set"]:::pages
  rules-engine_home_pages --- rules-engine_home_widgets["recently changed<br/>errors in rules<br/>evaluations today"]:::widgets
  rules-engine --- rules-engine_fact-models["<b>fact-models</b>"]
  rules-engine_fact-models --- rules-engine_fact-models_pages["fact types<br/>fact type<br/>define a fact type<br/>fact usage<br/>import fact samples"]:::pages
  rules-engine_fact-models_pages --- rules-engine_fact-models_widgets["unused facts<br/>missing values<br/>schema changes"]:::widgets
  rules-engine --- rules-engine_simulation["<b>simulation</b>"]
  rules-engine_simulation --- rules-engine_simulation_pages["simulations<br/>simulation result<br/>run a simulation<br/>simulation accuracy<br/>replay past traffic"]:::pages
  rules-engine_simulation_pages --- rules-engine_simulation_widgets["changed outcomes<br/>run time<br/>coverage"]:::widgets
  rules-engine --- rules-engine_rule-approvals["<b>rule-approvals</b>"]
  rules-engine_rule-approvals --- rules-engine_rule-approvals_pages["rules awaiting approval<br/>change review<br/>submit a rule change<br/>review throughput<br/>comment on a rule"]:::pages
  rules-engine_rule-approvals_pages --- rules-engine_rule-approvals_widgets["waiting for me<br/>stale reviews<br/>rejected changes"]:::widgets
  rules-engine --- rules-engine_rule-releases["<b>rule-releases</b>"]
  rules-engine_rule-releases --- rules-engine_rule-releases_pages["rule releases<br/>rule release<br/>schedule a rule release<br/>release outcomes<br/>roll back a release"]:::pages
  rules-engine_rule-releases_pages --- rules-engine_rule-releases_widgets["next release<br/>live version<br/>failed checks"]:::widgets
  rules-engine --- rules-engine_eligibility["<b>eligibility</b>"]
  rules-engine_eligibility --- rules-engine_eligibility_pages["eligibility rules<br/>eligibility rule<br/>define who qualifies<br/>eligibility hit rate<br/>check one customer"]:::pages
  rules-engine_eligibility_pages --- rules-engine_eligibility_widgets["refused today<br/>borderline cases<br/>rule reach"]:::widgets
  rules-engine --- rules-engine_fees-rules["<b>fees-rules</b>"]
  rules-engine_fees-rules --- rules-engine_fees-rules_pages["surcharge rules<br/>surcharge rule<br/>add a surcharge<br/>surcharge income<br/>exempt a group"]:::pages
  rules-engine_fees-rules_pages --- rules-engine_fees-rules_widgets["applied today<br/>complaints<br/>stacked charges"]:::widgets
  rules-engine --- rules-engine_limits["<b>limits</b>"]
  rules-engine_limits --- rules-engine_limits_pages["purchase limits<br/>purchase limit<br/>set a purchase limit<br/>limit effect<br/>unblock a shopper"]:::pages
  rules-engine_limits_pages --- rules-engine_limits_widgets["limits hit<br/>bot suspicion<br/>top item"]:::widgets
  rules-engine --- rules-engine_routing-rules["<b>routing-rules</b>"]
  rules-engine_routing-rules --- rules-engine_routing-rules_pages["routing rules<br/>routing rule<br/>write a routing rule<br/>routing balance<br/>set a fallback queue"]:::pages
  rules-engine_routing-rules_pages --- rules-engine_routing-rules_widgets["misrouted<br/>rule order<br/>queue share"]:::widgets
  rules-engine --- rules-engine_notifications-logic["<b>notifications-logic</b>"]
  rules-engine_notifications-logic --- rules-engine_notifications-logic_pages["sending conditions<br/>sending condition<br/>define when to notify<br/>suppression figures<br/>test a condition"]:::pages
  rules-engine_notifications-logic_pages --- rules-engine_notifications-logic_widgets["muted by rule<br/>duplicate risk<br/>channel mix"]:::widgets
  rules-engine --- rules-engine_rule-library["<b>rule-library</b>"]
  rules-engine_rule-library --- rules-engine_rule-library_pages["rule templates<br/>rule template<br/>publish a rule template<br/>template adoption<br/>use a template"]:::pages
  rules-engine_rule-library_pages --- rules-engine_rule-library_widgets["popular templates<br/>new this month<br/>outdated copies"]:::widgets
  rules-engine --- rules-engine_decision-log["<b>decision-log</b>"]
  rules-engine_decision-log --- rules-engine_decision-log_pages["decisions<br/>decision trace<br/>flag a wrong decision<br/>decision volume<br/>set trace retention"]:::pages
  rules-engine_decision-log_pages --- rules-engine_decision-log_widgets["unexpected results<br/>slow rules<br/>traces stored"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Rewards

Reward people for coming back.

```mermaid
flowchart LR
  rewards(["<b>rewards</b>"])
  rewards --- rewards_home["<b>home</b>"]
  rewards_home --- rewards_home_pages["reward members<br/>reward account<br/>credit points by hand<br/>program overview<br/>expire points in bulk"]:::pages
  rewards_home_pages --- rewards_home_widgets["points liability<br/>active members<br/>redemptions today"]:::widgets
  rewards --- rewards_earning-rules["<b>earning-rules</b>"]
  rewards_earning-rules --- rewards_earning-rules_pages["earning rules<br/>earning rule<br/>create an earning rule<br/>points issued<br/>run a double points day"]:::pages
  rewards_earning-rules_pages --- rewards_earning-rules_widgets["cost of points<br/>top action<br/>upcoming bonus"]:::widgets
  rewards --- rewards_catalog-of-rewards["<b>catalog-of-rewards</b>"]
  rewards_catalog-of-rewards --- rewards_catalog-of-rewards_pages["rewards<br/>reward detail<br/>add a reward<br/>reward popularity<br/>restock a reward"]:::pages
  rewards_catalog-of-rewards_pages --- rewards_catalog-of-rewards_widgets["most wanted<br/>stock of rewards<br/>new rewards"]:::widgets
  rewards --- rewards_redemptions["<b>redemptions</b>"]
  rewards_redemptions --- rewards_redemptions_pages["redemptions<br/>redemption<br/>reverse a redemption<br/>redemption patterns<br/>set redemption limits"]:::pages
  rewards_redemptions_pages --- rewards_redemptions_widgets["pending<br/>unusual activity<br/>average value"]:::widgets
  rewards --- rewards_tiers-program["<b>tiers-program</b>"]
  rewards_tiers-program --- rewards_tiers-program_pages["loyalty levels<br/>loyalty level<br/>design a loyalty level<br/>level movement<br/>grant a level"]:::pages
  rewards_tiers-program_pages --- rewards_tiers-program_widgets["near next level<br/>downgrades<br/>perk use"]:::widgets
  rewards --- rewards_challenges["<b>challenges</b>"]
  rewards_challenges --- rewards_challenges_pages["challenges<br/>challenge<br/>launch a challenge<br/>participation<br/>award a badge"]:::pages
  rewards_challenges_pages --- rewards_challenges_widgets["joined today<br/>completions<br/>ending soon"]:::widgets
  rewards --- rewards_referral-program["<b>referral-program</b>"]
  rewards_referral-program --- rewards_referral-program_pages["referrals<br/>referral<br/>set referral terms<br/>referral growth<br/>reject a referral"]:::pages
  rewards_referral-program_pages --- rewards_referral-program_widgets["top advocates<br/>pending rewards<br/>fraud flags"]:::widgets
  rewards --- rewards_partner-rewards["<b>partner-rewards</b>"]
  rewards_partner-rewards --- rewards_partner-rewards_pages["reward partners<br/>reward partner<br/>add a reward partner<br/>partner exchange<br/>settle with a partner"]:::pages
  rewards_partner-rewards_pages --- rewards_partner-rewards_widgets["points in<br/>points out<br/>due amount"]:::widgets
  rewards --- rewards_store-credit["<b>store-credit</b>"]
  rewards_store-credit --- rewards_store-credit_pages["credit balances<br/>credit account<br/>issue store credit<br/>credit liability<br/>merge balances"]:::pages
  rewards_store-credit_pages --- rewards_store-credit_widgets["unused credit<br/>issued today<br/>breakage"]:::widgets
  rewards --- rewards_gift-programs["<b>gift-programs</b>"]
  rewards_gift-programs --- rewards_gift-programs_pages["corporate gift programs<br/>gift program<br/>set up a gift program<br/>gift spend<br/>send gifts in bulk"]:::pages
  rewards_gift-programs_pages --- rewards_gift-programs_widgets["unopened gifts<br/>budget used<br/>popular choice"]:::widgets
  rewards --- rewards_birthdays["<b>birthdays</b>"]
  rewards_birthdays --- rewards_birthdays_pages["milestone rewards<br/>milestone reward<br/>create a milestone reward<br/>milestone uptake<br/>exclude members"]:::pages
  rewards_birthdays_pages --- rewards_birthdays_widgets["celebrating today<br/>redeemed<br/>cost"]:::widgets
  rewards --- rewards_program-terms["<b>program-terms</b>"]
  rewards_program-terms --- rewards_program-terms_pages["program terms<br/>program term<br/>publish new terms<br/>acceptance rate<br/>notify members of a change"]:::pages
  rewards_program-terms_pages --- rewards_program-terms_widgets["unaccepted<br/>next change<br/>complaints"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Fulfilment

Decide where each order ships from and see it arrive.

```mermaid
flowchart LR
  fulfilment(["<b>fulfilment</b>"])
  fulfilment --- fulfilment_home["<b>home</b>"]
  fulfilment_home --- fulfilment_home_pages["orders to fulfil<br/>fulfilment order<br/>create a manual order<br/>fulfilment control<br/>reassign orders in bulk"]:::pages
  fulfilment_home_pages --- fulfilment_home_widgets["at-risk orders<br/>backlog<br/>cut-off clock"]:::widgets
  fulfilment --- fulfilment_sourcing-rules["<b>sourcing-rules</b>"]
  fulfilment_sourcing-rules --- fulfilment_sourcing-rules_pages["sourcing rules<br/>sourcing rule<br/>write a sourcing rule<br/>rule outcomes<br/>simulate sourcing"]:::pages
  fulfilment_sourcing-rules_pages --- fulfilment_sourcing-rules_widgets["split rate<br/>top source<br/>fallbacks today"]:::widgets
  fulfilment --- fulfilment_nodes["<b>nodes</b>"]
  fulfilment_nodes --- fulfilment_nodes_pages["fulfilment locations<br/>fulfilment location<br/>add a location<br/>location capacity<br/>pause a location"]:::pages
  fulfilment_nodes_pages --- fulfilment_nodes_widgets["capacity today<br/>full locations<br/>opening hours"]:::widgets
  fulfilment --- fulfilment_availability-promise["<b>availability-promise</b>"]
  fulfilment_availability-promise --- fulfilment_availability-promise_pages["availability pools<br/>availability pool<br/>set safety stock<br/>promise accuracy<br/>block stock for a channel"]:::pages
  fulfilment_availability-promise_pages --- fulfilment_availability-promise_widgets["low availability<br/>broken promises<br/>next replenishment"]:::widgets
  fulfilment --- fulfilment_splits["<b>splits</b>"]
  fulfilment_splits --- fulfilment_splits_pages["split orders<br/>split plan<br/>split an order<br/>split cost<br/>merge parcels"]:::pages
  fulfilment_splits_pages --- fulfilment_splits_widgets["parcels per order<br/>avoidable splits<br/>waiting lines"]:::widgets
  fulfilment --- fulfilment_backorders["<b>backorders</b>"]
  fulfilment_backorders --- fulfilment_backorders_pages["backorders<br/>backorder<br/>offer a substitute<br/>backorder ageing<br/>move a promise date"]:::pages
  fulfilment_backorders_pages --- fulfilment_backorders_widgets["oldest backorder<br/>incoming stock<br/>customers to tell"]:::widgets
  fulfilment --- fulfilment_preorders["<b>preorders</b>"]
  fulfilment_preorders --- fulfilment_preorders_pages["preorder campaigns<br/>preorder campaign<br/>open a preorder<br/>preorder demand<br/>allocate arriving stock"]:::pages
  fulfilment_preorders_pages --- fulfilment_preorders_widgets["units reserved<br/>launch countdown<br/>allocation gap"]:::widgets
  fulfilment --- fulfilment_store-fulfilment["<b>store-fulfilment</b>"]
  fulfilment_store-fulfilment --- fulfilment_store-fulfilment_pages["store orders<br/>store order<br/>reject a store order<br/>store performance<br/>hand over to a courier"]:::pages
  fulfilment_store-fulfilment_pages --- fulfilment_store-fulfilment_widgets["waiting in store<br/>pick time<br/>rejected share"]:::widgets
  fulfilment --- fulfilment_dropship["<b>dropship</b>"]
  fulfilment_dropship --- fulfilment_dropship_pages["direct shipments<br/>direct shipment<br/>send an order to a supplier<br/>supplier speed<br/>chase a shipment"]:::pages
  fulfilment_dropship_pages --- fulfilment_dropship_widgets["unacknowledged<br/>supplier delay<br/>tracking gaps"]:::widgets
  fulfilment --- fulfilment_exceptions["<b>exceptions</b>"]
  fulfilment_exceptions --- fulfilment_exceptions_pages["order exceptions<br/>order exception<br/>resolve an exception<br/>exception causes<br/>reassign exceptions"]:::pages
  fulfilment_exceptions_pages --- fulfilment_exceptions_widgets["new exceptions<br/>oldest open<br/>cause of the day"]:::widgets
  fulfilment --- fulfilment_pickup-network["<b>pickup-network</b>"]
  fulfilment_pickup-network --- fulfilment_pickup-network_pages["pickup points<br/>pickup point<br/>register a pickup point<br/>pickup usage<br/>change pickup hours"]:::pages
  fulfilment_pickup-network_pages --- fulfilment_pickup-network_widgets["nearest point<br/>shelf space<br/>expiring holds"]:::widgets
  fulfilment --- fulfilment_peak-readiness["<b>peak-readiness</b>"]
  fulfilment_peak-readiness --- fulfilment_peak-readiness_pages["peak plans<br/>peak plan<br/>draft a peak plan<br/>peak readiness<br/>book extra capacity"]:::pages
  fulfilment_peak-readiness_pages --- fulfilment_peak-readiness_widgets["forecast load<br/>open actions<br/>capacity gap"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Returns-center

Take things back and recover their value.

```mermaid
flowchart LR
  returns-center(["<b>returns-center</b>"])
  returns-center --- returns-center_home["<b>home</b>"]
  returns-center_home --- returns-center_home_pages["return requests<br/>return request<br/>open a return for a customer<br/>returns overview<br/>decide returns in bulk"]:::pages
  returns-center_home_pages --- returns-center_home_widgets["returns today<br/>awaiting decision<br/>refund backlog"]:::widgets
  returns-center --- returns-center_policies["<b>policies</b>"]
  returns-center_policies --- returns-center_policies_pages["return policies<br/>return policy<br/>write a return policy<br/>policy effect<br/>preview a policy"]:::pages
  returns-center_policies_pages --- returns-center_policies_widgets["exceptions made<br/>window length<br/>policy gaps"]:::widgets
  returns-center --- returns-center_reasons["<b>reasons</b>"]
  returns-center_reasons --- returns-center_reasons_pages["return reasons<br/>return reason<br/>add a return reason<br/>reason trends<br/>merge reasons"]:::pages
  returns-center_reasons_pages --- returns-center_reasons_widgets["top reason<br/>rising reason<br/>product hotspots"]:::widgets
  returns-center --- returns-center_labels["<b>labels</b>"]
  returns-center_labels --- returns-center_labels_pages["return labels<br/>return label<br/>issue a return label<br/>label cost<br/>set label rules"]:::pages
  returns-center_labels_pages --- returns-center_labels_widgets["labels this week<br/>cost per return<br/>unused spend"]:::widgets
  returns-center --- returns-center_receiving["<b>receiving</b>"]
  returns-center_receiving --- returns-center_receiving_pages["inbound returns<br/>inbound return<br/>receive a return<br/>inbound volume<br/>flag a wrong item"]:::pages
  returns-center_receiving_pages --- returns-center_receiving_widgets["arriving today<br/>unmatched parcels<br/>dock queue"]:::widgets
  returns-center --- returns-center_inspection["<b>inspection</b>"]
  returns-center_inspection --- returns-center_inspection_pages["inspection queue<br/>inspection result<br/>grade a returned item<br/>grade mix<br/>set grading criteria"]:::pages
  returns-center_inspection_pages --- returns-center_inspection_widgets["to inspect<br/>disposal share<br/>inspector pace"]:::widgets
  returns-center --- returns-center_refund-decisions["<b>refund-decisions</b>"]
  returns-center_refund-decisions --- returns-center_refund-decisions_pages["pending refunds<br/>refund decision<br/>approve a partial refund<br/>refund cost<br/>set automatic refunds"]:::pages
  returns-center_refund-decisions_pages --- returns-center_refund-decisions_widgets["refunds waiting<br/>auto refund share<br/>large refunds"]:::widgets
  returns-center --- returns-center_exchanges["<b>exchanges</b>"]
  returns-center_exchanges --- returns-center_exchanges_pages["exchanges<br/>exchange<br/>offer an exchange<br/>exchange rate<br/>ship a replacement"]:::pages
  returns-center_exchanges_pages --- returns-center_exchanges_widgets["kept revenue<br/>popular swaps<br/>stock for swaps"]:::widgets
  returns-center --- returns-center_disposition["<b>disposition</b>"]
  returns-center_disposition --- returns-center_disposition_pages["disposition lots<br/>disposition lot<br/>choose a disposition<br/>recovered value<br/>send to a liquidator"]:::pages
  returns-center_disposition_pages --- returns-center_disposition_widgets["recovery rate<br/>lots waiting<br/>write-off total"]:::widgets
  returns-center --- returns-center_vendor-returns["<b>vendor-returns</b>"]
  returns-center_vendor-returns --- returns-center_vendor-returns_pages["vendor returns<br/>vendor return<br/>request a vendor return<br/>vendor credits<br/>record a credit note"]:::pages
  returns-center_vendor-returns_pages --- returns-center_vendor-returns_widgets["credits due<br/>vendor disputes<br/>aging returns"]:::widgets
  returns-center --- returns-center_abuse-screening["<b>abuse-screening</b>"]
  returns-center_abuse-screening --- returns-center_abuse-screening_pages["flagged returners<br/>return risk case<br/>review a flagged return<br/>abuse patterns<br/>set return limits"]:::pages
  returns-center_abuse-screening_pages --- returns-center_abuse-screening_widgets["high risk today<br/>pattern alerts<br/>blocked returns"]:::widgets
  returns-center --- returns-center_drop-off["<b>drop-off</b>"]
  returns-center_drop-off --- returns-center_drop-off_pages["drop-off locations<br/>drop-off location<br/>add a drop-off location<br/>drop-off volume<br/>schedule a collection"]:::pages
  returns-center_drop-off_pages --- returns-center_drop-off_widgets["nearest drop-off<br/>bins full<br/>next collection"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Shipping-desk

Choose carriers, price postage and follow parcels.

```mermaid
flowchart LR
  shipping-desk(["<b>shipping-desk</b>"])
  shipping-desk --- shipping-desk_home["<b>home</b>"]
  shipping-desk_home --- shipping-desk_home_pages["parcels<br/>parcel record<br/>create a shipment<br/>shipping today<br/>print labels in bulk"]:::pages
  shipping-desk_home_pages --- shipping-desk_home_widgets["in transit<br/>delivery problems<br/>labels to print"]:::widgets
  shipping-desk --- shipping-desk_carriers["<b>carriers</b>"]
  shipping-desk_carriers --- shipping-desk_carriers_pages["carriers<br/>carrier profile<br/>add a carrier<br/>carrier mix<br/>connect a carrier account"]:::pages
  shipping-desk_carriers_pages --- shipping-desk_carriers_widgets["best carrier<br/>contract end<br/>service outages"]:::widgets
  shipping-desk --- shipping-desk_rate-cards["<b>rate-cards</b>"]
  shipping-desk_rate-cards --- shipping-desk_rate-cards_pages["rate cards<br/>rate card<br/>upload a rate card<br/>rate comparison<br/>simulate new rates"]:::pages
  shipping-desk_rate-cards_pages --- shipping-desk_rate-cards_widgets["cheapest lane<br/>rate increase<br/>surcharges"]:::widgets
  shipping-desk --- shipping-desk_checkout-options["<b>checkout-options</b>"]
  shipping-desk_checkout-options --- shipping-desk_checkout-options_pages["delivery options<br/>delivery option<br/>create a delivery option<br/>option uptake<br/>order options at checkout"]:::pages
  shipping-desk_checkout-options_pages --- shipping-desk_checkout-options_widgets["chosen option<br/>promise hit rate<br/>free shipping gap"]:::widgets
  shipping-desk --- shipping-desk_zones["<b>zones</b>"]
  shipping-desk_zones --- shipping-desk_zones_pages["shipping zones<br/>shipping zone<br/>define a zone<br/>zone coverage<br/>exclude an address"]:::pages
  shipping-desk_zones_pages --- shipping-desk_zones_widgets["uncovered regions<br/>zone demand<br/>island surcharges"]:::widgets
  shipping-desk --- shipping-desk_packaging["<b>packaging</b>"]
  shipping-desk_packaging --- shipping-desk_packaging_pages["package types<br/>package type<br/>add a package type<br/>packing efficiency<br/>assign packaging rules"]:::pages
  shipping-desk_packaging_pages --- shipping-desk_packaging_widgets["void space<br/>box stock<br/>dimension gaps"]:::widgets
  shipping-desk --- shipping-desk_tracking["<b>tracking</b>"]
  shipping-desk_tracking --- shipping-desk_tracking_pages["tracking events<br/>tracking timeline<br/>report a tracking fault<br/>tracking coverage<br/>design tracking messages"]:::pages
  shipping-desk_tracking_pages --- shipping-desk_tracking_widgets["stuck parcels<br/>message opens<br/>exception feed"]:::widgets
  shipping-desk --- shipping-desk_carrier-claims["<b>carrier-claims</b>"]
  shipping-desk_carrier-claims --- shipping-desk_carrier-claims_pages["carrier claims<br/>carrier claim<br/>file a carrier claim<br/>claim recovery<br/>add claim evidence"]:::pages
  shipping-desk_carrier-claims_pages --- shipping-desk_carrier-claims_widgets["claim deadline<br/>recovered money<br/>open claims"]:::widgets
  shipping-desk --- shipping-desk_freight["<b>freight</b>"]
  shipping-desk_freight --- shipping-desk_freight_pages["freight bookings<br/>freight booking<br/>request a freight quote<br/>freight spend<br/>book a freight slot"]:::pages
  shipping-desk_freight_pages --- shipping-desk_freight_widgets["awaiting quotes<br/>next loading<br/>lane cost"]:::widgets
  shipping-desk --- shipping-desk_freight-audit["<b>freight-audit</b>"]
  shipping-desk_freight-audit --- shipping-desk_freight-audit_pages["carrier invoices<br/>carrier invoice check<br/>dispute a surcharge<br/>billing accuracy<br/>set audit rules"]:::pages
  shipping-desk_freight-audit_pages --- shipping-desk_freight-audit_widgets["overcharges found<br/>credits pending<br/>audit coverage"]:::widgets
  shipping-desk --- shipping-desk_pickups["<b>pickups</b>"]
  shipping-desk_pickups --- shipping-desk_pickups_pages["carrier pickups<br/>carrier pickup<br/>book a pickup<br/>pickup reliability<br/>change a pickup window"]:::pages
  shipping-desk_pickups_pages --- shipping-desk_pickups_widgets["next pickup<br/>parcels staged<br/>missed today"]:::widgets
  shipping-desk --- shipping-desk_customs-papers["<b>customs-papers</b>"]
  shipping-desk_customs-papers --- shipping-desk_customs-papers_pages["customs documents<br/>customs declaration<br/>prepare a declaration<br/>clearance time<br/>add commodity codes"]:::pages
  shipping-desk_customs-papers_pages --- shipping-desk_customs-papers_widgets["held at border<br/>missing codes<br/>duty estimate"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Cross-border

Sell into other countries without surprises.

```mermaid
flowchart LR
  cross-border(["<b>cross-border</b>"])
  cross-border --- cross-border_home["<b>home</b>"]
  cross-border_home --- cross-border_home_pages["destination countries<br/>country file<br/>open a destination<br/>cross-border overview<br/>pause a destination"]:::pages
  cross-border_home_pages --- cross-border_home_widgets["top destinations<br/>readiness<br/>new restrictions"]:::widgets
  cross-border --- cross-border_duties["<b>duties</b>"]
  cross-border_duties --- cross-border_duties_pages["duty rates<br/>duty rate<br/>add a duty rate<br/>landed cost<br/>simulate a landed cost"]:::pages
  cross-border_duties_pages --- cross-border_duties_widgets["duty share<br/>changed rates<br/>unclassified goods"]:::widgets
  cross-border --- cross-border_commodity-codes["<b>commodity-codes</b>"]
  cross-border_commodity-codes --- cross-border_commodity-codes_pages["classified products<br/>classification record<br/>classify a product<br/>classification coverage<br/>review a suggestion"]:::pages
  cross-border_commodity-codes_pages --- cross-border_commodity-codes_widgets["to classify<br/>confidence<br/>code changes"]:::widgets
  cross-border --- cross-border_restrictions["<b>restrictions</b>"]
  cross-border_restrictions --- cross-border_restrictions_pages["trade restrictions<br/>trade restriction<br/>add a restriction<br/>blocked demand<br/>request a license check"]:::pages
  cross-border_restrictions_pages --- cross-border_restrictions_widgets["blocked orders<br/>new bans<br/>affected listings"]:::widgets
  cross-border --- cross-border_import-taxes["<b>import-taxes</b>"]
  cross-border_import-taxes --- cross-border_import-taxes_pages["import tax returns<br/>import tax return<br/>file an import tax return<br/>tax by country<br/>register for a tax"]:::pages
  cross-border_import-taxes_pages --- cross-border_import-taxes_widgets["next filing<br/>thresholds near<br/>unpaid tax"]:::widgets
  cross-border --- cross-border_translations["<b>translations</b>"]
  cross-border_translations --- cross-border_translations_pages["listing translations<br/>listing translation<br/>order a translation<br/>language coverage<br/>edit a glossary term"]:::pages
  cross-border_translations_pages --- cross-border_translations_widgets["missing languages<br/>review queue<br/>word budget"]:::widgets
  cross-border --- cross-border_local-payments["<b>local-payments</b>"]
  cross-border_local-payments --- cross-border_local-payments_pages["payment methods by country<br/>local payment method<br/>enable a payment method<br/>method acceptance<br/>set method order"]:::pages
  cross-border_local-payments_pages --- cross-border_local-payments_widgets["preferred method<br/>declines abroad<br/>fee per method"]:::widgets
  cross-border --- cross-border_brokers["<b>brokers</b>"]
  cross-border_brokers --- cross-border_brokers_pages["customs brokers<br/>customs broker<br/>appoint a broker<br/>broker performance<br/>send broker instructions"]:::pages
  cross-border_brokers_pages --- cross-border_brokers_widgets["shipments with broker<br/>broker response<br/>fee total"]:::widgets
  cross-border --- cross-border_trade-agreements["<b>trade-agreements</b>"]
  cross-border_trade-agreements --- cross-border_trade-agreements_pages["origin declarations<br/>origin declaration<br/>request an origin proof<br/>preference usage<br/>upload an agreement"]:::pages
  cross-border_trade-agreements_pages --- cross-border_trade-agreements_widgets["missing proofs<br/>saved duty<br/>expiring proofs"]:::widgets
  cross-border --- cross-border_sizing-localization["<b>sizing-localization</b>"]
  cross-border_sizing-localization --- cross-border_sizing-localization_pages["size conversions<br/>size conversion table<br/>add a conversion<br/>fit complaints by country<br/>test a conversion"]:::pages
  cross-border_sizing-localization_pages --- cross-border_sizing-localization_widgets["wrong size returns<br/>table gaps<br/>unit mismatch"]:::widgets
  cross-border --- cross-border_local-rules["<b>local-rules</b>"]
  cross-border_local-rules --- cross-border_local-rules_pages["local selling rules<br/>local selling rule<br/>record a local rule<br/>compliance by country<br/>assess a new market"]:::pages
  cross-border_local-rules_pages --- cross-border_local-rules_widgets["deadlines ahead<br/>open gaps<br/>rule owners"]:::widgets
  cross-border --- cross-border_exchange-risk["<b>exchange-risk</b>"]
  cross-border_exchange-risk --- cross-border_exchange-risk_pages["currency positions<br/>currency position<br/>record a hedge<br/>exposure overview<br/>set a settlement currency"]:::pages
  cross-border_exchange-risk_pages --- cross-border_exchange-risk_widgets["exposure today<br/>rate alert<br/>hedged share"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Insurance

Cover goods and transactions and handle what goes wrong.

```mermaid
flowchart LR
  insurance(["<b>insurance</b>"])
  insurance --- insurance_home["<b>home</b>"]
  insurance_home --- insurance_home_pages["policies sold<br/>cover record<br/>issue a cover<br/>insurance overview<br/>cancel covers in bulk"]:::pages
  insurance_home_pages --- insurance_home_widgets["covers active<br/>premium today<br/>claims open"]:::widgets
  insurance --- insurance_products["<b>products</b>"]
  insurance_products --- insurance_products_pages["cover products<br/>cover product<br/>design a cover product<br/>product performance<br/>set exclusions"]:::pages
  insurance_products_pages --- insurance_products_widgets["best seller<br/>loss ratio<br/>attach rate"]:::widgets
  insurance --- insurance_quotes["<b>quotes</b>"]
  insurance_quotes --- insurance_quotes_pages["cover quotes<br/>cover quote<br/>quote a cover<br/>quote conversion<br/>adjust a premium"]:::pages
  insurance_quotes_pages --- insurance_quotes_widgets["quotes open<br/>conversion today<br/>referrals"]:::widgets
  insurance --- insurance_underwriting["<b>underwriting</b>"]
  insurance_underwriting --- insurance_underwriting_pages["referred risks<br/>referred risk<br/>decide on a risk<br/>underwriting load<br/>write an underwriting rule"]:::pages
  insurance_underwriting_pages --- insurance_underwriting_widgets["waiting risks<br/>decision time<br/>declined share"]:::widgets
  insurance --- insurance_claims-handling["<b>claims-handling</b>"]
  insurance_claims-handling --- insurance_claims-handling_pages["cover claims<br/>cover claim file<br/>report a loss<br/>claim pipeline<br/>record a settlement"]:::pages
  insurance_claims-handling_pages --- insurance_claims-handling_widgets["new losses<br/>reserve total<br/>oldest claim"]:::widgets
  insurance --- insurance_assessors["<b>assessors</b>"]
  insurance_assessors --- insurance_assessors_pages["loss assessors<br/>loss assessor<br/>assign an assessor<br/>assessor turnaround<br/>submit an assessment"]:::pages
  insurance_assessors_pages --- insurance_assessors_widgets["assessments due<br/>available assessors<br/>average estimate"]:::widgets
  insurance --- insurance_premiums["<b>premiums</b>"]
  insurance_premiums --- insurance_premiums_pages["premium invoices<br/>premium invoice<br/>charge a premium<br/>premium collection<br/>arrange instalments"]:::pages
  insurance_premiums_pages --- insurance_premiums_widgets["overdue premiums<br/>collected share<br/>refunds due"]:::widgets
  insurance --- insurance_renewals-desk["<b>renewals-desk</b>"]
  insurance_renewals-desk --- insurance_renewals-desk_pages["covers due<br/>renewal offer<br/>send a renewal offer<br/>renewal outcomes<br/>change renewal terms"]:::pages
  insurance_renewals-desk_pages --- insurance_renewals-desk_widgets["due this week<br/>retention<br/>price complaints"]:::widgets
  insurance --- insurance_insurer-partners["<b>insurer-partners</b>"]
  insurance_insurer-partners --- insurance_insurer-partners_pages["insurers<br/>insurer<br/>add an insurer<br/>insurer comparison<br/>agree a commission"]:::pages
  insurance_insurer-partners_pages --- insurance_insurer-partners_widgets["capacity left<br/>commission due<br/>contract renewals"]:::widgets
  insurance --- insurance_fraud-screening["<b>fraud-screening</b>"]
  insurance_fraud-screening --- insurance_fraud-screening_pages["suspicious claims<br/>suspicion file<br/>investigate a claim<br/>fraud signals<br/>tune a signal"]:::pages
  insurance_fraud-screening_pages --- insurance_fraud-screening_widgets["alerts today<br/>saved amount<br/>linked claims"]:::widgets
  insurance --- insurance_certificates-of-cover["<b>certificates-of-cover</b>"]
  insurance_certificates-of-cover --- insurance_certificates-of-cover_pages["cover certificates<br/>cover certificate<br/>issue a certificate<br/>certificate delivery<br/>reissue certificates"]:::pages
  insurance_certificates-of-cover_pages --- insurance_certificates-of-cover_widgets["unsent certificates<br/>downloads<br/>verification checks"]:::widgets
  insurance --- insurance_reserves["<b>reserves</b>"]
  insurance_reserves --- insurance_reserves_pages["claim reserves<br/>claim reserve<br/>adjust a reserve<br/>reserve development<br/>close a reserve period"]:::pages
  insurance_reserves_pages --- insurance_reserves_widgets["reserve change<br/>shortfall risk<br/>large losses"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Rentals

Rent things out by the day and get them back.

```mermaid
flowchart LR
  rentals(["<b>rentals</b>"])
  rentals --- rentals_home["<b>home</b>"]
  rentals_home --- rentals_home_pages["my rentals<br/>rental record<br/>start a rental<br/>rental desk<br/>extend a rental"]:::pages
  rentals_home_pages --- rentals_home_widgets["out now<br/>due back<br/>overdue rentals"]:::widgets
  rentals --- rentals_fleet-of-assets["<b>fleet-of-assets</b>"]
  rentals_fleet-of-assets --- rentals_fleet-of-assets_pages["rentable assets<br/>rentable asset<br/>add a rentable asset<br/>utilisation<br/>set maintenance buffers"]:::pages
  rentals_fleet-of-assets_pages --- rentals_fleet-of-assets_widgets["idle assets<br/>most rented<br/>in repair"]:::widgets
  rentals --- rentals_rate-plans["<b>rate-plans</b>"]
  rentals_rate-plans --- rentals_rate-plans_pages["rental rates<br/>rental rate<br/>create a rental rate<br/>rate performance<br/>add seasonal prices"]:::pages
  rentals_rate-plans_pages --- rentals_rate-plans_widgets["weekend uplift<br/>average day rate<br/>rate gaps"]:::widgets
  rentals --- rentals_availability-calendar["<b>availability-calendar</b>"]
  rentals_availability-calendar --- rentals_availability-calendar_pages["reservations ahead<br/>reservation<br/>reserve an asset<br/>occupancy<br/>block dates"]:::pages
  rentals_availability-calendar_pages --- rentals_availability-calendar_widgets["free this week<br/>conflicts<br/>next handover"]:::widgets
  rentals --- rentals_handovers["<b>handovers</b>"]
  rentals_handovers --- rentals_handovers_pages["handovers today<br/>handover record<br/>record a handover<br/>handover punctuality<br/>report missing parts"]:::pages
  rentals_handovers_pages --- rentals_handovers_widgets["next pickup<br/>unsigned handovers<br/>photos missing"]:::widgets
  rentals --- rentals_damage["<b>damage</b>"]
  rentals_damage --- rentals_damage_pages["damage reports<br/>damage report<br/>report damage<br/>damage cost<br/>charge for damage"]:::pages
  rentals_damage_pages --- rentals_damage_widgets["open damage<br/>repair time<br/>charges disputed"]:::widgets
  rentals --- rentals_deposits["<b>deposits</b>"]
  rentals_deposits --- rentals_deposits_pages["deposits held<br/>deposit<br/>take a deposit<br/>deposit overview<br/>release a deposit"]:::pages
  rentals_deposits_pages --- rentals_deposits_widgets["to release<br/>held total<br/>disputed deposits"]:::widgets
  rentals --- rentals_late-returns["<b>late-returns</b>"]
  rentals_late-returns --- rentals_late-returns_pages["late rentals<br/>late case<br/>send a late reminder<br/>lateness trends<br/>waive a late fee"]:::pages
  rentals_late-returns_pages --- rentals_late-returns_widgets["overdue today<br/>fees earned<br/>repeat latecomers"]:::widgets
  rentals --- rentals_renter-checks["<b>renter-checks</b>"]
  rentals_renter-checks --- rentals_renter-checks_pages["renter checks<br/>renter check<br/>submit renter documents<br/>approval rates<br/>set renter requirements"]:::pages
  rentals_renter-checks_pages --- rentals_renter-checks_widgets["checks waiting<br/>licences expiring<br/>trusted renters"]:::widgets
  rentals --- rentals_delivery-runs["<b>delivery-runs</b>"]
  rentals_delivery-runs --- rentals_delivery-runs_pages["rental deliveries<br/>rental delivery<br/>schedule a delivery run<br/>delivery load<br/>assign a driver"]:::pages
  rentals_delivery-runs_pages --- rentals_delivery-runs_widgets["runs today<br/>unassigned<br/>distance today"]:::widgets
  rentals --- rentals_long-term["<b>long-term</b>"]
  rentals_long-term --- rentals_long-term_pages["rental agreements<br/>rental agreement<br/>draft a long rental<br/>agreement value<br/>swap an asset"]:::pages
  rentals_long-term_pages --- rentals_long-term_widgets["renewals due<br/>monthly billing<br/>mileage limits"]:::widgets
  rentals --- rentals_asset-returns["<b>asset-returns</b>"]
  rentals_asset-returns --- rentals_asset-returns_pages["assets to check in<br/>check-in record<br/>check in an asset<br/>turnaround time<br/>schedule cleaning"]:::pages
  rentals_asset-returns_pages --- rentals_asset-returns_widgets["arriving back<br/>ready to rent<br/>cleaning queue"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Helpdesk

Answer every question and keep the promise on time.

```mermaid
flowchart LR
  helpdesk(["<b>helpdesk</b>"])
  helpdesk --- helpdesk_home["<b>home</b>"]
  helpdesk_home --- helpdesk_home_pages["ticket queue<br/>ticket file<br/>log a ticket<br/>desk today<br/>change tickets in bulk"]:::pages
  helpdesk_home_pages --- helpdesk_home_widgets["breaching soon<br/>unassigned<br/>my queue"]:::widgets
  helpdesk --- helpdesk_queues["<b>queues</b>"]
  helpdesk_queues --- helpdesk_queues_pages["support queues<br/>support queue<br/>create a queue<br/>queue balance<br/>route by skill"]:::pages
  helpdesk_queues_pages --- helpdesk_queues_widgets["longest wait<br/>agents free<br/>overflow"]:::widgets
  helpdesk --- helpdesk_agents["<b>agents</b>"]
  helpdesk_agents --- helpdesk_agents_pages["support agents<br/>support agent<br/>invite an agent<br/>agent workload<br/>set agent skills"]:::pages
  helpdesk_agents_pages --- helpdesk_agents_widgets["on duty<br/>resolved today<br/>skill gaps"]:::widgets
  helpdesk --- helpdesk_sla["<b>sla</b>"]
  helpdesk_sla --- helpdesk_sla_pages["service promises<br/>service promise<br/>define a service promise<br/>promise attainment<br/>set business hours"]:::pages
  helpdesk_sla_pages --- helpdesk_sla_widgets["clock running<br/>attainment today<br/>paused clocks"]:::widgets
  helpdesk --- helpdesk_macros["<b>macros</b>"]
  helpdesk_macros --- helpdesk_macros_pages["saved replies<br/>saved reply<br/>write a saved reply<br/>reply usage<br/>organise reply folders"]:::pages
  helpdesk_macros_pages --- helpdesk_macros_widgets["suggested reply<br/>top replies<br/>stale replies"]:::widgets
  helpdesk --- helpdesk_knowledge["<b>knowledge</b>"]
  helpdesk_knowledge --- helpdesk_knowledge_pages["knowledge articles<br/>knowledge article<br/>draft an article<br/>deflection<br/>flag an outdated article"]:::pages
  helpdesk_knowledge_pages --- helpdesk_knowledge_widgets["top searches<br/>gaps found<br/>due for review"]:::widgets
  helpdesk --- helpdesk_calls["<b>calls</b>"]
  helpdesk_calls --- helpdesk_calls_pages["call log<br/>call record<br/>log a call<br/>call volume<br/>schedule a callback"]:::pages
  helpdesk_calls_pages --- helpdesk_calls_widgets["waiting callers<br/>callback due<br/>average talk"]:::widgets
  helpdesk --- helpdesk_live-chat["<b>live-chat</b>"]
  helpdesk_live-chat --- helpdesk_live-chat_pages["chat sessions<br/>chat transcript<br/>configure chat hours<br/>chat load<br/>write a greeting"]:::pages
  helpdesk_live-chat_pages --- helpdesk_live-chat_widgets["visitors waiting<br/>chats active<br/>offline messages"]:::widgets
  helpdesk --- helpdesk_satisfaction["<b>satisfaction</b>"]
  helpdesk_satisfaction --- helpdesk_satisfaction_pages["survey answers<br/>survey answer<br/>design a satisfaction survey<br/>satisfaction trend<br/>follow up a bad score"]:::pages
  helpdesk_satisfaction_pages --- helpdesk_satisfaction_widgets["score today<br/>unhappy customers<br/>comment themes"]:::widgets
  helpdesk --- helpdesk_escalations["<b>escalations</b>"]
  helpdesk_escalations --- helpdesk_escalations_pages["escalations<br/>escalation<br/>escalate a ticket<br/>escalation causes<br/>assign an owner"]:::pages
  helpdesk_escalations_pages --- helpdesk_escalations_widgets["open escalations<br/>executive cases<br/>time open"]:::widgets
  helpdesk --- helpdesk_problem-records["<b>problem-records</b>"]
  helpdesk_problem-records --- helpdesk_problem-records_pages["known problems<br/>known problem<br/>record a known problem<br/>problem impact<br/>link tickets to a problem"]:::pages
  helpdesk_problem-records_pages --- helpdesk_problem-records_widgets["affected customers<br/>workaround<br/>fix status"]:::widgets
  helpdesk --- helpdesk_desk-settings["<b>desk-settings</b>"]
  helpdesk_desk-settings --- helpdesk_desk-settings_pages["ticket forms<br/>ticket form<br/>build a ticket form<br/>field completion<br/>add a ticket rule"]:::pages
  helpdesk_desk-settings_pages --- helpdesk_desk-settings_widgets["broken rules<br/>unused fields<br/>form drop-off"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Projects

Plan work across teams and see it done.

```mermaid
flowchart LR
  projects(["<b>projects</b>"])
  projects --- projects_home["<b>home</b>"]
  projects_home --- projects_home_pages["projects<br/>project page<br/>start a project<br/>project portfolio<br/>archive projects"]:::pages
  projects_home_pages --- projects_home_widgets["my projects<br/>at risk<br/>due this week"]:::widgets
  projects --- projects_boards["<b>boards</b>"]
  projects_boards --- projects_boards_pages["work boards<br/>work board<br/>create a board<br/>flow overview<br/>set work limits"]:::pages
  projects_boards_pages --- projects_boards_widgets["in progress<br/>blocked cards<br/>cycle time"]:::widgets
  projects --- projects_milestones["<b>milestones</b>"]
  projects_milestones --- projects_milestones_pages["milestones<br/>milestone<br/>plan a milestone<br/>roadmap<br/>move a milestone"]:::pages
  projects_milestones_pages --- projects_milestones_widgets["next milestone<br/>slipping<br/>completed"]:::widgets
  projects --- projects_resources["<b>resources</b>"]
  projects_resources --- projects_resources_pages["team capacity<br/>person's allocation<br/>book a person<br/>utilisation<br/>request a skill"]:::pages
  projects_resources_pages --- projects_resources_widgets["overbooked<br/>free capacity<br/>upcoming leave"]:::widgets
  projects --- projects_time-on-projects["<b>time-on-projects</b>"]
  projects_time-on-projects --- projects_time-on-projects_pages["project hours<br/>hour record<br/>log project hours<br/>hours by project<br/>approve project hours"]:::pages
  projects_time-on-projects_pages --- projects_time-on-projects_widgets["unlogged days<br/>budget of hours<br/>top projects"]:::widgets
  projects --- projects_risks["<b>risks</b>"]
  projects_risks --- projects_risks_pages["risk register<br/>risk<br/>raise a risk<br/>risk heatmap<br/>plan a mitigation"]:::pages
  projects_risks_pages --- projects_risks_widgets["high risks<br/>overdue actions<br/>new risks"]:::widgets
  projects --- projects_change-requests["<b>change-requests</b>"]
  projects_change-requests --- projects_change-requests_pages["project changes<br/>project change<br/>request a change<br/>change impact<br/>decide on a change"]:::pages
  projects_change-requests_pages --- projects_change-requests_widgets["waiting decision<br/>cost added<br/>time added"]:::widgets
  projects --- projects_project-budgets["<b>project-budgets</b>"]
  projects_project-budgets --- projects_project-budgets_pages["project budgets<br/>project budget<br/>set a project budget<br/>burn rate<br/>reforecast a project"]:::pages
  projects_project-budgets_pages --- projects_project-budgets_widgets["over budget<br/>remaining<br/>commitments"]:::widgets
  projects --- projects_meetings["<b>meetings</b>"]
  projects_meetings --- projects_meetings_pages["meetings<br/>meeting record<br/>plan a meeting<br/>meeting load<br/>record decisions"]:::pages
  projects_meetings_pages --- projects_meetings_widgets["next meeting<br/>open actions<br/>missing minutes"]:::widgets
  projects --- projects_templates["<b>templates</b>"]
  projects_templates --- projects_templates_pages["project templates<br/>project template<br/>make a project template<br/>template results<br/>start from a template"]:::pages
  projects_templates_pages --- projects_templates_widgets["popular template<br/>average duration<br/>checklists"]:::widgets
  projects --- projects_vendors-on-projects["<b>vendors-on-projects</b>"]
  projects_vendors-on-projects --- projects_vendors-on-projects_pages["project vendors<br/>project vendor<br/>engage a vendor<br/>vendor spend<br/>accept a deliverable"]:::pages
  projects_vendors-on-projects_pages --- projects_vendors-on-projects_widgets["deliverables due<br/>unpaid work<br/>vendor rating"]:::widgets
  projects --- projects_lessons["<b>lessons</b>"]
  projects_lessons --- projects_lessons_pages["lessons learned<br/>lesson<br/>record a lesson<br/>recurring themes<br/>propose an improvement"]:::pages
  projects_lessons_pages --- projects_lessons_widgets["recent lessons<br/>themes<br/>unreviewed"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Planning

Forecast demand and have the right stock.

```mermaid
flowchart LR
  planning(["<b>planning</b>"])
  planning --- planning_home["<b>home</b>"]
  planning_home --- planning_home_pages["planning cycles<br/>planning cycle<br/>open a planning cycle<br/>planning overview<br/>lock a cycle"]:::pages
  planning_home_pages --- planning_home_widgets["cycle deadline<br/>inputs missing<br/>forecast headline"]:::widgets
  planning --- planning_demand["<b>demand</b>"]
  planning_demand --- planning_demand_pages["demand forecasts<br/>item forecast<br/>override a forecast<br/>forecast accuracy<br/>add an event effect"]:::pages
  planning_demand_pages --- planning_demand_widgets["biggest error<br/>spiking items<br/>overrides"]:::widgets
  planning --- planning_supply["<b>supply</b>"]
  planning_supply --- planning_supply_pages["supply plans<br/>supply plan<br/>propose purchases<br/>inbound coverage<br/>expedite supply"]:::pages
  planning_supply_pages --- planning_supply_widgets["shortfall ahead<br/>late inbound<br/>cover in weeks"]:::widgets
  planning --- planning_inventory-targets["<b>inventory-targets</b>"]
  planning_inventory-targets --- planning_inventory-targets_pages["stock targets<br/>stock target<br/>set a stock target<br/>target adherence<br/>apply targets in bulk"]:::pages
  planning_inventory-targets_pages --- planning_inventory-targets_widgets["overstock<br/>understock<br/>target changes"]:::widgets
  planning --- planning_open-to-buy["<b>open-to-buy</b>"]
  planning_open-to-buy --- planning_open-to-buy_pages["buying budgets<br/>buying budget<br/>allocate buying budget<br/>open to buy<br/>move budget between categories"]:::pages
  planning_open-to-buy_pages --- planning_open-to-buy_widgets["left to spend<br/>committed<br/>overbought"]:::widgets
  planning --- planning_markdowns["<b>markdowns</b>"]
  planning_markdowns --- planning_markdowns_pages["markdown plans<br/>markdown plan<br/>plan a markdown<br/>sell-through<br/>approve a markdown"]:::pages
  planning_markdowns_pages --- planning_markdowns_widgets["aging stock<br/>next wave<br/>margin given"]:::widgets
  planning --- planning_new-products["<b>new-products</b>"]
  planning_new-products --- planning_new-products_pages["product introductions<br/>product introduction<br/>forecast a new product<br/>launch accuracy<br/>pick a comparable item"]:::pages
  planning_new-products_pages --- planning_new-products_widgets["launches ahead<br/>early sales<br/>forecast gap"]:::widgets
  planning --- planning_capacity["<b>capacity</b>"]
  planning_capacity --- planning_capacity_pages["capacity plans<br/>capacity plan<br/>plan warehouse capacity<br/>space outlook<br/>reserve overflow space"]:::pages
  planning_capacity_pages --- planning_capacity_widgets["space left<br/>peak week<br/>labour need"]:::widgets
  planning --- planning_scenarios["<b>scenarios</b>"]
  planning_scenarios --- planning_scenarios_pages["what-if scenarios<br/>what-if scenario<br/>build a scenario<br/>scenario comparison<br/>adopt a scenario"]:::pages
  planning_scenarios_pages --- planning_scenarios_widgets["best case<br/>worst case<br/>key assumption"]:::widgets
  planning --- planning_supplier-collaboration["<b>supplier-collaboration</b>"]
  planning_supplier-collaboration --- planning_supplier-collaboration_pages["shared forecasts<br/>shared forecast<br/>share a forecast<br/>commitment coverage<br/>record a supplier commitment"]:::pages
  planning_supplier-collaboration_pages --- planning_supplier-collaboration_widgets["unconfirmed<br/>capacity warnings<br/>lead time shifts"]:::widgets
  planning --- planning_lead-times["<b>lead-times</b>"]
  planning_lead-times --- planning_lead-times_pages["lead times<br/>lead time record<br/>adjust a lead time<br/>lead time trends<br/>flag a disruption"]:::pages
  planning_lead-times_pages --- planning_lead-times_widgets["longest lead<br/>getting worse<br/>disruption news"]:::widgets
  planning --- planning_allocation-planning["<b>allocation-planning</b>"]
  planning_allocation-planning --- planning_allocation-planning_pages["store allocations<br/>store allocation<br/>plan a store allocation<br/>allocation balance<br/>transfer between stores"]:::pages
  planning_allocation-planning_pages --- planning_allocation-planning_widgets["starved stores<br/>surplus stores<br/>transfers due"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Facilities

Keep buildings and equipment working.

```mermaid
flowchart LR
  facilities(["<b>facilities</b>"])
  facilities --- facilities_home["<b>home</b>"]
  facilities_home --- facilities_home_pages["work orders<br/>work order<br/>raise a work order<br/>facilities today<br/>assign work orders"]:::pages
  facilities_home_pages --- facilities_home_widgets["urgent jobs<br/>waiting parts<br/>technicians out"]:::widgets
  facilities --- facilities_equipment["<b>equipment</b>"]
  facilities_equipment --- facilities_equipment_pages["equipment<br/>equipment record<br/>register equipment<br/>equipment age<br/>transfer equipment"]:::pages
  facilities_equipment_pages --- facilities_equipment_widgets["warranty ending<br/>frequent failures<br/>downtime"]:::widgets
  facilities --- facilities_preventive["<b>preventive</b>"]
  facilities_preventive --- facilities_preventive_pages["maintenance schedules<br/>maintenance schedule<br/>create a maintenance schedule<br/>schedule compliance<br/>skip a service"]:::pages
  facilities_preventive_pages --- facilities_preventive_widgets["due service<br/>overdue<br/>next month load"]:::widgets
  facilities --- facilities_contractors["<b>contractors</b>"]
  facilities_contractors --- facilities_contractors_pages["contractors<br/>contractor profile<br/>approve a contractor<br/>contractor performance<br/>book a contractor"]:::pages
  facilities_contractors_pages --- facilities_contractors_widgets["on site now<br/>expiring insurance<br/>response time"]:::widgets
  facilities --- facilities_spaces["<b>spaces</b>"]
  facilities_spaces --- facilities_spaces_pages["rooms and spaces<br/>space<br/>book a room<br/>space usage<br/>report a space problem"]:::pages
  facilities_spaces_pages --- facilities_spaces_widgets["free now<br/>my booking<br/>crowded floors"]:::widgets
  facilities --- facilities_energy["<b>energy</b>"]
  facilities_energy --- facilities_energy_pages["meter readings<br/>meter<br/>record a reading<br/>energy use<br/>set a saving goal"]:::pages
  facilities_energy_pages --- facilities_energy_widgets["use today<br/>unusual use<br/>cost forecast"]:::widgets
  facilities --- facilities_safety-walks["<b>safety-walks</b>"]
  facilities_safety-walks --- facilities_safety-walks_pages["safety inspections<br/>safety inspection<br/>run a safety inspection<br/>findings overview<br/>close a finding"]:::pages
  facilities_safety-walks_pages --- facilities_safety-walks_widgets["open findings<br/>next inspection<br/>repeat issues"]:::widgets
  facilities --- facilities_keys-and-badges["<b>keys-and-badges</b>"]
  facilities_keys-and-badges --- facilities_keys-and-badges_pages["access badges<br/>access badge<br/>issue a badge<br/>badge holdings<br/>report a lost badge"]:::pages
  facilities_keys-and-badges_pages --- facilities_keys-and-badges_widgets["unreturned<br/>expiring<br/>visitors today"]:::widgets
  facilities --- facilities_visitors-log["<b>visitors-log</b>"]
  facilities_visitors-log --- facilities_visitors-log_pages["visitor passes<br/>visitor pass<br/>register a visitor<br/>visitor traffic<br/>sign a visitor out"]:::pages
  facilities_visitors-log_pages --- facilities_visitors-log_widgets["expected today<br/>still inside<br/>hosts to tell"]:::widgets
  facilities --- facilities_cleaning["<b>cleaning</b>"]
  facilities_cleaning --- facilities_cleaning_pages["cleaning rounds<br/>cleaning round<br/>plan a cleaning round<br/>round completion<br/>report a spill"]:::pages
  facilities_cleaning_pages --- facilities_cleaning_widgets["next round<br/>missed areas<br/>supplies low"]:::widgets
  facilities --- facilities_spare-supplies["<b>spare-supplies</b>"]
  facilities_spare-supplies --- facilities_spare-supplies_pages["facility supplies<br/>supply item<br/>request supplies<br/>supply consumption<br/>reorder supplies"]:::pages
  facilities_spare-supplies_pages --- facilities_spare-supplies_widgets["running out<br/>pending requests<br/>monthly spend"]:::widgets
  facilities --- facilities_building-incidents["<b>building-incidents</b>"]
  facilities_building-incidents --- facilities_building-incidents_pages["building incidents<br/>building incident<br/>report an incident<br/>incident trends<br/>record a follow-up"]:::pages
  facilities_building-incidents_pages --- facilities_building-incidents_widgets["open incidents<br/>days since<br/>near misses"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Quality

Check what is sold and fix what goes wrong.

```mermaid
flowchart LR
  quality(["<b>quality</b>"])
  quality --- quality_home["<b>home</b>"]
  quality_home --- quality_home_pages["quality findings<br/>quality finding<br/>record a finding<br/>quality overview<br/>assign findings"]:::pages
  quality_home_pages --- quality_home_widgets["open findings<br/>severity mix<br/>actions overdue"]:::widgets
  quality --- quality_inspection-plans["<b>inspection-plans</b>"]
  quality_inspection-plans --- quality_inspection-plans_pages["inspection plans<br/>inspection plan<br/>write an inspection plan<br/>inspection coverage<br/>sample size rules"]:::pages
  quality_inspection-plans_pages --- quality_inspection-plans_widgets["uncovered categories<br/>due inspections<br/>new versions"]:::widgets
  quality --- quality_incoming["<b>incoming</b>"]
  quality_incoming --- quality_incoming_pages["incoming inspections<br/>incoming inspection<br/>inspect a delivery<br/>acceptance rate<br/>reject a batch"]:::pages
  quality_incoming_pages --- quality_incoming_widgets["batches waiting<br/>failing supplier<br/>hold area"]:::widgets
  quality --- quality_nonconformities["<b>nonconformities</b>"]
  quality_nonconformities --- quality_nonconformities_pages["nonconformities<br/>nonconformity<br/>report a nonconformity<br/>defect pareto<br/>decide what to do with stock"]:::pages
  quality_nonconformities_pages --- quality_nonconformities_widgets["cost of quality<br/>top defect<br/>repeat defects"]:::widgets
  quality --- quality_corrective-actions["<b>corrective-actions</b>"]
  quality_corrective-actions --- quality_corrective-actions_pages["corrective actions<br/>corrective action<br/>open a corrective action<br/>action effectiveness<br/>verify an action"]:::pages
  quality_corrective-actions_pages --- quality_corrective-actions_widgets["overdue actions<br/>awaiting verification<br/>owners"]:::widgets
  quality --- quality_audits-supplier["<b>audits-supplier</b>"]
  quality_audits-supplier --- quality_audits-supplier_pages["supplier audits<br/>supplier audit<br/>plan a supplier audit<br/>audit results<br/>record audit findings"]:::pages
  quality_audits-supplier_pages --- quality_audits-supplier_widgets["next audit<br/>low scores<br/>open findings"]:::widgets
  quality --- quality_lab-tests["<b>lab-tests</b>"]
  quality_lab-tests --- quality_lab-tests_pages["test reports<br/>test report<br/>request a lab test<br/>test pass rate<br/>upload a test result"]:::pages
  quality_lab-tests_pages --- quality_lab-tests_widgets["failed tests<br/>expiring reports<br/>lab turnaround"]:::widgets
  quality --- quality_standards["<b>standards</b>"]
  quality_standards --- quality_standards_pages["product standards<br/>product standard<br/>adopt a standard<br/>standard coverage<br/>assess a gap"]:::pages
  quality_standards_pages --- quality_standards_widgets["changes ahead<br/>non-covered<br/>owners"]:::widgets
  quality --- quality_complaint-analysis["<b>complaint-analysis</b>"]
  quality_complaint-analysis --- quality_complaint-analysis_pages["quality complaints<br/>quality complaint<br/>link a complaint to a product<br/>complaint rate<br/>start an investigation"]:::pages
  quality_complaint-analysis_pages --- quality_complaint-analysis_widgets["rising complaints<br/>worst product<br/>open investigations"]:::widgets
  quality --- quality_batch-tracing["<b>batch-tracing</b>"]
  quality_batch-tracing --- quality_batch-tracing_pages["batches<br/>batch record<br/>register a batch<br/>batch spread<br/>quarantine a batch"]:::pages
  quality_batch-tracing_pages --- quality_batch-tracing_widgets["expiring batches<br/>traced units<br/>quarantine"]:::widgets
  quality --- quality_authentication-lab["<b>authentication-lab</b>"]
  quality_authentication-lab --- quality_authentication-lab_pages["items to authenticate<br/>authentication result<br/>record an authentication<br/>authenticity rate<br/>issue an authenticity card"]:::pages
  quality_authentication-lab_pages --- quality_authentication-lab_widgets["in the queue<br/>fakes found<br/>turnaround"]:::widgets
  quality --- quality_photo-standards["<b>photo-standards</b>"]
  quality_photo-standards --- quality_photo-standards_pages["photo reviews<br/>photo review<br/>set photo guidelines<br/>photo compliance<br/>ask for new photos"]:::pages
  quality_photo-standards_pages --- quality_photo-standards_widgets["failing photos<br/>guideline views<br/>resubmitted"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Sustainability

Measure the footprint and shrink it.

```mermaid
flowchart LR
  sustainability(["<b>sustainability</b>"])
  sustainability --- sustainability_home["<b>home</b>"]
  sustainability_home --- sustainability_home_pages["sustainability initiatives<br/>initiative<br/>start an initiative<br/>footprint overview<br/>report progress"]:::pages
  sustainability_home_pages --- sustainability_home_widgets["emissions trend<br/>goal gap<br/>next report"]:::widgets
  sustainability --- sustainability_emissions["<b>emissions</b>"]
  sustainability_emissions --- sustainability_emissions_pages["emission records<br/>emission record<br/>add activity data<br/>emissions by source<br/>upload a utility bill"]:::pages
  sustainability_emissions_pages --- sustainability_emissions_widgets["largest source<br/>data gaps<br/>year to date"]:::widgets
  sustainability --- sustainability_product-footprint["<b>product-footprint</b>"]
  sustainability_product-footprint --- sustainability_product-footprint_pages["product footprints<br/>product footprint<br/>declare a footprint<br/>footprint coverage<br/>compare materials"]:::pages
  sustainability_product-footprint_pages --- sustainability_product-footprint_widgets["missing data<br/>best in class<br/>claims to check"]:::widgets
  sustainability --- sustainability_green-claims["<b>green-claims</b>"]
  sustainability_green-claims --- sustainability_green-claims_pages["environmental claims<br/>environmental claim<br/>substantiate a claim<br/>claim compliance<br/>withdraw a claim"]:::pages
  sustainability_green-claims_pages --- sustainability_green-claims_widgets["unproven claims<br/>expiring proof<br/>flagged listings"]:::widgets
  sustainability --- sustainability_packaging-footprint["<b>packaging-footprint</b>"]
  sustainability_packaging-footprint --- sustainability_packaging-footprint_pages["packaging materials<br/>packaging material<br/>record packaging weights<br/>recycled content<br/>file a packaging return"]:::pages
  sustainability_packaging-footprint_pages --- sustainability_packaging-footprint_widgets["fees due<br/>recyclable share<br/>overpacked"]:::widgets
  sustainability --- sustainability_circular["<b>circular</b>"]
  sustainability_circular --- sustainability_circular_pages["trade-in offers<br/>trade-in offer<br/>make a trade-in offer<br/>circular revenue<br/>accept a traded item"]:::pages
  sustainability_circular_pages --- sustainability_circular_widgets["waiting valuation<br/>resale value<br/>items diverted"]:::widgets
  sustainability --- sustainability_supplier-footprint["<b>supplier-footprint</b>"]
  sustainability_supplier-footprint --- sustainability_supplier-footprint_pages["supplier disclosures<br/>supplier disclosure<br/>request a disclosure<br/>disclosure rate<br/>score a disclosure"]:::pages
  sustainability_supplier-footprint_pages --- sustainability_supplier-footprint_widgets["overdue suppliers<br/>highest impact<br/>improved"]:::widgets
  sustainability --- sustainability_offsets["<b>offsets</b>"]
  sustainability_offsets --- sustainability_offsets_pages["offset purchases<br/>offset purchase<br/>buy offsets<br/>offset balance<br/>retire offsets"]:::pages
  sustainability_offsets_pages --- sustainability_offsets_widgets["balance left<br/>project mix<br/>customer contributions"]:::widgets
  sustainability --- sustainability_low-impact-delivery["<b>low-impact-delivery</b>"]
  sustainability_low-impact-delivery --- sustainability_low-impact-delivery_pages["green delivery options<br/>green delivery option<br/>add a green option<br/>green option uptake<br/>reward slower delivery"]:::pages
  sustainability_low-impact-delivery_pages --- sustainability_low-impact-delivery_widgets["chosen green<br/>saved emissions<br/>eligible lanes"]:::widgets
  sustainability --- sustainability_repairability["<b>repairability</b>"]
  sustainability_repairability --- sustainability_repairability_pages["repair information<br/>repair sheet<br/>publish repair information<br/>repairability scores<br/>add spare part links"]:::pages
  sustainability_repairability_pages --- sustainability_repairability_widgets["parts available<br/>low scores<br/>requests"]:::widgets
  sustainability --- sustainability_waste["<b>waste</b>"]
  sustainability_waste --- sustainability_waste_pages["waste records<br/>waste record<br/>log waste<br/>diversion rate<br/>book a waste collection"]:::pages
  sustainability_waste_pages --- sustainability_waste_widgets["sorting errors<br/>next collection<br/>cost of waste"]:::widgets
  sustainability --- sustainability_disclosures["<b>disclosures</b>"]
  sustainability_disclosures --- sustainability_disclosures_pages["sustainability disclosures<br/>disclosure<br/>draft a disclosure<br/>disclosure readiness<br/>assign a data point"]:::pages
  sustainability_disclosures_pages --- sustainability_disclosures_widgets["missing data points<br/>due date<br/>assurance state"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Treasury

Look after money, risk and credit.

```mermaid
flowchart LR
  treasury(["<b>treasury</b>"])
  treasury --- treasury_home["<b>home</b>"]
  treasury_home --- treasury_home_pages["bank accounts<br/>bank account<br/>open a bank account<br/>cash position<br/>move money"]:::pages
  treasury_home_pages --- treasury_home_widgets["cash today<br/>low balances<br/>pending moves"]:::widgets
  treasury --- treasury_cash-forecast["<b>cash-forecast</b>"]
  treasury_cash-forecast --- treasury_cash-forecast_pages["cash forecasts<br/>cash forecast<br/>adjust a forecast<br/>runway<br/>add an expected payment"]:::pages
  treasury_cash-forecast_pages --- treasury_cash-forecast_widgets["next shortfall<br/>inflows<br/>outflows"]:::widgets
  treasury --- treasury_payment-approvals["<b>payment-approvals</b>"]
  treasury_payment-approvals --- treasury_payment-approvals_pages["payments to release<br/>payment release<br/>create a payment batch<br/>release overview<br/>reject a payment"]:::pages
  treasury_payment-approvals_pages --- treasury_payment-approvals_widgets["awaiting two signatures<br/>cut-off time<br/>batch total"]:::widgets
  treasury --- treasury_credit-risk["<b>credit-risk</b>"]
  treasury_credit-risk --- treasury_credit-risk_pages["credit files<br/>credit file<br/>assess credit<br/>exposure by customer<br/>change a credit limit"]:::pages
  treasury_credit-risk_pages --- treasury_credit-risk_widgets["watch list<br/>overdue exposure<br/>reviews due"]:::widgets
  treasury --- treasury_collections-agency["<b>collections-agency</b>"]
  treasury_collections-agency --- treasury_collections-agency_pages["collection cases<br/>collection case<br/>hand over a debt<br/>recovery figures<br/>record a repayment plan"]:::pages
  treasury_collections-agency_pages --- treasury_collections-agency_widgets["promises due<br/>recovered<br/>write-offs"]:::widgets
  treasury --- treasury_chargebacks["<b>chargebacks</b>"]
  treasury_chargebacks --- treasury_chargebacks_pages["chargebacks<br/>chargeback file<br/>answer a chargeback<br/>chargeback ratio<br/>add evidence"]:::pages
  treasury_chargebacks_pages --- treasury_chargebacks_widgets["respond by<br/>at-risk amount<br/>ratio alert"]:::widgets
  treasury --- treasury_payment-providers["<b>payment-providers</b>"]
  treasury_payment-providers --- treasury_payment-providers_pages["payment providers<br/>payment provider<br/>add a payment provider<br/>provider costs<br/>change payment routing"]:::pages
  treasury_payment-providers_pages --- treasury_payment-providers_widgets["cheapest route<br/>decline rate<br/>outages"]:::widgets
  treasury --- treasury_loans["<b>loans</b>"]
  treasury_loans --- treasury_loans_pages["credit facilities<br/>credit facility<br/>record a facility<br/>debt overview<br/>draw on a facility"]:::pages
  treasury_loans_pages --- treasury_loans_widgets["headroom<br/>next interest<br/>covenants"]:::widgets
  treasury --- treasury_guarantees["<b>guarantees</b>"]
  treasury_guarantees --- treasury_guarantees_pages["bank guarantees<br/>bank guarantee<br/>request a guarantee<br/>guarantee exposure<br/>release a guarantee"]:::pages
  treasury_guarantees_pages --- treasury_guarantees_widgets["expiring<br/>committed amount<br/>claims"]:::widgets
  treasury --- treasury_currency-conversion["<b>currency-conversion</b>"]
  treasury_currency-conversion --- treasury_currency-conversion_pages["conversions<br/>conversion record<br/>convert currency<br/>conversion cost<br/>set auto conversion"]:::pages
  treasury_currency-conversion_pages --- treasury_currency-conversion_widgets["best rate today<br/>spread paid<br/>scheduled"]:::widgets
  treasury --- treasury_fraud-payments["<b>fraud-payments</b>"]
  treasury_fraud-payments --- treasury_fraud-payments_pages["flagged payments<br/>flagged payment<br/>review a payment<br/>fraud losses<br/>write a payment rule"]:::pages
  treasury_fraud-payments_pages --- treasury_fraud-payments_widgets["held payments<br/>false declines<br/>loss rate"]:::widgets
  treasury --- treasury_period-close["<b>period-close</b>"]
  treasury_period-close --- treasury_period-close_pages["close checklists<br/>close task<br/>add a close task<br/>close progress<br/>sign off a period"]:::pages
  treasury_period-close_pages --- treasury_period-close_widgets["days to close<br/>blockers<br/>my tasks"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Field-service

Send someone to install, fix or set up.

```mermaid
flowchart LR
  field-service(["<b>field-service</b>"])
  field-service --- field-service_home["<b>home</b>"]
  field-service_home --- field-service_home_pages["service visits<br/>service visit<br/>request a visit<br/>visits overview<br/>reschedule visits"]:::pages
  field-service_home_pages --- field-service_home_widgets["next visit<br/>technician on the way<br/>visit history"]:::widgets
  field-service --- field-service_dispatch["<b>dispatch</b>"]
  field-service_dispatch --- field-service_dispatch_pages["dispatch board<br/>dispatch slot<br/>assign a visit<br/>dispatch load<br/>swap technicians"]:::pages
  field-service_dispatch_pages --- field-service_dispatch_widgets["gaps today<br/>running late<br/>travel time"]:::widgets
  field-service --- field-service_technicians["<b>technicians</b>"]
  field-service_technicians --- field-service_technicians_pages["technicians<br/>technician profile<br/>add a technician<br/>skill coverage<br/>record a certification"]:::pages
  field-service_technicians_pages --- field-service_technicians_widgets["available now<br/>expiring skills<br/>ratings"]:::widgets
  field-service --- field-service_service-catalog["<b>service-catalog</b>"]
  field-service_service-catalog --- field-service_service-catalog_pages["service packages<br/>service package<br/>create a service package<br/>package sales<br/>set visit durations"]:::pages
  field-service_service-catalog_pages --- field-service_service-catalog_widgets["popular service<br/>duration accuracy<br/>add-ons"]:::widgets
  field-service --- field-service_site-surveys["<b>site-surveys</b>"]
  field-service_site-surveys --- field-service_site-surveys_pages["site surveys<br/>site survey<br/>fill in a site survey<br/>survey outcomes<br/>attach site photos"]:::pages
  field-service_site-surveys_pages --- field-service_site-surveys_widgets["surveys pending<br/>access notes<br/>hazards"]:::widgets
  field-service --- field-service_installation-jobs["<b>installation-jobs</b>"]
  field-service_installation-jobs --- field-service_installation-jobs_pages["installations<br/>installation job<br/>plan an installation<br/>first-time fix rate<br/>sign off an installation"]:::pages
  field-service_installation-jobs_pages --- field-service_installation-jobs_widgets["today's installs<br/>missing parts<br/>sign-off pending"]:::widgets
  field-service --- field-service_parts-on-van["<b>parts-on-van</b>"]
  field-service_parts-on-van --- field-service_parts-on-van_pages["van stock<br/>van stock record<br/>restock a van<br/>parts usage<br/>transfer parts"]:::pages
  field-service_parts-on-van_pages --- field-service_parts-on-van_widgets["low on van<br/>parts used<br/>reorder"]:::widgets
  field-service --- field-service_service-contracts["<b>service-contracts</b>"]
  field-service_service-contracts --- field-service_service-contracts_pages["service contracts<br/>service contract<br/>sell a service contract<br/>contract renewals<br/>log an entitlement visit"]:::pages
  field-service_service-contracts_pages --- field-service_service-contracts_widgets["visits left<br/>renewing soon<br/>response target"]:::widgets
  field-service --- field-service_quotes-on-site["<b>quotes-on-site</b>"]
  field-service_quotes-on-site --- field-service_quotes-on-site_pages["on-site quotes<br/>on-site quote<br/>quote on site<br/>upsell value<br/>collect a signature"]:::pages
  field-service_quotes-on-site_pages --- field-service_quotes-on-site_widgets["quotes today<br/>acceptance<br/>follow-ups"]:::widgets
  field-service --- field-service_visit-payments["<b>visit-payments</b>"]
  field-service_visit-payments --- field-service_visit-payments_pages["visit invoices<br/>visit invoice<br/>take payment on site<br/>collection rate<br/>apply a call-out fee"]:::pages
  field-service_visit-payments_pages --- field-service_visit-payments_widgets["unpaid visits<br/>taken today<br/>disputes"]:::widgets
  field-service --- field-service_customer-ratings["<b>customer-ratings</b>"]
  field-service_customer-ratings --- field-service_customer-ratings_pages["visit ratings<br/>visit rating<br/>rate a visit<br/>rating trends<br/>answer a rating"]:::pages
  field-service_customer-ratings_pages --- field-service_customer-ratings_widgets["average score<br/>low ratings<br/>praise"]:::widgets
  field-service --- field-service_remote-help["<b>remote-help</b>"]
  field-service_remote-help --- field-service_remote-help_pages["remote sessions<br/>remote session<br/>start a remote session<br/>remote fix rate<br/>send setup instructions"]:::pages
  field-service_remote-help_pages --- field-service_remote-help_widgets["waiting customers<br/>saved visits<br/>session length"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.

## Records

Look up any record of the market.

```mermaid
flowchart LR
  records(["<b>records</b>"])
  records --- records_people["<b>people</b>"]
  records_people --- records_people_pages["users<br/>user record<br/>addresses<br/>address record<br/>sellers<br/>seller record<br/>companies<br/>company record<br/>clients<br/>client record<br/>partners<br/>partner record<br/>roles<br/>role record"]:::pages
  records --- records_catalog["<b>catalog</b>"]
  records_catalog --- records_catalog_pages["categories<br/>category record<br/>listings<br/>listing record<br/>collections<br/>collection record<br/>media assets<br/>media asset record<br/>guides<br/>guide record<br/>articles<br/>article record<br/>reviews<br/>review record<br/>questions<br/>question record<br/>catalogs<br/>catalog record"]:::pages
  records --- records_sales["<b>sales</b>"]
  records_sales --- records_sales_pages["offers<br/>offer record<br/>orders<br/>order record<br/>bookings<br/>booking record<br/>quotes<br/>quote record<br/>invoices<br/>invoice record<br/>claims<br/>claim record<br/>promotions<br/>promotion record<br/>subscriptions<br/>subscription record<br/>contracts<br/>contract record<br/>price lists<br/>price list record<br/>rate cards<br/>rate card record"]:::pages
  records --- records_money["<b>money</b>"]
  records_money --- records_money_pages["payments<br/>payment record<br/>payouts<br/>payout record<br/>ledger accounts<br/>ledger account record<br/>ledger entries<br/>ledger entry record<br/>bank transactions<br/>bank transaction record<br/>budgets<br/>budget record<br/>covers<br/>cover record<br/>reports<br/>report record"]:::pages
  records --- records_stock["<b>stock</b>"]
  records_stock --- records_stock_pages["items<br/>item record<br/>stock items<br/>stock item record<br/>stock movements<br/>stock movement record<br/>storage places<br/>storage place record<br/>suppliers<br/>supplier record<br/>supplier prices<br/>supplier price record<br/>purchase orders<br/>purchase order record<br/>requisitions<br/>requisition record<br/>recalls<br/>recall record<br/>assets<br/>asset record"]:::pages
  records --- records_logistics["<b>logistics</b>"]
  records_logistics --- records_logistics_pages["shipments<br/>shipment record<br/>vehicles<br/>vehicle record<br/>routes<br/>route record<br/>delivery areas<br/>delivery area record<br/>carriers<br/>carrier record<br/>stores<br/>store record<br/>tills<br/>till record<br/>rentals<br/>rental record<br/>repairs<br/>repair record"]:::pages
  records --- records_auctions["<b>auctions</b>"]
  records_auctions --- records_auctions_pages["auction sales<br/>auction sale record<br/>consignments<br/>consignment record<br/>lots<br/>lot record<br/>bidders<br/>bidder record<br/>bids<br/>bid record<br/>live shows<br/>live show record<br/>venues<br/>venue record<br/>venue events<br/>venue event record<br/>seasons<br/>season record<br/>tickets<br/>ticket record<br/>plans<br/>plan record"]:::pages
  records --- records_outreach["<b>outreach</b>"]
  records_outreach --- records_outreach_pages["campaigns<br/>campaign record<br/>marketing campaigns<br/>marketing campaign record<br/>message templates<br/>message template record<br/>notifications<br/>notification record<br/>conversations<br/>conversation record<br/>segments<br/>segment record<br/>experiments<br/>experiment record<br/>rewards<br/>reward record<br/>goals<br/>goal record"]:::pages
  records --- records_work["<b>work</b>"]
  records_work --- records_work_pages["tasks<br/>task record<br/>shifts<br/>shift record<br/>time entries<br/>time entry record<br/>absences<br/>absence record<br/>trainings<br/>training record<br/>jobs<br/>job record<br/>job applications<br/>job application record<br/>courses<br/>course record<br/>course progresses<br/>course progress record<br/>projects<br/>project record<br/>documents<br/>document record"]:::pages
  records --- records_governance["<b>governance</b>"]
  records_governance --- records_governance_pages["abuse reports<br/>abuse report record<br/>cases<br/>case record<br/>approval rules<br/>approval rule record<br/>business rules<br/>business rule record<br/>policies<br/>policy record<br/>certificates<br/>certificate record<br/>incidents<br/>incident record<br/>forms<br/>form record<br/>form answers<br/>form answer record"]:::pages
  records --- records_technology["<b>technology</b>"]
  records_technology --- records_technology_pages["markets<br/>market record<br/>metrics<br/>metric record<br/>source connections<br/>source connection record<br/>apps<br/>app record<br/>installed apps<br/>installed app record<br/>api keys<br/>api key record<br/>webhooks<br/>webhook record<br/>webhook deliveries<br/>webhook delivery record<br/>api requests<br/>api request record<br/>workflows<br/>workflow record<br/>workflow runs<br/>workflow run record<br/>sync runs<br/>sync run record<br/>releases<br/>release record"]:::pages
  records --- records_explorer["<b>explorer</b>"]
  records_explorer --- records_explorer_widgets["record list<br/>record breakdown"]:::widgets
  classDef pages stroke-width:2px
  classDef widgets stroke-dasharray:4 3
```

Solid boxes are pages, dashed ones are widgets.
