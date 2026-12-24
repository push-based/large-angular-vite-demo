import type { DemoStart } from '@marketplace/sources/demo/connection';
import { type Chance, draw } from '@marketplace/sources/made-up/world';
import type { Category } from '@marketplace/entities/category/model';

/** Without what is worked out each time: names that follow from the rest. */
export type CategoryRecord = Omit<Category, 'parentName' | 'marketName'>;

/** Categories on the first day, the same ones every time the server starts. */
export function makeCategories(
  demo: DemoStart,
  chance: Chance,
): readonly CategoryRecord[] {
  return demo.world.categories.map(
    ({ id, name, path, parentId, type, goods }, index) => ({
      id,
      name,
      path,
      parentId,
      status: index % 14 === 13 ? ('hidden' as const) : ('visible' as const),
      marketId: 'demo:1',
      description: chance.pick([
        'Checked, cleaned and ready to go.',
        'Hard to find anywhere else.',
        'From people nearby and shops we know.',
      ]),
      picture: draw({
        ...goods,
        hue: (index * 53) % 360,
        view: index % 3,
        alt: name,
      }),
      types: [type],
      position: index + 1,
      featured: index % 10 === 0 || index === 1,
      listings: demo.world.listings.filter(
        (listing) =>
          listing.categoryId === id || (!parentId && listing.type === type),
      ).length,
    }),
  );
}
