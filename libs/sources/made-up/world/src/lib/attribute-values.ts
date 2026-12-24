import {
  type AttributeDefinition,
  columnsOf,
} from '@marketplace/core/catalog/util';
import type { Money } from '@marketplace/toolkit/money';
import type { Chance } from './chance';
import type { Motif, Per } from './goods';
import type { Language } from './languages';
import { City, personName, shopName, streetName } from './made-up-names';
import { SHOE_COLORS } from './shoe-pictures';
import { WORDS } from './words';

/** What the other parts of a listing already say, so its details don't contradict them. */
export interface AboutListing {
  readonly price: Money;
  readonly city: City;
  readonly brand: string;
  readonly model: string;
  readonly motif: Motif;
  readonly per: Per;
  readonly today: Date;
  readonly language: Language;
}

/** By what a number is called: from, to, and the steps it comes in. */
const NUMBERS: readonly (readonly [RegExp, number, number, number?])[] = [
  [/bath/, 1, 3],
  [/room|bed/, 1, 6],
  [/floor(?!.*(area|size|space))|storey|level/, 0, 9],
  [/door/, 2, 5],
  [/seat|people|guest|person|capacity.*people/, 1, 9],
  [/owner|keeper/, 1, 4],
  [/mileage|odometer|kilomet|driven/, 1_000, 190_000, 500],
  [/power|horse|\bkw\b/, 40, 320, 5],
  [/engine|displacement|\bcc\b/, 900, 3_000, 100],
  [/page/, 90, 720],
  [/year|vintage/, 1996, 2025],
  [/land|plot|garden/, 120, 2_400, 20],
  [/area|size|space|m²/, 24, 240],
  [/hours?\b/, 20, 9_000, 10],
  [/radius/, 5, 60, 5],
  [/battery/, 74, 100],
  [/storage|memory|\bgb\b/, 64, 1_024, 64],
  [/age/, 1, 12],
  [/resolution|megapixel/, 12, 61],
  [/experience/, 1, 25],
  [/edition|number of|pieces|quantity/, 1, 60],
];
const UNITS: Readonly<Record<string, readonly [number, number, number?]>> = {
  'm²': [24, 240],
  km: [1_000, 190_000, 500],
  cm: [20, 220],
  mm: [18, 60],
  m: [2, 18],
  kg: [1, 60],
  g: [50, 900, 10],
  l: [5, 480],
  ml: [30, 750, 10],
  kW: [40, 320, 5],
  W: [20, 1_800, 20],
  V: [12, 230],
  min: [15, 240, 15],
  h: [1, 40],
  '%': [5, 95],
  GB: [64, 1_024, 64],
  hp: [50, 420, 5],
  ha: [1, 60],
};
type Maker = (
  chance: Chance,
  attribute: AttributeDefinition,
  about: AboutListing,
) => unknown;

const isoDate = (from: Date, days: number) =>
  new Date(from.getTime() + days * 86_400_000).toISOString().slice(0, 10);
const optionsOf = (
  { options }: AttributeDefinition,
  otherwise: readonly string[],
) => (options?.length ? options : otherwise);
const amount = ({ price }: AboutListing, share = 1): Money => ({
  amount: Math.max(1, Math.round(price.amount * share)),
  currency: price.currency,
});

function numberFor(
  chance: Chance,
  { name, label, unit = '' }: AttributeDefinition,
): number {
  const text = `${name} ${label}`.toLowerCase();
  const [, from, to, step = 1] = NUMBERS.find(([words]) =>
    words.test(text),
  ) ?? [undefined, ...(UNITS[unit] ?? [1, 40])];
  return Math.round(chance.between(from, to) / step) * step;
}
/** Weighs as much as a hundred of the other things. */
const HEAVY: readonly Motif[] = ['boat', 'car', 'plane', 'truck'];
const measured: Maker = (chance, attribute, { motif }) => {
  const { unit, settings } = attribute;
  // A few kilometers to the station, not as many as a car has driven.
  if (settings?.['away'])
    return { value: chance.between(1, 40), unit: unit ?? 'km' };
  const size = numberFor(chance, attribute);
  return {
    value: unit === 'kg' && HEAVY.includes(motif) ? size * 100 : size,
    ...(unit && { unit }),
  };
};
const barcode: Maker = (chance) => {
  const digits = `20${chance.between(1_000_000_000, 9_999_999_999)}`;
  const sum = [...digits].reduce(
    (all, digit, at) => all + Number(digit) * (at % 2 ? 3 : 1),
    0,
  );
  return `${digits}${(10 - (sum % 10)) % 10}`;
};
/** What comes on top of a price, unless it is about the price itself, such as a rent. */
const monthlyShare: (...about: Parameters<Maker>) => number = (
  chance,
  { name, label },
  { per },
) => {
  if (/rent|miete|salary|gehalt|subscription/i.test(`${name} ${label}`))
    return 1;
  return per === 'once'
    ? chance.between(2, 4) / 1_000
    : chance.between(10, 20) / 100;
};
const OPEN_ON = [1, 2, 3, 4, 5];

/** One for each library in `fields/`, in the shape it reads. Any other shape shows nothing. */
const MAKERS: Readonly<Record<string, Maker>> = {
  text: (chance, { settings }, { language }) => {
    if (settings?.['format'] === 'code')
      return `${chance.pick(['KX', 'VR', 'TM'])}-${chance.between(100_000, 999_999)}`;
    const { short, long } = WORDS[language];
    return chance.pick(settings?.['format'] === 'long' ? long : short);
  },
  number: (chance, attribute, { today }) => {
    const format = attribute.settings?.['format'];
    if (format === 'percent') return chance.between(2, 95);
    if (format === 'year')
      return today.getUTCFullYear() - chance.between(0, 24);
    return format === 'count'
      ? chance.between(1, 20)
      : numberFor(chance, attribute);
  },
  measurement: measured,
  price: (chance, attribute, about) => {
    const { range, per } = attribute.settings ?? {};
    const [what] = Array.isArray(per) ? per.map(String) : [];
    if (what === 'month')
      return {
        ...amount(about, monthlyShare(chance, attribute, about)),
        per: what,
      };
    return {
      ...amount(about, range ? 0.9 : 1),
      ...(range === true && { to: amount(about, 1.2).amount }),
      ...(what && { per: what }),
    };
  },
  rating: (chance) => ({
    value: chance.between(32, 50) / 10,
    count: chance.between(3, 240),
  }),
  'yes-or-no': (chance) => chance.happens(0.6),
  'single-choice': (chance, attribute, { language }) =>
    chance.pick(optionsOf(attribute, WORDS[language].short)),
  'multiple-choice': (chance, attribute, { language }) =>
    chance.some(
      optionsOf(attribute, WORDS[language].tags),
      chance.between(1, 4),
    ),
  colour: (chance, attribute, { language, motif }) =>
    chance.pick(
      optionsOf(
        attribute,
        motif === 'shoe' ? SHOE_COLORS[language] : WORDS[language].colors,
      ),
    ),
  size: (chance, attribute) =>
    chance.pick(optionsOf(attribute, ['XS', 'S', 'M', 'L', 'XL'])),
  grade: (chance, attribute, { language }) =>
    chance.pick(
      optionsOf(
        attribute,
        attribute.settings?.['coloured']
          ? ['A', 'B', 'C', 'D', 'E']
          : WORDS[language].grades,
      ),
    ),
  'person-or-company': (chance, { label, settings }, { brand }) => {
    if (settings?.['who'] === 'brand') return { name: brand };
    return settings?.['who'] === 'company'
      ? { name: shopName(chance.between(1, 20)) }
      : { name: personName(chance.between(4, 80)), role: label };
  },
  country: (_, attribute, { city }) => city.country,
  language: (chance) =>
    chance.some(['en', 'de', 'es', 'it'], chance.between(1, 2)),
  place: (_, { settings }, { city }) =>
    settings?.['exact']
      ? city.coordinates
      : { name: city.name, country: city.country },
  address: (chance, _, { city, language }) => ({
    street: streetName(chance.between(1, 90), language),
    postcode: city.postalCode,
    town: city.name,
    country: city.country,
  }),
  'phone-number': (chance) => `+447700900${chance.between(100, 999)}`,
  'email-address': (chance) => `hello${chance.between(1, 80)}@mail.invalid`,
  link: (_, { label }) => ({ url: 'https://more.invalid/', label }),
  barcode,
  date: (chance, _, { today }) => isoDate(today, chance.between(5, 90)),
  'date-range': (chance, _, { today }) => {
    const start = chance.between(3, 40);
    return {
      from: isoDate(today, start),
      to: isoDate(today, start + chance.between(2, 14)),
    };
  },
  time: (chance) =>
    `${chance.between(10, 20)}:${chance.pick(['00', '15', '30'])}`,
  duration: (chance, { unit = 'min' }) =>
    unit === 'min' ? chance.between(2, 24) * 15 : chance.between(1, 12),
  schedule: (chance, { settings }) =>
    settings?.['opening']
      ? OPEN_ON.map((weekday) => ({ weekday, starts: '09:00', ends: '18:00' }))
      : chance
          .some(OPEN_ON, 2)
          .map((weekday) => ({ weekday, starts: '18:00', ends: '19:30' })),
  // The same few files for everything: a demo has no others.
  image: (_, { label }) => ({
    url: '/demo/plan.svg',
    alt: label,
    width: 960,
    height: 720,
  }),
  file: (_, { label, settings }) =>
    settings?.['models']
      ? { name: 'bracket.stl', url: '/demo/bracket.stl' }
      : {
          name: `${label}.pdf`,
          url: '/demo/manual.pdf',
          type: 'application/pdf',
        },
  video: (_, { label }) => ({
    url: '/demo/tour.mp4',
    title: label,
    poster: '/demo/plan.svg',
  }),
  audio: (_, { label }) => ({ url: '/demo/sample.wav', title: label }),
  certificate: (chance, attribute, { today, language }) =>
    chance
      .some(optionsOf(attribute, WORDS[language].certificates), 1)
      .map((name) => ({
        name,
        issuer: 'Tarnwick Institute',
        number: `TI-${chance.between(1_000, 9_999)}`,
        validUntil: isoDate(today, chance.between(200, 900)),
      })),
  dimensions: (chance, { unit = 'cm' }) => ({
    width: chance.between(20, 240),
    height: chance.between(20, 120),
    depth: chance.between(10, 110),
    unit,
  }),
  'number-range': (chance) => {
    const from = chance.between(1, 10);
    return { from, to: from + chance.between(2, 8) };
  },
  composition: (chance, attribute, { motif, language }) => {
    const { materials, fabrics } = WORDS[language];
    const [main, other] = chance.some(
      optionsOf(attribute, materials[motif] ?? fabrics),
      2,
    );
    if (!other) return [{ name: main, share: 100 }];
    const most = chance.between(11, 19) * 5;
    return [
      { name: main, share: most },
      { name: other, share: 100 - most },
    ];
  },
  table: (chance, attribute, { today }) => {
    if (/nutrition/.test(attribute.name)) return nutrition(chance);
    const columns = columnsOf(attribute);
    // Everybody has the same one, unless a seller writes another.
    if (attribute.settings?.['standard']) return undefined;
    const lines = columns[0].options?.length ?? 3;
    return Array.from({ length: lines }, (_, line) =>
      columns
        .map(({ type, options }) => {
          if (options) return options[line % options.length].value;
          if (type === 'number') return chance.between(1, 40);
          if (type === 'date')
            return isoDate(today, -chance.between(30, 90) * (line + 1));
          return type === 'yes-no' ? chance.pick(['yes', 'no']) : '';
        })
        .join(' | '),
    );
  },
};

/** What is in food, as on its label: what, how much, and the share of what an adult needs in a day. */
function nutrition(chance: Chance): string[] {
  const [fat, carbohydrates, protein] = [
    chance.between(1, 30),
    chance.between(5, 60),
    chance.between(1, 25),
  ];
  const energy = 9 * fat + 4 * (carbohydrates + protein);
  const salt = chance.between(1, 20) / 10;
  const part = (name: string, grams: number, need?: number) =>
    `${name} | ${grams} g | ${need ? Math.round((grams / need) * 100) : ''}`;
  return [
    `Energy | ${Math.round(energy * 4.184)} kJ / ${energy} kcal | ${Math.round(energy / 20)}`,
    part('Fat', fat, 70),
    part('of which saturates', Math.round(fat / 3), 20),
    part('Carbohydrates', carbohydrates, 260),
    part('of which sugars', Math.round(carbohydrates / 4), 90),
    part('Fibre', chance.between(1, 9)),
    part('Protein', protein, 50),
    part('Salt', salt, 6),
  ];
}

/** Something that fits this attribute, or nothing when nobody knows how to say it. */
export function attributeValue(
  chance: Chance,
  attribute: AttributeDefinition,
  about: AboutListing,
): unknown {
  return MAKERS[attribute.type]?.(chance, attribute, about);
}
