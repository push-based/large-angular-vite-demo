import type { DemoStart } from '@marketplace/sources/demo/connection';
import {
  type Chance,
  draw,
  drawLogo,
} from '@marketplace/sources/made-up/world';
import type { Seller } from '@marketplace/entities/seller/model';

/** Without what is worked out each time: names that follow from the rest. */
export type SellerRecord = Omit<Seller, 'userName' | 'addressName'>;

const ABOUT = [
  'A family business since 1987. Everything is checked before it leaves.',
  'Small, careful and quick to answer.',
  'We only sell what we would keep ourselves.',
  'Come by on Saturdays, the coffee is on us.',
];
const businessOf = (name: string, index: number) => ({
  legalName: `${name} Ltd`,
  registrationNumber: `HR ${20_400 + index * 7}`,
  contactEmail: `hello@${name.toLowerCase().replaceAll(/[^a-z]+/g, '-')}.invalid`,
  contactPhone: `+43 1 555${String(100 + index).padStart(4, '0')}`,
});

/** Sellers on the first day, the same ones every time the server starts. */
export function makeSellers(
  demo: DemoStart,
  chance: Chance,
): readonly SellerRecord[] {
  const sellsForFarms = demo.world.listings[0]?.goods.motif === 'truck';
  return demo.world.sellers.map(
    ({ id, name, userId, kind, city, addressId }, index) => {
      const status = index
        ? chance.weighted({
            active: 16,
            away: 2,
            pending: 1,
            blocked: 1,
            closed: 1,
          })
        : 'active';
      return {
        id,
        name,
        userId,
        kind,
        status,
        logo:
          kind === 'professional'
            ? drawLogo(name, (index * 71) % 360)
            : undefined,
        cover: draw({
          motif: 'landscape',
          subject: { type: sellsForFarms ? 'farm' : 'store' },
          hue: (index * 71) % 360,
          view: index % 2,
          alt: `Where ${name} works`,
        }),
        about: chance.pick(ABOUT),
        specialties: chance.some(
          [
            'Fast answers',
            'Careful packing',
            'Rare pieces',
            'Repairs',
            'Home delivery',
          ],
          2,
        ),
        featuredIds: demo.world.listings
          .filter(
            (listing) => listing.sellerId === id && listing.status === 'live',
          )
          .slice(0, index % 3 ? 0 : 3)
          .map((listing) => listing.id),
        addressId,
        city: city.name,
        ...(kind === 'professional' && status !== 'pending'
          ? businessOf(name, index)
          : {}),
        rating: status === 'pending' ? 0 : chance.between(36, 50) / 10,
        reviews: Math.round(chance.mostlyLow(2, 800)),
        sales: Math.round(chance.mostlyLow(5, 4_000)),
        answersWithin: chance.between(1, 30),
        verified: kind === 'professional' && status !== 'pending',
        joinedAt: demo.at(-chance.between(30, 2_500)),
      };
    },
  );
}
