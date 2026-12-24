# Connections

Written by `npm run map` from [`tools/map/map.json`](../tools/map/map.json).

Areas can't import each other, but they still have to work together. They do so in four ways:

| Way    | Used for                            | Example                                     |
| ------ | ----------------------------------- | ------------------------------------------- |
| Entity | Sharing what a thing _is_           | `orders` and `selling` both show an `order` |
| Widget | Showing another area's piece        | The offer button on the listing page        |
| Action | Asking another area to do something | Adding to the bag                           |
| Topic  | Saying that something happened      | `order.placed`                              |

## A buyer makes an offer

```mermaid
sequenceDiagram
  actor Buyer
  participant Listing as listing/details
  participant Offers as purchase/offers
  participant Notify as core/notifications
  participant Selling as selling/offers-received
  actor Seller
  Buyer->>Listing: opens the listing
  Listing->>Offers: shows the "offer button" widget
  Buyer->>Offers: offers 9,000 euros
  Offers->>Notify: offer.received
  Notify->>Selling: the new offer appears
  Notify-->>Seller: bell and email
  Seller->>Selling: accepts
  Selling->>Notify: offer.accepted
  Notify->>Offers: the offer updates
  Notify-->>Buyer: "Accepted. Pay now"
```

## From payment to a return

```mermaid
sequenceDiagram
  participant Checkout as purchase/checkout
  participant Sales as selling/sales
  participant Shipping as selling/shipping
  participant Delivery as orders/delivery
  participant Returns as orders/returns
  participant Received as selling/returns-received
  participant Refunds as orders/refunds
  Checkout->>Sales: order.placed
  Note over Checkout,Sales: orders/history and account/loyalty listen too
  Shipping->>Delivery: order.shipped
  Returns->>Received: return.requested
  Received->>Refunds: refund.sent
```

Every arrow is a topic that goes through `core/notifications`.

## A seller wants to be seen more

```mermaid
flowchart LR
  search["search/results<br/>counts who was shown, and where"] --> tracking["core/tracking"]
  tracking --> backend[("Backend")]
  backend --> visibility["<b>insights/visibility</b><br/>impressions and search position"]
  backend --> staff["<b>analytics/search-quality</b><br/>the same, for the whole market"]
  visibility -->|"boost.start"| boosts["advertising/boosts"]
  visibility -->|"widget"| inventory["selling/inventory<br/>position next to each listing"]
  staff -->|"widget"| tuning["studio/search-tuning"]
  boosts -->|"sponsored listings"| search
  tuning -->|"ranking"| search
```

## The busiest page

`listing/details` shows widgets from 7 other areas and can start actions in more, without importing any of them.

```mermaid
flowchart LR
  shown["<b>Widgets it shows</b><br/>similar listings, from discovery/recommendations<br/>offer button, from purchase/offers<br/>buy box, from purchase/bag<br/>bid box, from purchase/auctions<br/>deposit, from purchase/payments<br/>contact seller, from communication/messages<br/>monthly cost, from services/finance<br/>transport estimate, from services/transport<br/>variant picker, from listing/variants<br/>size table, from product/sizes<br/>floor plan, from product/drawings<br/>seat map, from product/seating<br/>share of a day, from product/facts<br/>fits mine, from product/compatibility<br/>recall notice, from compliance/recalls"]
  started["<b>Actions it starts</b><br/>bag.add, in purchase/bag<br/>saved.toggle, in discovery/saved<br/>compare.add, in discovery/compare<br/>offer.start, in purchase/offers<br/>message.start, in communication/messages<br/>report.start, in communication/abuse-reports<br/>requisition.start, in business/requisitions<br/>trade-in.start, in repairs/trade-in<br/>quote.start, in product/requests"]
  shown --> page["<b>listing/details</b>"] --> started
```

## Entities

An entity is a thing that several areas talk about. It holds the type, the contract for whoever supplies it, the API calls, a card or label to show it, and sample data for tests.

```mermaid
flowchart LR
  market --> client
  category --> market
  listing --> category
  listing --> seller
  collection --> listing
  booking --> listing
  offer --> listing
  bid --> listing
  order --> listing
  shipment --> order
  payment --> order
  payout --> seller
  invoice --> order
  claim --> order
  campaign --> listing
  campaign --> promotion
  abuse-report --> listing
  case --> conversation
  source-connection --> market
  budget --> company
  item --> category
  supplier-price --> supplier
  supplier-price --> item
  purchase-order --> supplier
  stock-item --> item
  stock-item --> storage-place
  stock-movement --> stock-item
  route --> vehicle
  till --> store
  shift --> store
  ledger-entry --> ledger-account
  requisition --> company
  requisition --> listing
  recall --> item
  repair --> item
  lot --> auction-sale
  lot --> listing
  bidder --> auction-sale
  form-answer --> form
  marketing-campaign --> segment
  job-application --> job
  workflow-run --> workflow
  installed-app --> app
  api-key --> app
  webhook --> app
  webhook-delivery --> webhook
  api-request --> api-key
  course-progress --> course
  venue-event --> venue
  season --> venue
  season --> venue-event
  ticket --> venue-event
  ticket --> season
  asset --> store
  approval-rule --> company
  catalog --> listing
  catalog --> company
  certificate --> company
  certificate --> document
  contract --> company
  contract --> document
  cover --> listing
  experiment --> metric
  goal --> metric
  price-list --> company
  rate-card --> carrier
  rental --> asset
  report --> metric
  subscription --> plan
  sync-run --> source-connection
```

The chart leaves out `user`, `price`, `address`, `media-asset`, which many others use, and entities with no other links.

| Entity               | Used by                                                                                                                                                                                                                                                                                                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `user`               | search, insights, account, communication, community, fleet, customers, compliance, staff, saleroom, marketing, automation, learning, documents, live, venues, studio, analytics, operations, procurement, organization, quoting, recurring, trust-safety, identity, reporting, personalization, rules-engine, rewards, returns-center, rentals, helpdesk, projects, facilities, field-service, records |
| `address`            | search, listing, purchase, account, operations, procurement, organization, fulfilment, returns-center, field-service, records                                                                                                                                                                                                                                                                          |
| `price`              | discovery, search, listing, purchase, insights, earnings, business, venues, studio, contract-pricing, recurring, seller-success, catalog-ops, rules-engine, field-service                                                                                                                                                                                                                              |
| `metric`             | insights, fleet, stores, purchasing, finance, business, company-site, live, analytics, procurement, sourcing, recurring, seller-success, trust-safety, commissions, seller-relations, integrations, identity, reporting, personalization, merchandising, returns-center, cross-border, helpdesk, planning, facilities, sustainability, treasury, records                                               |
| `media-asset`        | search, listing, advertising, community, product-data, content, marketing, company-site, learning, catalog-ops, wholesale, merchandising, quality, records                                                                                                                                                                                                                                             |
| `client`             | platform, records                                                                                                                                                                                                                                                                                                                                                                                      |
| `market`             | studio, analytics, operations, platform, contract-pricing, commissions, seller-relations, cross-border, treasury, records                                                                                                                                                                                                                                                                              |
| `category`           | discovery, search, selling, insights, blocks, studio, analytics, sourcing, seller-success, catalog-ops, commissions, seller-relations, personalization, merchandising, returns-center, cross-border, planning, quality, records                                                                                                                                                                        |
| `seller`             | discovery, listing, selling, advertising, communication, blocks, analytics, operations, seller-success, trust-safety, commissions, seller-relations, records                                                                                                                                                                                                                                           |
| `listing`            | discovery, search, listing, purchase, orders, selling, insights, advertising, services, communication, blocks, product, stores, business, repairs, saleroom, marketing, developers, live, studio, operations, procurement, contract-pricing, seller-success, catalog-ops, trust-safety, commissions, personalization, merchandising, cross-border, sustainability, records                             |
| `collection`         | discovery, blocks, business, merchandising, records                                                                                                                                                                                                                                                                                                                                                    |
| `guide`              | discovery, communication, community, blocks, records                                                                                                                                                                                                                                                                                                                                                   |
| `review`             | listing, selling, blocks, trust-safety, field-service, records                                                                                                                                                                                                                                                                                                                                         |
| `question`           | listing, community, live, records                                                                                                                                                                                                                                                                                                                                                                      |
| `booking`            | listing, purchase, services, product, stores, learning, rentals, facilities, field-service, records                                                                                                                                                                                                                                                                                                    |
| `offer`              | purchase, selling, communication, saleroom, records                                                                                                                                                                                                                                                                                                                                                    |
| `bid`                | purchase, saleroom, sourcing, records                                                                                                                                                                                                                                                                                                                                                                  |
| `order`              | purchase, orders, selling, insights, account, warehouse, stores, customers, business, studio, analytics, operations, procurement, quoting, seller-success, wholesale, integrations, rules-engine, rewards, fulfilment, returns-center, sustainability, field-service, records                                                                                                                          |
| `shipment`           | orders, selling, warehouse, fleet, operations, procurement, recurring, fulfilment, returns-center, shipping-desk, cross-border, quality, sustainability, records                                                                                                                                                                                                                                       |
| `payment`            | purchase, orders, earnings, stores, operations, procurement, recurring, wholesale, commissions, returns-center, cross-border, insurance, rentals, sustainability, treasury, field-service, records                                                                                                                                                                                                     |
| `payout`             | earnings, operations, contract-pricing, quoting, commissions, records                                                                                                                                                                                                                                                                                                                                  |
| `invoice`            | orders, earnings, purchasing, finance, saleroom, platform, procurement, organization, recurring, wholesale, commissions, shipping-desk, treasury, field-service, records                                                                                                                                                                                                                               |
| `claim`              | orders, selling, warehouse, stores, analytics, operations, returns-center, shipping-desk, insurance, rentals, treasury, records                                                                                                                                                                                                                                                                        |
| `promotion`          | discovery, purchase, selling, blocks, customers, marketing, contract-pricing, commissions, personalization, merchandising, records                                                                                                                                                                                                                                                                     |
| `campaign`           | insights, advertising, blocks, seller-relations, personalization, rewards, records                                                                                                                                                                                                                                                                                                                     |
| `conversation`       | search, communication, community, customers, documents, operations, organization, quoting, reporting, helpdesk, field-service, records                                                                                                                                                                                                                                                                 |
| `notification`       | search, insights, communication, studio, integrations, reporting, rules-engine, shipping-desk, insurance, rentals, records                                                                                                                                                                                                                                                                             |
| `abuse-report`       | communication, live, operations, trust-safety, returns-center, insurance, treasury, records                                                                                                                                                                                                                                                                                                            |
| `case`               | communication, purchasing, compliance, operations, seller-success, trust-safety, seller-relations, integrations, rules-engine, fulfilment, helpdesk, projects, quality, records                                                                                                                                                                                                                        |
| `source-connection`  | product-data, marketing, automation, studio, platform, procurement, catalog-ops, integrations, identity, reporting, records                                                                                                                                                                                                                                                                            |
| `quote`              | services, product, repairs, sourcing, quoting, seller-relations, shipping-desk, insurance, field-service, records                                                                                                                                                                                                                                                                                      |
| `task`               | warehouse, fleet, purchasing, product-data, customers, finance, compliance, staff, repairs, content, automation, venues, sourcing, contract-pricing, seller-success, catalog-ops, trust-safety, seller-relations, integrations, identity, fulfilment, returns-center, shipping-desk, cross-border, insurance, rentals, helpdesk, projects, facilities, quality, treasury, field-service, records       |
| `document`           | purchasing, customers, finance, compliance, staff, content, company-site, documents, sourcing, organization, quoting, trust-safety, integrations, reporting, rules-engine, shipping-desk, cross-border, projects, facilities, sustainability, treasury, records                                                                                                                                        |
| `company`            | customers, business, documents, venues, procurement, sourcing, organization, contract-pricing, quoting, catalog-ops, wholesale, trust-safety, seller-relations, integrations, identity, merchandising, rewards, treasury, records                                                                                                                                                                      |
| `budget`             | finance, business, organization, contract-pricing, wholesale, projects, planning, records                                                                                                                                                                                                                                                                                                              |
| `item`               | product-data, compliance, marketing, procurement, contract-pricing, quoting, recurring, catalog-ops, wholesale, merchandising, rewards, fulfilment, returns-center, shipping-desk, cross-border, rentals, planning, quality, sustainability, records                                                                                                                                                   |
| `segment`            | customers, marketing, recurring, seller-relations, personalization, records                                                                                                                                                                                                                                                                                                                            |
| `supplier`           | purchasing, finance, sourcing, fulfilment, returns-center, cross-border, projects, planning, facilities, quality, sustainability, records                                                                                                                                                                                                                                                              |
| `supplier-price`     | purchasing, contract-pricing, records                                                                                                                                                                                                                                                                                                                                                                  |
| `purchase-order`     | warehouse, purchasing, procurement, sourcing, fulfilment, planning, records                                                                                                                                                                                                                                                                                                                            |
| `storage-place`      | warehouse, records                                                                                                                                                                                                                                                                                                                                                                                     |
| `stock-item`         | warehouse, stores, purchasing, repairs, wholesale, fulfilment, returns-center, planning, facilities, field-service, records                                                                                                                                                                                                                                                                            |
| `stock-movement`     | warehouse, quality, records                                                                                                                                                                                                                                                                                                                                                                            |
| `vehicle`            | fleet, field-service, records                                                                                                                                                                                                                                                                                                                                                                          |
| `route`              | fleet, rentals, field-service, records                                                                                                                                                                                                                                                                                                                                                                 |
| `delivery-area`      | fleet, wholesale, shipping-desk, records                                                                                                                                                                                                                                                                                                                                                               |
| `store`              | blocks, stores, company-site, fulfilment, returns-center, planning, facilities, sustainability, records                                                                                                                                                                                                                                                                                                |
| `till`               | stores, records                                                                                                                                                                                                                                                                                                                                                                                        |
| `shift`              | fleet, staff, venues, records                                                                                                                                                                                                                                                                                                                                                                          |
| `time-entry`         | staff, projects, records                                                                                                                                                                                                                                                                                                                                                                               |
| `absence`            | staff, records                                                                                                                                                                                                                                                                                                                                                                                         |
| `training`           | staff, records                                                                                                                                                                                                                                                                                                                                                                                         |
| `ledger-account`     | finance, treasury, records                                                                                                                                                                                                                                                                                                                                                                             |
| `ledger-entry`       | finance, recurring, commissions, rewards, cross-border, insurance, treasury, records                                                                                                                                                                                                                                                                                                                   |
| `bank-transaction`   | finance, commissions, cross-border, treasury, records                                                                                                                                                                                                                                                                                                                                                  |
| `requisition`        | business, procurement, facilities, records                                                                                                                                                                                                                                                                                                                                                             |
| `recall`             | compliance, trust-safety, records                                                                                                                                                                                                                                                                                                                                                                      |
| `repair`             | repairs, records                                                                                                                                                                                                                                                                                                                                                                                       |
| `auction-sale`       | saleroom, sourcing, records                                                                                                                                                                                                                                                                                                                                                                            |
| `consignment`        | saleroom, wholesale, records                                                                                                                                                                                                                                                                                                                                                                           |
| `lot`                | saleroom, records                                                                                                                                                                                                                                                                                                                                                                                      |
| `bidder`             | saleroom, records                                                                                                                                                                                                                                                                                                                                                                                      |
| `article`            | content, marketing, company-site, developers, personalization, helpdesk, projects, records                                                                                                                                                                                                                                                                                                             |
| `message-template`   | content, marketing, seller-relations, personalization, helpdesk, records                                                                                                                                                                                                                                                                                                                               |
| `form`               | content, procurement, sourcing, wholesale, seller-relations, helpdesk, projects, sustainability, field-service, records                                                                                                                                                                                                                                                                                |
| `form-answer`        | content, records                                                                                                                                                                                                                                                                                                                                                                                       |
| `marketing-campaign` | marketing, records                                                                                                                                                                                                                                                                                                                                                                                     |
| `partner`            | marketing, company-site, seller-relations, rewards, cross-border, insurance, treasury, records                                                                                                                                                                                                                                                                                                         |
| `job`                | company-site, records                                                                                                                                                                                                                                                                                                                                                                                  |
| `job-application`    | company-site, records                                                                                                                                                                                                                                                                                                                                                                                  |
| `app`                | developers, integrations, rules-engine, records                                                                                                                                                                                                                                                                                                                                                        |
| `workflow`           | automation, records                                                                                                                                                                                                                                                                                                                                                                                    |
| `workflow-run`       | automation, records                                                                                                                                                                                                                                                                                                                                                                                    |
| `installed-app`      | developers, records                                                                                                                                                                                                                                                                                                                                                                                    |
| `api-key`            | developers, integrations, identity, records                                                                                                                                                                                                                                                                                                                                                            |
| `webhook`            | developers, integrations, records                                                                                                                                                                                                                                                                                                                                                                      |
| `webhook-delivery`   | developers, records                                                                                                                                                                                                                                                                                                                                                                                    |
| `api-request`        | developers, integrations, records                                                                                                                                                                                                                                                                                                                                                                      |
| `course`             | learning, seller-success, records                                                                                                                                                                                                                                                                                                                                                                      |
| `course-progress`    | learning, records                                                                                                                                                                                                                                                                                                                                                                                      |
| `live-show`          | live, records                                                                                                                                                                                                                                                                                                                                                                                          |
| `venue`              | venues, records                                                                                                                                                                                                                                                                                                                                                                                        |
| `venue-event`        | venues, records                                                                                                                                                                                                                                                                                                                                                                                        |
| `season`             | venues, wholesale, merchandising, records                                                                                                                                                                                                                                                                                                                                                              |
| `ticket`             | venues, records                                                                                                                                                                                                                                                                                                                                                                                        |
| `plan`               | recurring, commissions, seller-relations, merchandising, rewards, fulfilment, insurance, planning, facilities, quality, treasury, field-service, records                                                                                                                                                                                                                                               |
| `asset`              | rentals, facilities, records                                                                                                                                                                                                                                                                                                                                                                           |
| `carrier`            | returns-center, shipping-desk, sustainability, records                                                                                                                                                                                                                                                                                                                                                 |
| `approval-rule`      | organization, quoting, rules-engine, treasury, records                                                                                                                                                                                                                                                                                                                                                 |
| `business-rule`      | contract-pricing, quoting, catalog-ops, wholesale, trust-safety, commissions, integrations, identity, personalization, merchandising, rules-engine, rewards, fulfilment, shipping-desk, cross-border, insurance, helpdesk, sustainability, records                                                                                                                                                     |
| `catalog`            | procurement, contract-pricing, wholesale, records                                                                                                                                                                                                                                                                                                                                                      |
| `certificate`        | sourcing, organization, seller-success, catalog-ops, trust-safety, insurance, rentals, quality, sustainability, field-service, records                                                                                                                                                                                                                                                                 |
| `contract`           | procurement, sourcing, contract-pricing, quoting, wholesale, commissions, shipping-desk, cross-border, insurance, rentals, projects, facilities, treasury, field-service, records                                                                                                                                                                                                                      |
| `cover`              | insurance, records                                                                                                                                                                                                                                                                                                                                                                                     |
| `experiment`         | trust-safety, personalization, rules-engine, planning, records                                                                                                                                                                                                                                                                                                                                         |
| `goal`               | sourcing, quoting, seller-success, commissions, seller-relations, reporting, projects, planning, sustainability, records                                                                                                                                                                                                                                                                               |
| `incident`           | integrations, helpdesk, facilities, quality, records                                                                                                                                                                                                                                                                                                                                                   |
| `policy`             | seller-success, trust-safety, identity, reporting, personalization, rewards, returns-center, cross-border, helpdesk, quality, records                                                                                                                                                                                                                                                                  |
| `price-list`         | contract-pricing, quoting, planning, records                                                                                                                                                                                                                                                                                                                                                           |
| `project`            | projects, records                                                                                                                                                                                                                                                                                                                                                                                      |
| `rate-card`          | commissions, shipping-desk, rentals, treasury, records                                                                                                                                                                                                                                                                                                                                                 |
| `release`            | integrations, merchandising, rules-engine, records                                                                                                                                                                                                                                                                                                                                                     |
| `rental`             | rentals, records                                                                                                                                                                                                                                                                                                                                                                                       |
| `report`             | trust-safety, seller-relations, identity, reporting, rules-engine, quality, sustainability, records                                                                                                                                                                                                                                                                                                    |
| `reward`             | rewards, records                                                                                                                                                                                                                                                                                                                                                                                       |
| `role`               | organization, identity, reporting, helpdesk, records                                                                                                                                                                                                                                                                                                                                                   |
| `subscription`       | recurring, records                                                                                                                                                                                                                                                                                                                                                                                     |
| `sync-run`           | catalog-ops, integrations, identity, records                                                                                                                                                                                                                                                                                                                                                           |

## What a change reaches

How many of the 7,613 parts depend on these, directly or through others. The app depends on all of them, so it isn't counted. `nx affected` goes by whole libraries, so it tests more than that.

| Library                                 | Depended on by |
| --------------------------------------- | -------------: |
| `core/api/data-access`                  |          5,059 |
| `core/session/data-access`              |          5,051 |
| `entities/listing/ui`                   |          1,706 |
| `core/reporting/ui`                     |            234 |
| `entities/order/data-access`            |            537 |
| `purchase/bag/data-access`              |              8 |
| `listing/reviews/data-access`           |              8 |
| `listing/reviews/widget-rating-summary` |              1 |

## Every planned connection

### Widgets

| Widget              | Owned by                       | Shown in                 |
| ------------------- | ------------------------------ | ------------------------ |
| sponsored listings  | `advertising/boosts`           | `search/results`         |
| similar listings    | `discovery/recommendations`    | `listing/details`        |
| offer button        | `purchase/offers`              | `listing/details`        |
| buy box             | `purchase/bag`                 | `listing/details`        |
| bid box             | `purchase/auctions`            | `listing/details`        |
| deposit             | `purchase/payments`            | `listing/details`        |
| contact seller      | `communication/messages`       | `listing/details`        |
| monthly cost        | `services/finance`             | `listing/details`        |
| insurance offer     | `services/insurance`           | `purchase/checkout`      |
| transport estimate  | `services/transport`           | `listing/details`        |
| address picker      | `account/addresses`            | `purchase/checkout`      |
| points balance      | `account/loyalty`              | `purchase/checkout`      |
| suggested articles  | `communication/help`           | `orders/claims`          |
| next payout         | `earnings/payouts`             | `selling/overview`       |
| fee estimate        | `earnings/fees`                | `selling/editor`         |
| campaign status     | `advertising/campaigns`        | `selling/overview`       |
| valuation teaser    | `services/valuation`           | `selling/editor`         |
| story strip         | `community/stories`            | `discovery/landing`      |
| expert answer       | `community/experts`            | `listing/questions`      |
| risk score          | `operations/fraud`             | `operations/order-admin` |
| metric tile         | `analytics/health`             | `studio/markets`         |
| widget score        | `analytics/widget-performance` | `studio/layouts`         |
| zero-result rate    | `analytics/search-quality`     | `studio/search-tuning`   |
| complaint rate      | `analytics/service-quality`    | `operations/disputes`    |
| what changed        | `insights/summary`             | `selling/overview`       |
| search position     | `insights/visibility`          | `selling/inventory`      |
| missed searches     | `insights/search-terms`        | `selling/editor`         |
| ad contribution     | `insights/ad-impact`           | `advertising/reports`    |
| search bar          | `search/query`                 | `discovery/landing`      |
| new matches         | `search/saved-searches`        | `discovery/landing`      |
| collection carousel | `discovery/collections`        | `discovery/landing`      |
| variant picker      | `listing/variants`             | `listing/details`        |
| rating summary      | `listing/reviews`              | `listing/sellers`        |
| voucher field       | `purchase/vouchers`            | `purchase/checkout`      |
| delivery estimate   | `orders/delivery`              | `orders/overview`        |
| source health       | `studio/sources`               | `studio/publishing`      |
| display ad          | `blocks/ads`                   | `discovery/landing`      |
| native ad           | `blocks/ads`                   | `search/results`         |
| listing carousel    | `blocks/listings`              | `discovery/landing`      |
| size table          | `product/sizes`                | `listing/details`        |
| floor plan          | `product/drawings`             | `listing/details`        |
| seat map            | `product/seating`              | `listing/details`        |
| share of a day      | `product/facts`                | `listing/details`        |
| fits mine           | `product/compatibility`        | `listing/details`        |
| your price          | `business/agreed-prices`       | `listing/pricing`        |
| stock in stores     | `stores/store-stock`           | `listing/availability`   |
| recall notice       | `compliance/recalls`           | `listing/details`        |
| live sale           | `saleroom/live`                | `purchase/auctions`      |
| next stop           | `fleet/my-tour`                | `orders/delivery`        |
| my next shift       | `staff/today`                  | `account/profile`        |
| live now            | `live/home`                    | `discovery/landing`      |
| running contest     | `marketing/contests`           | `discovery/landing`      |
| continue learning   | `learning/home`                | `selling/overview`       |
| papers to sign      | `documents/home`               | `account/profile`        |

### Actions

| Action             | Started in                | Handled by                    |
| ------------------ | ------------------------- | ----------------------------- |
| bag.add            | `listing/details`         | `purchase/bag`                |
| bag.add            | `discovery/deals`         | `purchase/bag`                |
| saved.toggle       | `listing/details`         | `discovery/saved`             |
| saved.toggle       | `search/results`          | `discovery/saved`             |
| compare.add        | `listing/details`         | `discovery/compare`           |
| offer.start        | `listing/details`         | `purchase/offers`             |
| checkout.start     | `purchase/offers`         | `purchase/checkout`           |
| message.open       | `communication/inbox`     | `communication/messages`      |
| checkout.start     | `communication/messages`  | `purchase/checkout`           |
| message.start      | `listing/details`         | `communication/messages`      |
| message.start      | `listing/sellers`         | `communication/messages`      |
| message.start      | `orders/history`          | `communication/messages`      |
| message.start      | `selling/sales`           | `communication/messages`      |
| report.start       | `listing/details`         | `communication/abuse-reports` |
| report.start       | `community/forums`        | `communication/abuse-reports` |
| return.start       | `communication/assistant` | `orders/returns`              |
| sign-in.start      | `purchase/auctions`       | `account/access`              |
| sign-in.start      | `purchase/checkout`       | `account/access`              |
| sign-in.start      | `discovery/saved`         | `account/access`              |
| boost.start        | `selling/inventory`       | `advertising/boosts`          |
| review.write       | `orders/history`          | `listing/reviews`             |
| insurance.quote    | `orders/handover`         | `services/insurance`          |
| transport.quote    | `purchase/checkout`       | `services/transport`          |
| valuation.start    | `selling/editor`          | `services/valuation`          |
| boost.start        | `insights/visibility`     | `advertising/boosts`          |
| repricing.start    | `insights/benchmarks`     | `selling/repricing`           |
| sign-in.start      | `purchase/offers`         | `account/access`              |
| sign-in.start      | `listing/questions`       | `account/access`              |
| identity.confirm   | `earnings/payouts`        | `account/access`              |
| company.switch     | `selling/overview`        | `account/access`              |
| checkout.start     | `purchase/bag`            | `purchase/checkout`           |
| checkout.start     | `purchase/auctions`       | `purchase/checkout`           |
| checkout.start     | `purchase/reservations`   | `purchase/checkout`           |
| bag.add            | `blocks/ads`              | `purchase/bag`                |
| bag.add            | `business/order-lists`    | `purchase/bag`                |
| bag.add            | `business/quick-order`    | `purchase/bag`                |
| requisition.start  | `listing/details`         | `business/requisitions`       |
| message.start      | `customers/timelines`     | `communication/messages`      |
| trade-in.start     | `listing/details`         | `repairs/trade-in`            |
| consignment.start  | `selling/onboarding`      | `saleroom/consignments`       |
| absentee-bid.start | `purchase/auctions`       | `saleroom/absentee-bids`      |
| task.start         | `compliance/audits`       | `staff/tasks`                 |
| quote.start        | `listing/details`         | `product/requests`            |
| requisition.start  | `product/requests`        | `business/requisitions`       |
| bag.add            | `live/room`               | `purchase/bag`                |
| media.pick         | `marketing/campaigns`     | `content/media`               |
| widget.pick        | `content/page-builder`    | `studio/widget-library`       |
| sign.start         | `purchase/contracts`      | `documents/signing`           |

### Topics

| Topic                    | Pushed by                       | Listened to by                  |
| ------------------------ | ------------------------------- | ------------------------------- |
| bag.item-added           | `purchase/bag`                  | `discovery/recommendations`     |
| offer.received           | `purchase/offers`               | `selling/offers-received`       |
| offer.accepted           | `selling/offers-received`       | `purchase/offers`               |
| auction.outbid           | `purchase/auctions`             | `communication/inbox`           |
| order.placed             | `purchase/checkout`             | `orders/history`                |
| order.placed             | `purchase/checkout`             | `selling/sales`                 |
| order.placed             | `purchase/checkout`             | `account/loyalty`               |
| order.shipped            | `selling/shipping`              | `orders/delivery`               |
| order.cancelled          | `orders/cancellations`          | `selling/sales`                 |
| return.requested         | `orders/returns`                | `selling/returns-received`      |
| refund.sent              | `selling/returns-received`      | `orders/refunds`                |
| claim.opened             | `orders/claims`                 | `operations/disputes`           |
| claim.resolved           | `operations/disputes`           | `orders/claims`                 |
| payout.sent              | `operations/payment-admin`      | `earnings/payouts`              |
| listing.published        | `selling/editor`                | `search/saved-searches`         |
| listing.price-dropped    | `selling/repricing`             | `listing/pricing`               |
| listing.reported         | `communication/abuse-reports`   | `operations/reported`           |
| listing.blocked          | `operations/moderation`         | `selling/inventory`             |
| case.opened              | `communication/cases`           | `operations/support-desk`       |
| case.answered            | `operations/support-desk`       | `communication/cases`           |
| identity.submitted       | `account/verification`          | `operations/verification-queue` |
| identity.approved        | `operations/verification-queue` | `account/verification`          |
| review.posted            | `listing/reviews`               | `selling/reputation`            |
| message.received         | `communication/messages`        | `communication/inbox`           |
| question.asked           | `listing/questions`             | `communication/inbox`           |
| market.published         | `studio/publishing`             | `operations/audit`              |
| market.announcement      | `studio/broadcasts`             | `communication/announcements`   |
| campaign.budget-spent    | `advertising/budgets`           | `communication/inbox`           |
| insight.triggered        | `insights/alerts`               | `communication/inbox`           |
| search.new-match         | `search/saved-searches`         | `communication/inbox`           |
| wanted.posted            | `search/wanted`                 | `selling/overview`              |
| session.new-device       | `account/security`              | `communication/inbox`           |
| role.changed             | `operations/roles`              | `operations/audit`              |
| role.changed             | `selling/team`                  | `communication/inbox`           |
| support-access.requested | `operations/support-access`     | `communication/inbox`           |
| support-access.started   | `operations/support-access`     | `operations/audit`              |
| source.failed            | `studio/sources`                | `communication/inbox`           |
| import.finished          | `studio/imports`                | `operations/moderation`         |
| module.switched          | `studio/modules`                | `operations/audit`              |
| goods.received           | `warehouse/receiving`           | `purchasing/purchase-orders`    |
| order.packed             | `warehouse/packing`             | `orders/delivery`               |
| order.placed             | `purchase/checkout`             | `warehouse/picking`             |
| return.checked           | `warehouse/returned-goods`      | `orders/refunds`                |
| parcel.delivered         | `fleet/my-tour`                 | `orders/delivery`               |
| delivery.failed          | `fleet/my-tour`                 | `fleet/failed-deliveries`       |
| stock.low                | `warehouse/stock`               | `purchasing/reordering`         |
| purchase.approved        | `purchasing/approvals`          | `purchasing/purchase-orders`    |
| bill.checked             | `purchasing/supplier-bills`     | `finance/payables`              |
| till.closed              | `stores/tills`                  | `finance/ledger`                |
| budget.exceeded          | `finance/budgets`               | `purchasing/approvals`          |
| item.approved            | `product-data/approvals`        | `selling/inventory`             |
| recall.started           | `compliance/recalls`            | `communication/inbox`           |
| recall.started           | `compliance/recalls`            | `warehouse/stock`               |
| requisition.approved     | `business/approvals`            | `business/requisitions`         |
| task.assigned            | `staff/tasks`                   | `communication/inbox`           |
| shift.offered            | `staff/swaps`                   | `communication/inbox`           |
| repair.finished          | `repairs/jobs`                  | `communication/inbox`           |
| lot.sold                 | `saleroom/live`                 | `saleroom/settlement`           |
| sale.settled             | `saleroom/settlement`           | `finance/receivables`           |
| goodwill.offered         | `customers/goodwill`            | `communication/inbox`           |
| article.published        | `content/articles`              | `communication/inbox`           |
| content.approved         | `content/approvals`             | `content/articles`              |
| form.answered            | `content/forms`                 | `automation/workflows`          |
| campaign.started         | `marketing/campaigns`           | `discovery/deals`               |
| contest.won              | `marketing/contests`            | `communication/inbox`           |
| application.received     | `company-site/careers`          | `company-site/applications`     |
| webhook.failed           | `developers/webhooks`           | `communication/inbox`           |
| approval.requested       | `automation/approvals`          | `communication/inbox`           |
| order.placed             | `purchase/checkout`             | `automation/workflows`          |
| course.finished          | `learning/exams`                | `learning/certificates`         |
| document.signed          | `documents/signing`             | `documents/contracts`           |
| show.started             | `live/control-room`             | `communication/inbox`           |
| order.placed             | `purchase/checkout`             | `venues/entry`                  |

These are examples to build against, not a limit. Layouts can place any widget anywhere.
