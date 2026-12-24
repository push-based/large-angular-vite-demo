import type { DemoStart } from '@marketplace/sources/demo/connection';
import {
  type Chance,
  draw,
  guideAbout,
  guideBlocks,
  personName,
} from '@marketplace/sources/made-up/world';
import type { Guide } from '@marketplace/entities/guide/model';

/** Guides on the first day, the same ones every time the server starts. */
export function makeGuides(demo: DemoStart, chance: Chance): readonly Guide[] {
  const { categories, language } = demo.world;
  const types = categories.filter(({ parentId }) => !parentId);
  return count(60, (number) => {
    const { name: label, goods } = types[(number - 1) % types.length];
    const guide = guideAbout(
      { goods, label, language },
      Math.floor((number - 1) / types.length),
    );
    const isEvent = guide.kind === 'event';
    const status = chance.weighted({ published: 8, draft: 1, archived: 1 });
    const cover = draw({
      ...goods,
      hue: (number * 41) % 360,
      view: number % 2,
      alt: guide.title,
    });
    return {
      ...guide,
      id: `demo:${number}`,
      status,
      cover,
      body: guideBlocks(guide, cover),
      authorName: personName(chance.pick([3, 27, 54])),
      minutes: chance.between(2, 14),
      startsAt: isEvent ? demo.at(chance.between(2, 80)) : undefined,
      views: Math.round(chance.mostlyLow(30, 9_000)),
      publishedAt:
        status === 'draft' ? undefined : demo.at(-chance.mostlyLow(1, 300)),
    };
  });
}

const count = <T>(length: number, make: (number: number) => T): readonly T[] =>
  Array.from({ length }, (_, index) => make(index + 1));
