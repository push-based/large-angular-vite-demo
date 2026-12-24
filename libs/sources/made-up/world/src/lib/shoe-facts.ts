import type { Money } from '@marketplace/toolkit/money';
import type { Chance } from './chance';

/** What is left of the tread in millimetres, how much the foam gave in, and the share of the first price people still pay. */
const WEAR: readonly (readonly [
  condition: RegExp,
  tread: readonly [number, number],
  foam: readonly [number, number],
  worth: readonly [number, number],
])[] = [
  [/new|neu|nuev/i, [50, 50], [0, 0], [85, 135]],
  [/once|einmal|vez/i, [46, 49], [1, 4], [70, 95]],
  [/./, [18, 40], [12, 38], [35, 65]],
];

/**
 * What was measured on a sneaker, so that it fits its condition: nothing is
 * missing from a new pair, and a worn one costs less than it did in the shop.
 * Only for what somebody filled in, and only where its condition is known.
 */
export function agreeingFacts(
  attributes: Readonly<Record<string, unknown>>,
  price: Money,
  today: Date,
  chance: Chance,
): Readonly<Record<string, unknown>> {
  const { condition } = attributes;
  if (typeof condition !== 'string') return {};
  const [, tread, foam, worth] =
    WEAR.find(([words]) => words.test(condition)) ?? WEAR[2];
  const facts: Readonly<Record<string, unknown>> = {
    tread: { value: chance.between(...tread) / 10, unit: 'mm' },
    'foam-pressed': chance.between(...foam),
    released: today.getUTCFullYear() - chance.between(0, 6),
    'retail-price': {
      ...price,
      amount:
        Math.round((price.amount * 100) / chance.between(...worth) / 5) * 5,
    },
  };
  return Object.fromEntries(
    Object.entries(facts).filter(([name]) => attributes[name] !== undefined),
  );
}
