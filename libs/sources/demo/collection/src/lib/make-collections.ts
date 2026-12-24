import type { DemoStart } from '@marketplace/sources/demo/connection';
import {
  type Chance,
  draw,
  CITIES,
  personName,
} from '@marketplace/sources/made-up/world';
import type { Collection } from '@marketplace/entities/collection/model';

const THEMES = [
  ['Picked this week', 'editorial'],
  ['Under the radar', 'editorial'],
  ['Ready for spring', 'seasonal'],
  ['Most saved', 'automatic'],
  ['Made to last', 'editorial'],
  ['Small prices', 'automatic'],
  ['Weekend finds', 'editorial'],
  ['Just arrived', 'automatic'],
  ['For a new start', 'seasonal'],
  ['Our favourites', 'editorial'],
  ['Quiet beauties', 'editorial'],
  ['Ending soon', 'automatic'],
] as const;

/** Collections on the first day, the same ones every time the server starts. */
export function makeCollections(
  demo: DemoStart,
  chance: Chance,
): readonly Collection[] {
  return count(60, (number) => {
    const [name, kind] = THEMES[(number - 1) % THEMES.length];
    const place = CITIES[number % CITIES.length].name;
    const listings = chance.some(demo.world.listings, chance.between(4, 10));
    const { goods, title } = listings[0];
    return {
      id: `demo:${number}`,
      name: number > THEMES.length ? `${name}: ${place}` : name,
      kind,
      status: chance.weighted({ published: 8, draft: 1, archived: 1 }),
      description: `From ${title} to ${listings[listings.length - 1].title}.`,
      cover: draw({
        ...goods,
        hue: (number * 67) % 360,
        view: number % 3,
        alt: name,
      }),
      curator: personName(chance.pick([3, 27, 54])),
      listingIds: listings.map(({ id }) => id),
      followers: Math.round(chance.mostlyLow(3, 5_000)),
      featured: number < 5,
      updatedAt: demo.at(-chance.mostlyLow(0, 60)),
    };
  });
}

const count = <T>(length: number, make: (number: number) => T): readonly T[] =>
  Array.from({ length }, (_, index) => make(index + 1));
