import type { Picture } from '@marketplace/core/media/util';
import type { InEveryLanguage, Language } from './languages';

/**
 * The colours our sneakers were photographed in, with the code of the upper. The
 * files are in `apps/marketplace/public/demo/shoes`, see the credits there.
 */
const COLORS = {
  black: '#1d1e21',
  white: '#efede7',
  grey: '#8d9197',
  beige: '#cdb594',
  red: '#c4212b',
  orange: '#e2581c',
  yellow: '#edbe3c',
  green: '#2f5a43',
  blue: '#2a63c9',
  navy: '#23314f',
  purple: '#8a78c4',
  pink: '#e2a0ab',
} as const;

type ShoeColor = keyof typeof COLORS;

const NAMES = Object.keys(COLORS) as readonly ShoeColor[];

/** What people call them, in the same order. */
export const SHOE_COLORS: InEveryLanguage<readonly string[]> = {
  en: 'Black,White,Grey,Beige,Red,Orange,Yellow,Green,Blue,Navy,Purple,Pink'.split(
    ',',
  ),
  de: 'Schwarz,Weiß,Grau,Beige,Rot,Orange,Gelb,Grün,Blau,Marineblau,Lila,Rosa'.split(
    ',',
  ),
  es: 'Negro,Blanco,Gris,Beige,Rojo,Naranja,Amarillo,Verde,Azul,Azul marino,Morado,Rosa'.split(
    ',',
  ),
};

/** Each kind has a shape of its own: by the first letters, in every language. */
const SHAPES: readonly (readonly [RegExp, Shape])[] = [
  [/^(trail|gelände|montaña)/i, 'trail'],
  [/^(basket|baloncesto)/i, 'mid'],
  [/^(skate|everyday|alltag|diario)/i, 'flat'],
];

type Shape = 'low' | 'trail' | 'mid' | 'flat';
const EVERY_SHAPE: readonly Shape[] = ['low', 'trail', 'mid', 'flat'];

/** From where: the side, both of them, from behind and from above. */
const VIEWS = ['side', 'pair', 'back', 'top'] as const;

/** The code of a colour a sneaker comes in, such as `#c4212b` for red. */
export function shoeColorCode(
  name: string,
  language: Language,
): string | undefined {
  const color = NAMES[SHOE_COLORS[language].indexOf(name)];
  return color && COLORS[color];
}

/** All pictures of one sneaker. The first can be turned around. */
export function shoePictures({
  kind = '',
  color,
  language,
  alt,
}: {
  readonly kind?: string;
  /** As people call it, in that language. */
  readonly color: string;
  readonly language: Language;
  readonly alt: string;
}): readonly Picture[] {
  const shape = SHAPES.find(([words]) => words.test(kind))?.[1] ?? 'low';
  const name = NAMES[SHOE_COLORS[language].indexOf(color)] ?? 'white';
  return VIEWS.map((_, view) => photograph(shape, name, view, alt));
}

/** Any sneaker, always the same one for a hue: for collections, guides and shops. */
export function someShoe(hue: number, view: number, alt: string): Picture {
  const turn = Math.floor(((hue % 360) / 360) * NAMES.length);
  return photograph(
    EVERY_SHAPE[hue % EVERY_SHAPE.length],
    NAMES[turn],
    view % VIEWS.length,
    alt,
  );
}

function photograph(
  shape: Shape,
  color: ShoeColor,
  view: number,
  alt: string,
): Picture {
  const name = `/demo/shoes/${shape}-${color}`;
  const file = `${name}-${VIEWS[view]}`;
  return {
    src: `${file}.avif`,
    alt,
    width: 1200,
    height: 960,
    color: COLORS[color],
    isCutOut: true,
    smaller: [{ src: `${file}-520.avif`, width: 520 }],
    ...(view === 0 && {
      turntable: { src: `${name}-turn.avif`, columns: 6, rows: 4 },
    }),
  };
}
