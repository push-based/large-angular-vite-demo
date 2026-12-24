import type { DemoStart } from '@marketplace/sources/demo/connection';
import { type Chance, draw } from '@marketplace/sources/made-up/world';
import type { Venue } from '@marketplace/entities/venue/model';

/** Without what is worked out each time: names and sums that follow from the rest. */
export type VenueRecord = Omit<Venue, 'addressName' | 'capacity'>;

const ACCESS = [
  'Step-free entrance',
  'Hearing loop',
  'Lift to every floor',
  'Quiet room',
  'Parking close to the door',
];

/** Halls on the first day, the same ones every time the server starts. */
export function makeVenues(
  demo: DemoStart,
  chance: Chance,
): readonly VenueRecord[] {
  return demo.world.venues.venues.map(
    ({ id, name, kind, status, city, description, plan, rooms }, index) => ({
      id,
      name,
      kind,
      status,
      description,
      plan,
      rooms,
      city: city.name,
      access: ACCESS.filter((_, at) => (at + index) % 3 !== 0),
      picture: draw({
        motif: 'ticket',
        hue: (index * 53 + 20) % 360,
        view: index,
        alt: name,
      }),
      updatedAt: demo.at(-chance.mostlyLow(2, 200)),
    }),
  );
}
