import type { VenueEvent } from '@marketplace/entities/venue-event/model';
import type { DemoStart } from '@marketplace/sources/demo/connection';
import { draw } from '@marketplace/sources/made-up/world';

/** What is kept. The rest follows from the hall and from what was sold. */
export type VenueEventRecord = Omit<
  VenueEvent,
  | 'venueName'
  | 'managerName'
  | 'unavailable'
  | 'left'
  | 'capacity'
  | 'sold'
  | 'inside'
  | 'revenue'
>;

/** Events on the first day, the same ones every time the server starts. */
export function makeVenueEvents(demo: DemoStart): readonly VenueEventRecord[] {
  return demo.world.venues.events.map((event, index) => ({
    ...event,
    // Noor looks after most of them.
    managerId: index % 4 === 3 ? undefined : 'demo:3',
    picture: draw({
      motif: 'ticket',
      hue: index,
      alt: event.title,
    }),
    description: `${event.subtitle}. The doors open an hour before.`,
  }));
}
