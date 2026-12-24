import { AttributeValues, rowsIn } from '@marketplace/core/catalog/util';
import type { Money } from '@marketplace/toolkit/money';
import type { Listing } from './listing';
import type { ChosenVariant } from './listing-choice';

/** One version somebody can buy. */
export interface ListingVariant {
  readonly id: string;
  readonly options: ChosenVariant;
  readonly left: number;
  readonly isAvailable: boolean;
  /** Which of the listing's pictures shows it, from 0. */
  readonly image?: number;
  /** When it isn't the price of the listing. */
  readonly price?: Money;
  /** By value: the colour to show for it, when it has one. */
  readonly colors: Readonly<Record<string, string>>;
}

const COLOR = /\s*(#[\da-f]{6})$/i;

/**
 * The sizes, colours and versions of a listing. Each is one text in its
 * attributes: `Colour=Moss #6b7d4f; Size=M | 4 | 1 | 89`, which is what it is,
 * how many are left, its picture and its price. The last two can be missing.
 */
export function listingVariants({
  attributes,
  price,
}: {
  readonly attributes: AttributeValues;
  readonly price: Money;
}): readonly ListingVariant[] {
  return rowsIn(attributes['variants']).map(
    ([told = '', left = '0', picture = '', amount = '']) => {
      const pairs = told
        .split(';')
        .map((pair) => pair.split('=').map((part) => part.trim()));
      const nameOf = (value = '') => value.replace(COLOR, '');
      const options = Object.fromEntries(
        pairs.map(([name, value]) => [name, nameOf(value)]),
      );
      return {
        id: Object.values(options).join('-').toLowerCase().replaceAll(' ', '-'),
        options,
        left: Number(left),
        isAvailable: Number(left) > 0,
        ...(picture && { image: Number(picture) - 1 }),
        ...(amount && { price: { ...price, amount: Number(amount) } }),
        colors: Object.fromEntries(
          pairs.flatMap(([, value = '']) => {
            const color = COLOR.exec(value)?.[1];
            return color ? [[nameOf(value), color]] : [];
          }),
        ),
      };
    },
  );
}

/**
 * The version somebody gets: what they chose, completed where they left
 * something open, or the first one that can be bought. Where all are sold out it
 * is the first one. Every widget asks this, so all of them show the same one
 * before anybody chose.
 */
export function chosenVariant(
  listing: Listing | undefined,
  chosen: ChosenVariant = {},
): ListingVariant | undefined {
  const variants = listing ? listingVariants(listing) : [];
  const wanted = Object.entries(chosen);
  const fits = ({ options }: ListingVariant) =>
    wanted.every(([name, value]) => options[name] === value);
  const isLeft = ({ isAvailable }: ListingVariant) => isAvailable;
  return (
    variants.find((variant) => fits(variant) && isLeft(variant)) ??
    variants.find(fits) ??
    variants.find(isLeft) ??
    variants.at(0)
  );
}

/** The listing as that version: its price, how many are left and its pictures first. */
export function asVariant(
  listing: Listing,
  variant: ListingVariant | undefined,
): Listing {
  if (!variant) return listing;
  const { price = listing.price, left, image = 0 } = variant;
  const own = picturesOf(listing, image);
  // With pictures of its own from all sides, those of the others only confuse.
  const others =
    own.length > 1 ? [] : listing.pictures.filter((one) => !own.includes(one));
  return {
    ...listing,
    price,
    quantity: left,
    pictures: own.length ? [...own, ...others] : listing.pictures,
  };
}

/** From its picture up to the one another version starts with. */
function picturesOf(listing: Listing, image: number) {
  const starts = listingVariants(listing).map((one) => one.image ?? 0);
  const next = Math.min(...starts.filter((start) => start > image));
  // The last one can't know which of the rest are about it.
  const isLast = !Number.isFinite(next);
  const span = isLast ? sharedSpan(starts) : next - image;
  return listing.pictures.slice(image, image + span);
}

/** As many as each version before it has. */
function sharedSpan(starts: readonly number[]): number {
  const [first, second] = [...new Set(starts)].sort((a, b) => a - b);
  return second === undefined ? 1 : second - first;
}
