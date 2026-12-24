import type { DemoStart } from '@marketplace/sources/demo/connection';
import { type Chance } from '@marketplace/sources/made-up/world';
import type { Listing } from '@marketplace/entities/listing/model';
import type { Coordinates } from '@marketplace/toolkit/geometry';

/** Without what is worked out each time: names that follow from the rest. */
export type ListingRecord = Omit<Listing, 'sellerName' | 'categoryName'>;

const near = (
  { latitude, longitude }: Coordinates,
  chance: Chance,
): Coordinates => ({
  latitude: latitude + chance.between(-90, 90) / 1_500,
  longitude: longitude + chance.between(-90, 90) / 1_500,
});

/** Markets with these show what a page looks like without a video. */
const NOT_FILMED: ReadonlySet<string> = new Set([
  'chair',
  'frame',
  'lamp',
  'ticket',
]);

/** Listings on the first day, the same ones every time the server starts. */
export function makeListings(
  demo: DemoStart,
  chance: Chance,
): readonly ListingRecord[] {
  return demo.world.listings.map((listing, index) => {
    const {
      id,
      status,
      type,
      title,
      description,
      price,
      per,
      saleMode,
      sellerId,
      categoryId,
      attributes,
      pictures,
      city,
      publishedAt,
      goods,
    } = listing;
    const isAuction = saleMode === 'auction';
    const isReduced = !isAuction && chance.happens(0.2);
    return {
      id,
      status,
      type,
      title,
      price,
      per,
      saleMode,
      sellerId,
      categoryId,
      attributes,
      pictures,
      publishedAt,
      description,
      previousPrice: isReduced
        ? demo.money(Math.ceil(price.amount * (1.08 + chance.next() * 0.2)))
        : undefined,
      location: {
        city: city.name,
        country: city.country,
        coordinates: near(city.coordinates, chance),
      },
      quantity:
        status === 'sold'
          ? 0
          : price.amount < 200 && per === 'once'
            ? chance.between(1, 12) * (attributes['price-steps'] ? 40 : 1)
            : 1,
      rating: chance.happens(0.5) ? chance.between(32, 50) / 10 : undefined,
      reviews: Math.round(chance.mostlyLow(0, 60)),
      views: Math.round(chance.mostlyLow(8, 6_000)),
      favorites: Math.round(chance.mostlyLow(0, 260)),
      bids: isAuction ? chance.between(0, 24) : 0,
      endsAt: isAuction ? demo.auctionEnd(id) : undefined,
      sponsored: index % 11 === 4,
      videoAddress:
        index % 4 === 1 && !NOT_FILMED.has(goods.motif)
          ? '/demo/tour.mp4'
          : undefined,
    };
  });
}
