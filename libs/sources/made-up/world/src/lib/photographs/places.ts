import type { Picture } from '@marketplace/core/media/util';
import { photograph } from './photographed';

/** Each line is one place, seen from several sides. */
const read = (lines: string) =>
  lines
    .trim()
    .split('\n')
    .map((line) => line.trim().split(' '));

const FLATS = read(`
  country-kitchen country-corner country-window bathroom-slate
  glasshouse-lounge glasshouse-dining glasshouse-bed
  salon-sofa salon-chairs bathroom-cream
  bright-empty-room starter-kitchen white-shell
  seaside-bed seaside-desk seaside-corner bathroom-shower
  loft-green loft-windows bathroom-slate
  studio-sofa studio-counter
  attic bathroom-shower
  city-bed city-desk roof-terrace
  grey-room grey-wallpaper blue-curtain bathroom-slate
  timber-lounge country-kitchen
  seaview-window seaview-dining bathroom-cream
  sixties-lounge sixties-window starter-kitchen
  villa-window villa-sofa ballroom
`);
const HOUSES = read(`
  manor-terrace manor-lounge manor-fireplace manor-bedroom manor-sitting-room
  suburb-houses country-kitchen country-corner suburb-garden
  terrace-houses salon-sofa salon-chairs wild-garden
  stone-cottage seaside-bed veranda
  night-manor villa-window villa-sofa
  brick-block sixties-lounge starter-kitchen
  garden-block studio-sofa studio-counter
`);
const HALLS = read(`
  concert-hall
  arena
  red-theatre
  dance-hall
  stadium
  gold-theatre
  event-hall
  cinema
  long-table-hall
  stadium-far
  summer-stage
  fort-theatre
`);
const WORKSHOPS = read(`
  old-workshop
  carpentry carpentry-bench
  painters-window painters-studio
  university-workshop
  drill-corner paint-shelves
  art-loft
  wool-shop wool-wall
  workshop-window garage-workshop
  machine-shop machine-hall
  tool-wall
  car-repair
  building-site
  hangar
`);
/** Where people learn or work with something, by what the category is called. */
const WORKSHOPS_FOR: Readonly<Record<string, readonly (readonly string[])[]>> =
  {
    Baking: read(`
      country-kitchen
      starter-kitchen
      studio-counter
    `),
    Drawing: read(`
      painters-studio painters-window
      art-loft
      painters-window
    `),
    Electrics: read(`
      building-site tool-wall
      decor-lamps
      tool-wall
    `),
    Garden: read(`
      nursery
      wild-garden suburb-garden
      suburb-garden
      veranda
    `),
    Moving: read(`
      store-room
      bright-empty-room
      hangar
    `),
    Painting: read(`
      paint-shelves white-shell
      bright-empty-room
      white-shell
    `),
    Plumbing: read(`
      bathroom-slate
      bathroom-cream
      bathroom-shower
    `),
    Repair: read(`
      garage-workshop workshop-window
      car-repair
      machine-shop machine-hall
      drill-corner
    `),
    Sewing: read(`
      wool-shop wool-wall
      wool-wall
    `),
    Woodwork: read(`
      carpentry carpentry-bench
      old-workshop
      carpentry-bench
      university-workshop
    `),
  };
const SHOPS = read(`
  decor-shop
  wool-wall
  cafe
  carpentry
  decor-lamps
  painters-window
  restaurant
  store-room
  wool-shop
  bar
  cafe-corner
  old-workshop
`);
const FIELDS = read(`
  hay-bales
  sunflowers
  green-field
  farm-rows
  harvest
  farm-meadow
  nursery
  farm-yard
`);
const TRACTORS = read(`
  tractor-loader-1 tractor-loader-4 tractor-loader-2 tractor-loader-3
  tractor-classic-1 tractor-classic-2
  tractor-modern-1
  tractor-veteran-1 tractor-veteran-2
  tractor-red-1
  tractor-cab-1
  tractor-small-1
  tractor-row-1
  tractor-parade-1 tractor-parade-2
  tractor-snow-1
  tractor-worn-1
`);
/** A plough, a seed drill, a trailer and a baler, as in the examples. */
const IMPLEMENTS = read(`
  tractor-veteran-2 farm-yard
  farm-rows harvest
  tractor-loader-2
  baler-1 hay-bales
`);

export type Place =
  | 'field'
  | 'flat'
  | 'hall'
  | 'house'
  | 'implement'
  | 'shop'
  | 'tractor'
  | 'workshop';

const PLACES: Readonly<Record<Place, readonly (readonly string[])[]>> = {
  field: FIELDS,
  flat: FLATS,
  hall: HALLS,
  house: HOUSES,
  implement: IMPLEMENTS,
  shop: SHOPS,
  tractor: TRACTORS,
  workshop: WORKSHOPS,
};

/**
 * All pictures of one place, always the same ones for a number.
 *
 * @param kind what a workshop is for, such as "Baking"
 */
export function placePictures(
  place: Place,
  which: number,
  alt: string,
  kind = '',
): readonly Picture[] {
  const all =
    place === 'workshop' && Object.hasOwn(WORKSHOPS_FOR, kind)
      ? WORKSHOPS_FOR[kind]
      : PLACES[place];
  return all[which % all.length].map((name) =>
    photograph(`places/${name}`, 1200, 900, alt),
  );
}

/** Where a kind of listing happens or stands, by the type of the listing. */
const BY_TYPE: Readonly<Record<string, Place>> = {
  apartment: 'flat',
  house: 'house',
  course: 'workshop',
  service: 'workshop',
  ticket: 'hall',
  tractor: 'tractor',
  'farm-implement': 'implement',
  store: 'shop',
  farm: 'field',
};

export const placeOf = (type: string): Place | undefined =>
  Object.hasOwn(BY_TYPE, type) ? BY_TYPE[type] : undefined;
