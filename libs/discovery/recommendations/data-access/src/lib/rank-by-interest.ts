import type { Listing } from '@marketplace/entities/listing/model';

/** How much of what somebody looked at counts. Older things say little about today. */
const LATELY = 8;
/** Each one before counts this much less than the one after it. */
const FADES = 0.8;

/**
 * Puts first what is most like the things somebody looked at lately, and leaves
 * those out. No kind of thing gets more than half of the places while there are
 * others, so that one look at a lamp doesn't fill the page with lamps.
 *
 * @param seen the last one first
 */
export function rankByInterest(
  candidates: readonly Listing[],
  seen: readonly Listing[],
  count: number,
): readonly Listing[] {
  const known = new Set(seen.map(({ id }) => id));
  const lately = seen.slice(0, LATELY);
  const ranked = candidates
    .filter(({ id }) => !known.has(id))
    .map((listing) => ({
      listing,
      fits: lately.reduce(
        (sum, one, index) => sum + likeness(listing, one) * FADES ** index,
        0,
      ),
    }))
    .sort((a, b) => b.fits - a.fits)
    .map(({ listing }) => listing);
  return mixed(ranked, count);
}

/** From 0 for something else altogether to about 10 for nearly the same. */
export function likeness(one: Listing, other: Listing): number {
  if (one.type !== other.type) return 0;
  return (
    1 +
    (one.categoryId === other.categoryId ? 3 : 0) +
    Math.min(3, saidAlike(one, other)) +
    2 * priceAlike(one, other) +
    (one.sellerId === other.sellerId ? 0.5 : 0)
  );
}

/** How many of its words about itself are the same: the colour, the brand, the material. */
function saidAlike(one: Listing, other: Listing): number {
  return Object.entries(one.attributes).filter(([name, value]) => {
    const theirs = other.attributes[name];
    if (typeof value === 'string') return value !== '' && value === theirs;
    return (
      Array.isArray(value) &&
      Array.isArray(theirs) &&
      value.some((word) => typeof word === 'string' && theirs.includes(word))
    );
  }).length;
}

/** 1 for the same price, 0 for twice as much or more. */
function priceAlike({ price: one }: Listing, { price: other }: Listing) {
  if (one.currency !== other.currency || !one.amount || !other.amount) return 0;
  const [less, more] = [one.amount, other.amount].sort((a, b) => a - b);
  return Math.max(0, 2 - more / less);
}

function mixed(ranked: readonly Listing[], count: number): readonly Listing[] {
  const most = Math.ceil(count / 2);
  const taken = new Map<string, number>();
  const first: Listing[] = [];
  const later: Listing[] = [];
  for (const listing of ranked) {
    const already = taken.get(listing.categoryId) ?? 0;
    (already < most ? first : later).push(listing);
    taken.set(listing.categoryId, already + 1);
  }
  return [...first, ...later].slice(0, count);
}
