import type { Listing } from '@marketplace/entities/listing/model';
import type { Item, OpenMarket } from '@marketplace/server/open-market';
import { roundPrice } from './round-prices';
import type { Stage } from './stage';
import { type Language } from './understand';
import { BUYER_ASKS, fill } from './words';

/** After that, whoever tries the demo has seen how it works. */
const VISITS = 4;
const OFFER_STANDS = 3 * 86_400_000;

/** They come by while a seller is signed in: one has a question, the next one makes an offer. */
export class Customers {
  private readonly visits = new Map<string, number>();

  constructor(private readonly stage: Stage) {}

  async visit(market: OpenMarket): Promise<void> {
    const { market: name } = market.configuration;
    for (const personId of this.stage.hub.peopleIn(name)) {
      const key = `customers of ${personId} in ${name}`;
      const visits = this.visits.get(key) ?? 0;
      if (visits >= VISITS || this.stage.isPlanned(key)) continue;
      const [seller] = await market.data.all('seller', {
        filters: { userId: personId },
      });
      if (!seller) {
        this.visits.set(key, VISITS);
        continue;
      }
      const [soonest, latest] = visits ? [70, 140] : [20, 35];
      this.stage.later(key, this.stage.between(soonest, latest), async () => {
        if (!this.stage.hub.countFor(personId, name)) return;
        this.visits.set(key, visits + 1);
        await this.come(market, seller, visits);
      });
    }
  }

  private async come(
    market: OpenMarket,
    seller: Item,
    visit: number,
  ): Promise<void> {
    const customer = await this.stage.somebody(market, [seller['userId']]);
    const listings = (await market.data.all('listing', {
      filters: { sellerId: seller.id, status: 'live' },
    })) as readonly unknown[] as readonly Listing[];
    if (!customer) return;
    const negotiable = listings.filter(({ saleMode }) => saleMode === 'offers');
    const wanted =
      visit % 2 ? this.stage.pick(negotiable) : this.stage.pick(listings);
    if (!wanted) return;
    if (visit % 2) await this.offer(market, seller, customer, wanted);
    else await this.ask(market, seller, customer, wanted, visit);
  }

  private async ask(
    market: OpenMarket,
    seller: Item,
    customer: Item,
    listing: Listing,
    visit: number,
  ): Promise<void> {
    const language = market.configuration.language as Language;
    const question = BUYER_ASKS[visit % BUYER_ASKS.length];
    const authorName = String(customer['name']);
    await this.stage.create(
      market,
      'conversation',
      {
        subject: listing.title,
        kind: 'private',
        startedById: customer.id,
        withId: seller['userId'],
        listingId: listing.id,
        unread: 1,
        messages: [
          {
            id: '1',
            authorId: customer.id,
            authorName,
            text: fill(question, question[language] ? language : 'en'),
            sentAt: new Date().toISOString(),
          },
        ],
      },
      customer,
    );
  }

  private async offer(
    market: OpenMarket,
    seller: Item,
    customer: Item,
    { id, price }: Listing,
  ): Promise<void> {
    const share = this.stage.between(0.7, 0.9);
    await this.stage.create(
      market,
      'offer',
      {
        listingId: id,
        buyerId: customer.id,
        sellerId: seller.id,
        amount: roundPrice({ ...price, amount: price.amount * share }),
        expiresAt: new Date(Date.now() + OFFER_STANDS).toISOString(),
      },
      customer,
    );
  }
}
