import {
  type Bid,
  highestBid,
  lowestNextBid,
} from '@marketplace/entities/bid/model';
import {
  type Listing,
  isAuctionRunning,
} from '@marketplace/entities/listing/model';
import type { OpenMarket } from '@marketplace/server/open-market';
import type { Stage } from './stage';

/** So long after the last look, nobody is on the page any more. */
const STILL_THERE = 10 * 60_000;
/** Enough to see that it happens. Nobody should find the shelf empty. */
const SALES = 2;
const LEAVE = 2;

interface Interest {
  seen: number;
  /** What the others would pay at most. Somebody who tries the demo can win. */
  readonly most: number;
  sales: number;
}

/**
 * The others who want the same thing: they bid at an auction, or buy one of
 * several. Only while somebody looks, so a market doesn't change by itself.
 */
export class OthersLooking {
  private readonly interests = new Map<string, Interest>();

  constructor(private readonly stage: Stage) {}

  async seen(market: OpenMarket, listingId: string): Promise<void> {
    const key = keyOf(market, listingId);
    const known = this.interests.get(key);
    if (known) known.seen = Date.now();
    if (this.stage.isPlanned(key)) return;
    const listing = await listingOf(market, listingId);
    if (!listing || !isWanted(listing)) return;
    // The limit stays, or a lot that many look at would cost more every time.
    if (!known) {
      this.interests.set(key, {
        seen: Date.now(),
        most: listing.price.amount * this.stage.between(1.25, 1.7),
        sales: 0,
      });
    }
    this.plan(market, listing, [8, 14]);
  }

  /** They answer a real bid sooner than they would have bid themselves. */
  async bidAgainst(market: OpenMarket, listingId: string): Promise<void> {
    await this.seen(market, listingId);
    const listing = await listingOf(market, listingId);
    if (listing) this.plan(market, listing, [5, 10]);
  }

  /** Where nobody looks at one lot, somebody bids for another one. */
  async bidSomewhere(market: OpenMarket): Promise<void> {
    const all = (await market.data.all('listing')) as readonly unknown[];
    const lots = (all as readonly Listing[]).filter((one) =>
      isAuctionRunning(one),
    );
    // The first ones are those that others bid for before.
    const lot = this.stage.pick(lots.slice(0, 20));
    if (lot) await this.seen(market, lot.id);
  }

  private plan(
    market: OpenMarket,
    { id, saleMode }: Listing,
    [soonest, latest]: readonly [number, number],
  ): void {
    this.stage.later(
      keyOf(market, id),
      this.stage.between(soonest, latest),
      () =>
        saleMode === 'auction' ? this.bid(market, id) : this.buy(market, id),
    );
  }

  private async bid(market: OpenMarket, listingId: string): Promise<void> {
    const [interest, listing] = await this.stillWanted(market, listingId);
    if (!interest || !listing || !isAuctionRunning(listing)) return;
    const bids = await market.data.all('bid', { filters: { listingId } });
    const leading = highestBid(bids as readonly unknown[] as readonly Bid[]);
    const amount = leading
      ? lowestNextBid(higherOf(leading.amount, listing.price))
      : listing.price;
    if (amount.amount > interest.most) return;
    const bidder = await this.stage.somebody(market, [
      leading?.bidderId,
      await ownerOf(market, listing),
    ]);
    if (!bidder) return;
    await this.stage.create(
      market,
      'bid',
      { listingId, bidderId: bidder.id, amount },
      bidder,
    );
    this.plan(market, listing, [12, 30]);
  }

  private async buy(market: OpenMarket, listingId: string): Promise<void> {
    const [interest, listing] = await this.stillWanted(market, listingId);
    if (!interest || !listing || !isWanted(listing)) return;
    if (interest.sales >= SALES) return;
    const buyer = await this.stage.somebody(market, [
      await ownerOf(market, listing),
    ]);
    if (!buyer) return;
    const [address] = await market.data.all('address', {
      filters: { userId: buyer.id },
    });
    const { title, price, pictures, sellerId } = listing;
    const picture = pictures[0];
    await this.stage.create(
      market,
      'order',
      {
        buyerId: buyer.id,
        sellerId,
        addressId: address?.id ?? '',
        deliveryMode: 'parcel',
        lines: [{ listingId, listingName: title, quantity: 1, price, picture }],
      },
      buyer,
    );
    interest.sales++;
    this.plan(market, listing, [35, 80]);
  }

  private async stillWanted(market: OpenMarket, listingId: string) {
    const interest = this.interests.get(keyOf(market, listingId));
    const isWatched =
      interest &&
      Date.now() - interest.seen < STILL_THERE &&
      this.stage.hub.isAnybodyIn(market.configuration.market);
    if (!isWatched) return [] as const;
    return [interest, await listingOf(market, listingId)] as const;
  }
}

function isWanted(listing: Listing): boolean {
  const { saleMode, status, per, quantity } = listing;
  if (saleMode === 'auction') return isAuctionRunning(listing);
  return (
    ['fixed-price', 'offers'].includes(saleMode) &&
    status === 'live' &&
    per === 'once' &&
    quantity > LEAVE
  );
}

const higherOf = <T extends { readonly amount: number }>(one: T, other: T) =>
  one.amount >= other.amount ? one : other;

function keyOf(market: OpenMarket, listingId: string): string {
  return `${market.configuration.market} wants ${listingId}`;
}

export async function listingOf(
  market: OpenMarket,
  id: unknown,
): Promise<Listing | undefined> {
  if (typeof id !== 'string') return undefined;
  const [found] = await market.data.find('listing', [id]);
  return found as unknown as Listing | undefined;
}

/** Nobody bids for what they sell. */
export async function ownerOf(
  market: OpenMarket,
  { sellerId }: Pick<Listing, 'sellerId'>,
): Promise<unknown> {
  const [seller] = await market.data.find('seller', [sellerId]);
  return seller?.['userId'];
}
