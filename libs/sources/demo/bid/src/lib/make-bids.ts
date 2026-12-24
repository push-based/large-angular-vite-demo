import type { DemoStart } from '@marketplace/sources/demo/connection';
import { type Chance } from '@marketplace/sources/made-up/world';
import type { Bid } from '@marketplace/entities/bid/model';

/** Without what is worked out each time: names that follow from the rest. */
export type BidRecord = Omit<Bid, 'listingName' | 'bidderName'>;

/** Bids on the first day, the same ones every time the server starts. */
export function makeBids(
  demo: DemoStart,
  chance: Chance,
): readonly BidRecord[] {
  const auctions = demo.world.listings.filter(
    ({ saleMode }) => saleMode === 'auction',
  );
  const listings = (auctions.length ? auctions : demo.world.listings).slice(
    0,
    28,
  );
  // Five on each, every one higher and later than the one before.
  return listings.flatMap(({ id: listingId, price }, index) => {
    const endsAt = demo.auctionEnd(listingId);
    return count(5, (step) => {
      const position = 6 - step;
      const amount = Math.max(
        1,
        Math.round(price.amount * (0.6 + step * 0.08)),
      );
      return {
        id: `demo:${index * 5 + step}`,
        status: position === 1 ? ('leading' as const) : ('outbid' as const),
        listingId,
        bidderId: demo.world.somebody(chance).id,
        amount: demo.money(amount),
        maximum:
          position === 1 && chance.happens(0.4)
            ? demo.money(Math.ceil(amount * 1.2))
            : undefined,
        automatic: chance.happens(0.2),
        position,
        placedAt: demo.at(-position * 0.9 - chance.next() * 0.5),
        endsAt,
      };
    });
  });
}

const count = <T>(length: number, make: (number: number) => T): readonly T[] =>
  Array.from({ length }, (_, index) => make(index + 1));
