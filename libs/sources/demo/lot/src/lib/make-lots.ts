import type { DemoStart } from '@marketplace/sources/demo/connection';
import {
  type Chance,
  AUCTION_SALES,
  SALE_SUBJECTS,
  photographedOf,
} from '@marketplace/sources/made-up/world';
import type { Lot } from '@marketplace/entities/lot/model';

/** Without what is worked out each time: names that follow from the rest. */
export type LotRecord = Omit<Lot, 'saleName' | 'listingName'>;

const STATES = [
  'It works. One corner has a small chip.',
  'Sturdy, with the marks of a long life.',
  'A little yellow at the edges, otherwise as it was made.',
  'Cleaned last winter. Nothing is missing.',
  'From one household, with a note about where it stood.',
];

/** Lots on the first day, the same ones every time the server starts. */
export function makeLots(
  demo: DemoStart,
  chance: Chance,
): readonly LotRecord[] {
  return count(120, (number) => {
    const sale = (number - 1) % AUCTION_SALES.length;
    const { type, kind } = SALE_SUBJECTS[sale];
    const things = photographedOf(type, kind ? [kind] : undefined);
    const lotNumber = Math.floor((number - 1) / AUCTION_SALES.length) + 1;
    const thing = things[lotNumber % things.length];
    const title = thing.name[demo.world.language];
    const estimate = chance.between(thing.from, thing.to);
    const status = (
      [
        'open',
        'open',
        'draft',
        'draft',
        'draft',
        'sold',
        'settled',
        'unsold',
        'withdrawn',
      ] as const
    )[sale % 9];
    const hasBids =
      status === 'open' || status === 'sold' || status === 'settled';
    return {
      id: `demo:${number}`,
      status,
      number: lotNumber,
      title,
      description: chance.pick(STATES),
      picture: thing.pictures(title)[0],
      saleId: `demo:${sale + 1}`,
      listingId: undefined,
      estimate: demo.money(estimate),
      startingPrice: demo.money(Math.round(estimate * 0.5)),
      reserve: chance.happens(0.4)
        ? demo.money(Math.round(estimate * 0.7))
        : undefined,
      highest: hasBids
        ? demo.money(Math.round(estimate * (0.75 + chance.next() * 0.5)))
        : undefined,
      bids: hasBids ? chance.between(1, 25) : 0,
      closesAt: demo.at(
        status === 'open' || status === 'draft'
          ? chance.between(1, 30)
          : -chance.between(1, 40),
      ),
    };
  });
}

const count = <T>(length: number, make: (number: number) => T): readonly T[] =>
  Array.from({ length }, (_, index) => make(index + 1));
