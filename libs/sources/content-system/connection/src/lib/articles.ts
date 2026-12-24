import { draw, guideAbout } from '@marketplace/sources/made-up/world';
import type { Book } from './book';

import { optional } from './book';
import { Localized, toLocalized, toAddress } from './formats';
export interface ArticleSection {
  readonly heading: string;
  readonly body: string;
}

/** Something to read, watch or go to. */
export interface Article {
  readonly id: string;
  readonly status: string;
  readonly headline: Localized;
  readonly teaser: Localized;
  readonly blocks: readonly ArticleSection[];
  readonly heroImage: string | null;
  readonly channel: string;
  readonly contentType: string;
  readonly byline: string;
  readonly readingTime: number;
  readonly eventDate: string | null;
  readonly venue: string | null;
  readonly pageViews: number;
  readonly publishDate: string | null;
}

/** What can be said about one. The rest is up to them. */
export type ArticleInput = Omit<Article, 'id' | 'pageViews' | 'publishDate'>;

/** What is there on the first day. */
export function firstArticles({ world, chance, at }: Book): readonly Article[] {
  return Array.from({ length: 45 }, (_, index) => index).map((_, index) => {
    const types = world.categories.filter(({ parentId }) => !parentId);
    const { name: label, goods } = types[index % types.length];
    const guide = guideAbout(
      { goods, label, language: world.language },
      Math.floor(index / types.length),
    );
    const isEvent = guide.kind === 'event';

    return {
      id: `art-${index + 1}`,
      status: chance.weighted({ live: 8, draft: 1, archived: 1 }),
      headline: toLocalized(guide.title),
      teaser: toLocalized(guide.summary),
      blocks: guide.sections.map((one) => ({
        heading: one.heading,
        body: one.text,
      })),
      heroImage: toAddress(
        draw({
          ...goods,
          hue: (index * 41) % 360,
          view: index % 2,
          alt: guide.title,
        }),
      ),
      channel: guide.topic,
      contentType: guide.kind,
      byline: chance.pick(['Noor Vale', 'The editors']),
      readingTime: chance.between(2, 14),
      eventDate: optional(
        isEvent ? at(chance.between(2, 80)) : undefined,
        (it) => it,
      ),
      venue: optional(isEvent ? guide.place : undefined, (it) => it),
      pageViews: chance.between(30, 9000),
      publishDate: at(-chance.between(1, 300)),
    };
  });
}

/** Fills in what they add themselves when somebody makes one. */
export function newArticle(input: ArticleInput, id: string): Article {
  return { pageViews: 0, publishDate: null, ...input, id };
}
