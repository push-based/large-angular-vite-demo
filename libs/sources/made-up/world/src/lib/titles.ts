import type { Chance } from './chance';
import type { Goods } from './goods';
import type { Language } from './languages';
import { Photographed, nameIn } from './photographs/photographed';
import { City, onStreet, personName } from './made-up-names';
import { LEARNING, ONE_OF, WHO_DOES } from './words';

interface Named {
  readonly goods: Goods;
  /** What the market calls this kind of listing. */
  readonly label: string;
  /** What its category is called, such as "Rugs". */
  readonly kind?: string;
  readonly brand: string;
  readonly model: string;
  readonly city: City;
  readonly language: Language;
}

/** What somebody would write above it: one thing, in the language of the market. */
export function titleOf(
  { goods, label, kind = '', brand, model, city, language }: Named,
  chance: Chance,
): string {
  const what = ONE_OF[kind] ?? goods.noun?.[language] ?? label;
  if (goods.nature === 'place')
    return `${what} ${onStreet(chance.between(1, 90), language)}, ${city.name}`;
  if (goods.nature === 'service') {
    const who = `${personName(chance.between(4, 80))}, ${city.name}`;
    // "Plumber: Ilse Orrin", and "Baking with Ilse Orrin" instead of "Course with …".
    if (kind && goods.noun?.en === 'Help from')
      return `${WHO_DOES[kind] ?? kind}: ${who}`;
    if (kind && goods.noun?.en === 'Course with')
      return `${LEARNING[kind] ?? kind} ${goods.noun[language].split(' ')[1]} ${who}`;
    return `${what} ${who}`;
  }
  const name = `${brand} ${model}`;
  if (chance.happens(0.5)) return name;
  // "Velmora Comet 4 sneaker", but "Sneaker Velmora Comet 4" and "Zapatilla Velmora Comet 4".
  return language === 'en'
    ? `${name} ${what.toLowerCase()}`
    : `${what} ${name}`;
}

/** What somebody would write above a picture of it: what it is, and often who made it. */
export function titleOfPhotographed(
  thing: Photographed,
  {
    goods: { motif },
    brand,
    model,
    language,
  }: Pick<Named, 'goods' | 'brand' | 'model' | 'language'>,
  chance: Chance,
): string {
  const name = nameIn(thing, language);
  // Watches and cars go by brand and model: "Velmora Comet 4 with a blue dial".
  if (motif === 'watch' || motif === 'car') return `${brand} ${model} ${name}`;
  return chance.happens(0.5) ? name : `${name}, ${brand}`;
}
