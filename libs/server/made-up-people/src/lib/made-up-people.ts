import type { EntityChange } from '@marketplace/server/entities';
import type { OpenMarket } from '@marketplace/server/open-market';
import { Customers } from './customers';
import { OthersLooking } from './others-looking';
import { PeopleAtHome } from './people-at-home';
import { Stage, type StageOptions } from './stage';

/** How often they look whether somebody is there, in milliseconds. */
const EVERY = 10_000;

export interface MadeUpPeopleOptions extends StageOptions {
  readonly markets: ReadonlyMap<string, OpenMarket>;
}

/**
 * The rest of the market, for a demo where one person tries everything: others
 * bid, buy and make offers, and whoever is written to answers. They do it the
 * way a visitor would, so everything behind it is real. Without somebody who
 * looks, nothing happens.
 */
export class MadeUpPeople {
  private readonly stage: Stage;
  private readonly others: OthersLooking;
  private readonly atHome: PeopleAtHome;
  private readonly customers: Customers;

  constructor(private readonly options: MadeUpPeopleOptions) {
    this.stage = new Stage(options);
    this.others = new OthersLooking(this.stage);
    this.atHome = new PeopleAtHome(this.stage);
    this.customers = new Customers(this.stage);
  }

  /** @returns what sends them home again */
  start(): () => void {
    const timer = setInterval(() => {
      for (const market of this.options.markets.values()) {
        if (!this.stage.hub.isAnybodyIn(market.configuration.market)) continue;
        this.try(this.customers.visit(market), 'visiting a seller');
        if (market.configuration.modules.includes('purchase/auctions')) {
          this.try(this.others.bidSomewhere(market), 'bidding somewhere');
        }
      }
    }, EVERY);
    timer.unref();
    return () => {
      clearInterval(timer);
      this.stage.forgetPlans();
    };
  }

  /** Somebody opened this listing. */
  seen(marketName: string, listingId: string): void {
    const market = this.options.markets.get(marketName);
    if (market) this.try(this.others.seen(market, listingId), 'looking too');
  }

  /** What somebody did. What they did themselves is no news to them. */
  hear(change: EntityChange): void {
    if (this.stage.didIt(change)) return;
    const { kind, market, item, before } = change;
    if (kind === 'conversation') {
      this.try(this.atHome.hearMessage(change), 'answering a message');
    } else if (kind === 'offer') {
      this.try(this.atHome.hearOffer(change), 'answering an offer');
    } else if (kind === 'bid' && !before) {
      const listingId = String(item['listingId']);
      this.try(this.others.bidAgainst(market, listingId), 'bidding against');
    }
  }

  private try(work: Promise<void>, what: string): void {
    work.catch((error: unknown) => this.options.report(error, what));
  }
}
