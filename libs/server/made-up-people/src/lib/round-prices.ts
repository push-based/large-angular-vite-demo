import type { Money } from '@marketplace/toolkit/money';

/** People say 45, 120 or 1,300, and never 43.17. */
export function roundPrice({ amount, currency }: Money): Money {
  const step = amount < 50 ? 1 : amount < 500 ? 5 : amount < 5000 ? 50 : 100;
  return { amount: Math.max(1, Math.round(amount / step) * step), currency };
}
