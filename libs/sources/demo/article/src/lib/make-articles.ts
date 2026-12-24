import type { DemoStart } from '@marketplace/sources/demo/connection';
import {
  type Chance,
  MADE_UP_ARTICLES,
  articleAbout,
  draw,
  guideAbout,
  guideBlocks,
} from '@marketplace/sources/made-up/world';
import type { Article } from '@marketplace/entities/article/model';
import { articleStamp } from '@marketplace/entities/article/model';

/** Without what is worked out each time: names that follow from the rest. */
export type ArticleRecord = Omit<
  Article,
  'authorName' | 'editorName' | 'reviewerName'
>;

/** What the market writes in, and what it is translated to. */
const LANGUAGES = ['en', 'de', 'es'] as const;
/** So many of the guides in the shop are kept here as well. */
const GUIDES = 40;
/** People who work for the market. */
const WRITERS = ['demo:3', 'demo:27', 'demo:54'];
const ADDED = {
  en: 'Now with pictures.',
  de: 'Jetzt mit Bildern.',
  es: 'Ahora con fotos.',
};

/** For addresses. Two articles with the same title still have one each. */
function slugFor(title: string, known: Set<string>): string {
  const plain = title
    .toLowerCase()
    .replace(/[^\p{L}\d]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  let slug = plain;
  for (let number = 2; known.has(slug); number++) slug = `${plain}-${number}`;
  known.add(slug);
  return slug;
}

/** Articles on the first day, the same ones every time the server starts. */
export function makeArticles(
  demo: DemoStart,
  chance: Chance,
): readonly ArticleRecord[] {
  const { categories, language } = demo.world;
  const { name } = demo.configuration;
  const types = categories.filter(({ parentId }) => !parentId);
  const others = LANGUAGES.filter((one) => one !== language);
  const guides = count(GUIDES, (number) => {
    const { name: label, goods } = types[(number - 1) % types.length];
    const round = Math.floor((number - 1) / types.length);
    const inLanguage = (language: (typeof LANGUAGES)[number]) => {
      const guide = guideAbout({ goods, label, language }, round);
      const picture = draw({
        ...goods,
        hue: (number * 41) % 360,
        view: number % 2,
        alt: guide.title,
      });
      return {
        ...guide,
        kind: 'guide' as const,
        picture,
        body: guideBlocks(guide, picture),
        figures: [],
        customerName: undefined,
      };
    };
    return {
      own: inLanguage(language),
      translated: others.map((other) => ({
        language: other,
        ...inLanguage(other),
      })),
      guideId: `demo:${number}`,
    };
  });
  const { name: label, goods } = types[0];
  const company = count(MADE_UP_ARTICLES, (number) => {
    const inLanguage = (language: (typeof LANGUAGES)[number]) =>
      articleAbout({ name, goods, label, language }, number - 1);
    return {
      own: inLanguage(language),
      translated: others.map((other) => ({
        language: other,
        ...inLanguage(other),
      })),
      guideId: undefined,
    };
  });
  const known = new Set<string>();
  return [...guides, ...company].map(
    ({ own, translated, guideId }, index): ArticleRecord => {
      const {
        kind,
        title,
        summary,
        picture,
        body,
        topic,
        customerName,
        figures,
      } = own;
      // Pages, guides and what the press got are online from the start: people find them in the shop.
      const status =
        guideId || kind === 'page' || kind === 'press-release'
          ? 'published'
          : chance.weighted({
              published: 6,
              draft: 2,
              scheduled: 2,
              archived: 1,
            });
      const isOut = status === 'published' || status === 'archived';
      const publishedAt = isOut ? -chance.mostlyLow(2, 300) : undefined;
      const words = { title, summary, picture, body };
      const isChanged = status === 'published' && index % 7 === 3;
      const stamp = articleStamp(words);
      return {
        ...words,
        id: `demo:${index + 1}`,
        kind,
        status,
        topic,
        customerName,
        figures,
        guideId,
        language,
        slug: slugFor(title, known),
        tags: [topic.toLowerCase()],
        authorId: chance.pick(WRITERS),
        reviewerId: isOut ? 'demo:3' : undefined,
        stage:
          isOut && !isChanged
            ? 'approved'
            : status === 'scheduled'
              ? 'approved'
              : chance.weighted({ writing: 3, review: 2 }),
        changes: isChanged
          ? { ...words, summary: `${summary} ${ADDED[language]}` }
          : undefined,
        translations: translated
          .filter(() => chance.happens(0.75))
          .map((one) => ({
            language: one.language,
            title: one.title,
            summary: one.summary,
            body: one.body,
            basedOn: chance.happens(0.8) ? stamp : 'older',
            checked: chance.happens(0.75),
          })),
        posts:
          kind === 'social'
            ? [
                { channel: 'short', text: summary },
                { channel: 'pictures', text: `${title}. ${summary}` },
              ]
            : [],
        searchTitle: chance.happens(0.5) ? title : undefined,
        searchDescription: chance.happens(0.5) ? summary : undefined,
        keyword: chance.happens(0.4) ? topic.toLowerCase() : undefined,
        unlisted: false,
        publishAt:
          status === 'scheduled' ? demo.at(chance.between(1, 20)) : undefined,
        publishedAt:
          publishedAt === undefined ? undefined : demo.at(publishedAt),
        updatedAt: demo.at(
          Math.max(publishedAt ?? -40, -chance.mostlyLow(0.2, 40)),
        ),
        views: isOut ? Math.round(chance.mostlyLow(30, 9_000)) : 0,
      };
    },
  );
}

const count = <T>(length: number, make: (number: number) => T): readonly T[] =>
  Array.from({ length }, (_, index) => make(index + 1));
