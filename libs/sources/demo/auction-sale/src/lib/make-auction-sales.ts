import type { DemoStart } from '@marketplace/sources/demo/connection';
import {
  type Chance,
  AUCTION_SALES,
  SALE_SUBJECTS,
  draw,
} from '@marketplace/sources/made-up/world';
import type { AuctionSale } from '@marketplace/entities/auction-sale/model';

/** Auctions on the first day, the same ones every time the server starts. */
export function makeAuctionSales(
  demo: DemoStart,
  chance: Chance,
): readonly AuctionSale[] {
  return AUCTION_SALES.map((name, index) => {
    const status = (
      [
        'open',
        'open',
        'planned',
        'planned',
        'planned',
        'closed',
        'settled',
        'settled',
        'cancelled',
      ] as const
    )[index % 9];
    const starts =
      status === 'planned'
        ? 5 + index * 3
        : status === 'open'
          ? -2
          : -20 - index * 5;
    return {
      id: `demo:${index + 1}`,
      status,
      name,
      about:
        'Pieces from several houses, all looked at by us before they were taken in.',
      cover: draw({
        motif: 'box',
        subject: SALE_SUBJECTS[index],
        hue: index * 5 + 1,
        alt: name,
      }),
      kind: chance.pick(['online', 'room', 'both'] as const),
      city: chance.pick(['Eastmere', 'Northfield', 'Port Alder', 'Lindenau']),
      startsAt: demo.at(starts),
      endsAt: demo.at(starts + 7),
      premium: chance.between(10, 22),
      lots: chance.between(12, 90),
      total: demo.money(
        status === 'closed' || status === 'settled'
          ? chance.between(2_000, 60_000)
          : 0,
      ),
    };
  });
}
