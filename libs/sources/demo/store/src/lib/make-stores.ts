import type { DemoStart } from '@marketplace/sources/demo/connection';
import { type Chance, draw } from '@marketplace/sources/made-up/world';
import type { Store } from '@marketplace/entities/store/model';

/** Without what is worked out each time: names that follow from the rest. */
export type StoreRecord = Omit<Store, 'managerName'>;

/** Closed on Sundays, and some of them on Saturdays. */
const DAYS = [1, 2, 3, 4, 5, 6];
const SERVICES = ['Pick up orders', 'Return things', 'Repairs', 'Trade in'];

/** Stores on the first day, the same ones every time the server starts. */
export function makeStores(
  demo: DemoStart,
  chance: Chance,
): readonly StoreRecord[] {
  return demo.world.company.stores.map(
    ({ id, name, status, city, street, managerId }, index) => ({
      id,
      name,
      status,
      managerId,
      street,
      picture: draw({
        motif: 'house',
        subject: { type: 'store' },
        hue: (index * 73) % 360,
        view: index % 3,
        alt: name,
      }),
      postalCode: city.postalCode,
      city: city.name,
      country: city.country,
      phone: `+447700902${100 + index}`,
      coordinates: city.coordinates,
      timeZone: city.country === 'ES' ? 'Europe/Madrid' : 'Europe/Vienna',
      hours: DAYS.slice(0, index % 3 ? 6 : 5).map((weekday) => ({
        weekday,
        opens: index % 2 ? '09:00' : '10:00',
        closes: weekday === 6 ? '16:00' : index % 2 ? '18:30' : '19:00',
      })),
      closures: [
        { from: demo.at(12 + index).slice(0, 10), reason: 'Stocktaking' },
        {
          from: demo.at(40).slice(0, 10),
          until: demo.at(42).slice(0, 10),
          reason: 'Holidays',
        },
      ],
      services: index % 3 === 2 ? SERVICES.slice(0, 2) : SERVICES,
      area: chance.between(8, 60) * 10,
      note:
        index === 1
          ? 'The entrance is in the yard.'
          : status === 'on-a-break'
            ? 'New floors. Back in four weeks.'
            : undefined,
      openedAt:
        status === 'planned' ? undefined : demo.at(-chance.between(200, 4_000)),
    }),
  );
}
