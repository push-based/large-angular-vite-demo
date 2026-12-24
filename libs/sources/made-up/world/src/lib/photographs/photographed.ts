import type { Picture } from '@marketplace/core/media/util';
import { InEveryLanguage, Language } from '../languages';
import { ART } from './art';
import { FURNITURE } from './furniture';
import { GROCERY } from './grocery';
import { HOME_DECOR, KITCHEN } from './home';
import { CAR, SOLAR_PANEL, TILES, WATCH } from './large-things';
import { COLLECTIBLE, FASHION, SPORT_TOY } from './leisure';
import { ELECTRONICS, OTHER, TOOL } from './technology';

/**
 * Something there are pictures of. What a listing says about it, down to the
 * price, comes from here, so that the words fit the picture.
 */
export interface Photographed {
  readonly kind: string;
  /** What it is, or what sets it apart from others with a brand and a model. */
  readonly name: InEveryLanguage<string>;
  readonly from: number;
  readonly to: number;
  readonly color?: string;
  readonly material?: string;
  readonly pictures: (alt: string) => readonly Picture[];
}

/** By the listing type, as the markets call it. */
const THINGS: Readonly<Record<string, readonly Photographed[]>> = {
  furniture: read(FURNITURE),
  'home-decor': read(HOME_DECOR),
  lamp: read(HOME_DECOR),
  kitchen: read(KITCHEN),
  electronics: read(ELECTRONICS),
  tool: read(TOOL),
  'sport-toy': read(SPORT_TOY),
  fashion: read(FASHION),
  collectible: read(COLLECTIBLE),
  grocery: read(GROCERY),
  watch: read(WATCH),
  car: read(CAR),
  tiles: read(TILES),
  'solar-panel': read(SOLAR_PANEL),
  other: read(OTHER),
  art: [
    ...readArt(ART),
    ...read(COLLECTIBLE)
      .filter(({ kind }) => kind === 'Sculptures')
      .map((one) => ({
        ...one,
        kind: 'Sculpture',
        from: one.from * 9,
        to: one.to * 14,
      })),
  ],
};

/**
 * What there are pictures of among the things of this type.
 *
 * @param kinds the only ones a market has, by name. Without, all of them.
 */
export function photographedOf(
  type: string,
  kinds?: readonly string[],
): readonly Photographed[] {
  const all = Object.hasOwn(THINGS, type) ? THINGS[type] : [];
  return kinds ? all.filter(({ kind }) => kinds.includes(kind)) : all;
}

export const nameIn = ({ name }: Photographed, language: Language): string =>
  name[language];

/** `file | kind | from | to | colour | material | turns | color code | en | de | es` */
function read(lines: string): readonly Photographed[] {
  return rowsOf(lines).map(
    ([file, kind, from, to, color, material, turns, code, en, de, es]) => ({
      kind,
      name: { en, de: de ?? en, es: es ?? en },
      from: Number(from),
      to: Number(to),
      color,
      material: material || undefined,
      pictures: (alt) => cutOuts(file, code, turns === 'turns', alt),
    }),
  );
}

/** `file | kind | from | to | width x height | title` */
function readArt(lines: string): readonly Photographed[] {
  return rowsOf(lines).map(([file, kind, from, to, size, title]) => {
    const [width, height] = size.split('x').map(Number);
    return {
      kind,
      name: { en: title, de: title, es: title },
      from: Number(from),
      to: Number(to),
      pictures: (alt) => [photograph(`art/${file}`, width, height, alt)],
    };
  });
}

function rowsOf(lines: string): readonly (readonly string[])[] {
  return lines
    .trim()
    .split('\n')
    .map((line) => line.split('|').map((one) => one.trim()));
}

/** From the front and from the side. The first can be turned around, if somebody did. */
const cutOuts = (
  file: string,
  color: string,
  canTurn: boolean,
  alt: string,
): readonly Picture[] =>
  ['front', 'side'].map((view, index) => ({
    ...photograph(`goods/${file}-${view}`, 1000, 800, alt),
    color,
    isCutOut: true,
    ...(canTurn &&
      index === 0 && {
        turntable: {
          src: `/demo/goods/${file}-turn.avif`,
          columns: 6,
          rows: 4,
        },
      }),
  }));

/** The files are in `apps/marketplace/public/demo`, with who made them. */
export function photograph(
  file: string,
  width: number,
  height: number,
  alt: string,
): Picture {
  const small = Math.round(480 * Math.min(1, width / height));
  return {
    src: `/demo/${file}.avif`,
    alt,
    width,
    height,
    smaller: [{ src: `/demo/${file}-480.avif`, width: small }],
  };
}
