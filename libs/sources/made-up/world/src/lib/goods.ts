import type { InEveryLanguage } from './languages';
import type { Subject } from './photographs/any-photograph';

/** What the picture shows. */
export type Motif =
  | 'appliance'
  | 'bag'
  | 'bicycle'
  | 'boat'
  | 'book'
  | 'bottle'
  | 'box'
  | 'camera'
  | 'car'
  | 'chair'
  | 'coin'
  | 'frame'
  | 'gear'
  | 'house'
  | 'instrument'
  | 'lamp'
  | 'landscape'
  | 'paw'
  | 'person'
  | 'phone'
  | 'plane'
  | 'plant'
  | 'plate'
  | 'record'
  | 'ring'
  | 'screen'
  | 'shirt'
  | 'shoe'
  | 'speaker'
  | 'ticket'
  | 'tool'
  | 'truck'
  | 'watch';

export type Per = 'once' | 'hour' | 'night' | 'week' | 'month' | 'kilogram';

/** What we can guess about a kind of listing from what a market calls it. */
export interface Goods {
  readonly motif: Motif;
  /** What a photograph of it shows. */
  readonly subject?: Subject;
  /** One of them. A service comes with the word before who offers it. Without, the market's own word has to do. */
  readonly noun?: InEveryLanguage<string>;
  /** What most of them cost, in whole euros or whatever the market uses. */
  readonly from: number;
  readonly to: number;
  readonly per: Per;
  /** `place` and `service` have no brand and no model. */
  readonly nature: 'thing' | 'place' | 'service';
}

/** What one of them is called in English, German and Spanish. */
type Nouns = readonly [en: string, de: string, es: string];

const known =
  (nature: Goods['nature']) =>
  (
    words: RegExp,
    [en, de, es]: Nouns,
    motif: Motif,
    from: number,
    to: number,
    per: Per = 'once',
  ) =>
    ({
      words,
      goods: { motif, noun: { en, de, es }, from, to, per, nature },
    }) as const;
const thing = known('thing');
const place = known('place');
const service = known('service');

/** The first that fits wins, so the narrow ones come first. */
const KNOWN: readonly { readonly words: RegExp; readonly goods: Goods }[] = [
  thing(
    /\b(part|tyre|spare)s?\b/,
    ['Spare part', 'Ersatzteil', 'Recambio'],
    'gear',
    8,
    640,
  ),
  thing(
    /campers?|motorhome/,
    ['Camper', 'Wohnmobil', 'Autocaravana'],
    'truck',
    14_000,
    96_000,
  ),
  thing(
    /truck|lorr|trailer/,
    ['Truck', 'Lkw', 'Camión'],
    'truck',
    12_000,
    140_000,
  ),
  thing(
    /tractor|harvester|excavator/,
    ['Tractor', 'Traktor', 'Tractor'],
    'truck',
    9_000,
    190_000,
  ),
  thing(
    /farm|implement|plough/,
    ['Implement', 'Anbaugerät', 'Apero'],
    'truck',
    900,
    28_000,
  ),
  thing(
    /motor-?(bike|cycle)|scooter|moped/,
    ['Motorbike', 'Motorrad', 'Moto'],
    'bicycle',
    900,
    19_000,
  ),
  thing(
    /bike|bicycle/,
    ['Bike', 'Fahrrad', 'Bicicleta'],
    'bicycle',
    120,
    5_200,
  ),
  thing(
    /\b(car|van|suv|vehicle)s?\b/,
    ['Car', 'Auto', 'Coche'],
    'car',
    4_800,
    68_000,
  ),
  thing(/boat|yacht|sail/, ['Boat', 'Boot', 'Barco'], 'boat', 3_000, 320_000),
  thing(
    /aircraft|plane|helicopter|glider/,
    ['Aircraft', 'Flugzeug', 'Avioneta'],
    'plane',
    45_000,
    900_000,
  ),
  place(
    /parking|storage|garage/,
    ['Garage', 'Garage', 'Garaje'],
    'box',
    40,
    260,
    'month',
  ),
  place(
    /holiday|cabin|hotel|\bstay|guest ?house/,
    ['Cabin', 'Ferienhaus', 'Casa rural'],
    'house',
    60,
    420,
    'night',
  ),
  place(
    /office|commercial|warehouse|shop space|retail space/,
    ['Office', 'Büro', 'Oficina'],
    'house',
    900,
    12_000,
    'month',
  ),
  place(
    /\brooms?\b|flat ?share/,
    ['Room', 'Zimmer', 'Habitación'],
    'house',
    280,
    900,
    'month',
  ),
  place(
    /(home|house|flat|apartment|property)s?[ -](rental|to rent|for rent|to let)|\brent(al)?s?[ -](home|house|flat|apartment)/,
    ['Flat', 'Wohnung', 'Piso'],
    'house',
    480,
    3_400,
    'month',
  ),
  thing(
    /equipment|\bhire\b|\brental/,
    ['Cement mixer', 'Betonmischer', 'Hormigonera'],
    'tool',
    25,
    900,
    'week',
  ),
  place(
    /apartment|\bflats?\b/,
    ['Apartment', 'Wohnung', 'Piso'],
    'house',
    145_000,
    1_200_000,
  ),
  place(
    /house(?!hold)|\bhomes?\b(?!.*(decor|goods|service))|villa|property|real estate/,
    ['House', 'Haus', 'Casa'],
    'house',
    145_000,
    1_200_000,
  ),
  place(
    /\bland\b|\bplots?\b|field|forest/,
    ['Plot', 'Grundstück', 'Terreno'],
    'landscape',
    30_000,
    600_000,
  ),
  service(
    /business|franchise/,
    ['The business of', 'Betrieb von', 'Negocio de'],
    'house',
    40_000,
    900_000,
  ),
  thing(
    /shoe|sneaker|boot|trainer/,
    ['Sneaker', 'Sneaker', 'Zapatilla'],
    'shoe',
    35,
    340,
  ),
  thing(/watch/, ['Watch', 'Armbanduhr', 'Reloj'], 'watch', 90, 12_000),
  thing(
    /jewel|\brings?\b|necklace|bracelet/,
    ['Ring', 'Ring', 'Anillo'],
    'ring',
    60,
    6_500,
  ),
  thing(/bags?\b|backpack|purse/, ['Bag', 'Tasche', 'Bolso'], 'bag', 45, 3_400),
  thing(
    /cloth|fashion|dress|shirt|jacket|wear|costume/,
    ['Shirt', 'Hemd', 'Camisa'],
    'shirt',
    12,
    260,
  ),
  thing(
    /beauty|cosmetic|cream|perfume|skincare/,
    ['Cream', 'Creme', 'Crema'],
    'bottle',
    6,
    95,
  ),
  thing(
    /phone|mobile(?! plan)/,
    ['Phone', 'Handy', 'Móvil'],
    'phone',
    90,
    1_200,
  ),
  service(
    /mobile plan|tariff|sim\b/,
    ['Mobile plan from', 'Handytarif von', 'Tarifa móvil de'],
    'phone',
    6,
    60,
    'month',
  ),
  thing(/camera|lens/, ['Camera', 'Kamera', 'Cámara'], 'camera', 120, 3_800),
  thing(
    /audio|speaker|headphone|turntable|hi-?fi/,
    ['Speaker', 'Lautsprecher', 'Altavoz'],
    'speaker',
    35,
    1_900,
  ),
  thing(
    /website|domain|software|app\b|licen[cs]e|template|font|digital/,
    ['App', 'App', 'Aplicación'],
    'screen',
    9,
    490,
  ),
  thing(
    /computer|laptop|tablet|monitor|electronic/,
    ['Laptop', 'Laptop', 'Portátil'],
    'screen',
    180,
    2_900,
  ),
  thing(/game|console/, ['Game', 'Spiel', 'Juego'], 'screen', 9, 520),
  thing(
    /record|vinyl|\bcds?\b/,
    ['Record', 'Schallplatte', 'Vinilo'],
    'record',
    6,
    120,
  ),
  service(
    /course|class|lesson|workshop|tutor/,
    ['Course with', 'Kurs bei', 'Curso con'],
    'book',
    25,
    590,
  ),
  thing(/book|comic|magazine/, ['Book', 'Buch', 'Libro'], 'book', 3, 60),
  thing(
    /appliance|fridge|oven|washing/,
    ['Oven', 'Backofen', 'Horno'],
    'appliance',
    90,
    1_700,
  ),
  thing(
    /lamp|decor|\brugs?\b|vase|light/,
    ['Lamp', 'Lampe', 'Lámpara'],
    'lamp',
    14,
    420,
  ),
  thing(
    /furniture|sofa|chair|table|desk|shelf|bed\b/,
    ['Chair', 'Stuhl', 'Silla'],
    'chair',
    45,
    2_400,
  ),
  thing(
    /plant|flower|garden|seed/,
    ['Plant', 'Pflanze', 'Planta'],
    'plant',
    4,
    120,
  ),
  thing(
    /material|timber|tile|brick/,
    ['Box of tiles', 'Karton Fliesen', 'Caja de azulejos'],
    'box',
    3,
    240,
  ),
  thing(
    /tool|drill|saw|craft/,
    ['Drill', 'Bohrmaschine', 'Taladro'],
    'tool',
    9,
    690,
  ),
  thing(/wine|spirit|beer|drink/, ['Wine', 'Wein', 'Vino'], 'bottle', 6, 190),
  service(
    /restaurant|menu|dish|meal|catering/,
    ['Dinner by', 'Abendessen von', 'Cena de'],
    'plate',
    8,
    38,
  ),
  thing(
    /pharma|medicine|vitamin|health product/,
    ['Vitamins', 'Vitamine', 'Vitaminas'],
    'bottle',
    4,
    48,
  ),
  thing(
    /grocer|food|cheese|bread|vegetable|fruit/,
    ['Cheese', 'Käse', 'Queso'],
    'plate',
    2,
    24,
    'kilogram',
  ),
  thing(
    /livestock|cattle|horse|sheep|poultry/,
    ['Horse', 'Pferd', 'Caballo'],
    'paw',
    90,
    9_500,
  ),
  thing(
    /\bpets?\b|dog|cat\b|cats|pupp|kitten|animal/,
    ['Pet', 'Haustier', 'Mascota'],
    'paw',
    40,
    1_800,
  ),
  thing(
    /instrument|guitar|piano|violin/,
    ['Guitar', 'Gitarre', 'Guitarra'],
    'instrument',
    80,
    6_500,
  ),
  thing(
    /\bart\b|painting|print|sculpture/,
    ['Painting', 'Gemälde', 'Cuadro'],
    'frame',
    60,
    14_000,
  ),
  thing(
    /antique|collect|coin|stamp|trading card/,
    ['Coin', 'Münze', 'Moneda'],
    'coin',
    8,
    4_200,
  ),
  service(
    /ticket|event|concert|festival/,
    ['Ticket for', 'Ticket für', 'Entrada para'],
    'ticket',
    14,
    210,
  ),
  service(
    /travel|trip|tour|experience/,
    ['Tour with', 'Reise mit', 'Viaje con'],
    'landscape',
    35,
    2_400,
  ),
  service(
    /\bjobs?\b|vacanc|position/,
    ['Job with', 'Stelle bei', 'Empleo con'],
    'person',
    2_300,
    7_600,
    'month',
  ),
  service(
    /wedding|venue|performer/,
    ['Wedding with', 'Hochzeit mit', 'Boda con'],
    'ticket',
    240,
    6_000,
  ),
  service(
    /fitness|gym|membership/,
    ['Training with', 'Training mit', 'Entrenamiento con'],
    'person',
    19,
    95,
    'month',
  ),
  service(
    /service|freelanc|consult|clean|repair|care|translat|writing|doctor|therap/,
    ['Help from', 'Hilfe von', 'Ayuda de'],
    'person',
    22,
    110,
    'hour',
  ),
  thing(
    /solar/,
    ['Solar panel', 'Solarmodul', 'Panel solar'],
    'screen',
    240,
    1_400,
  ),
  thing(
    /machine|industrial|wholesale|energy|medical/,
    ['Machine', 'Maschine', 'Máquina'],
    'gear',
    250,
    38_000,
  ),
  thing(
    /toy|baby|sport|outdoor|gift|party/,
    ['Toy', 'Spielzeug', 'Juguete'],
    'box',
    6,
    480,
  ),
];

const ANYTHING: Goods = {
  motif: 'box',
  from: 15,
  to: 900,
  per: 'once',
  nature: 'thing',
};

/** By what a market calls it: the name of the listing type and its label. */
export function goodsOf(type: string, label = ''): Goods {
  const text = `${type} ${label}`.toLowerCase().replaceAll('-', ' ');
  const goods = KNOWN.find((one) => one.words.test(text))?.goods ?? ANYTHING;
  return { ...goods, subject: { type } };
}

/** A price somebody would really write down: 1,250 and not 1,247.31. */
export function roundPrice(price: number): number {
  if (price < 20) return Math.floor(price) + 0.9;
  const step = 10 ** Math.max(0, Math.floor(Math.log10(price)) - 1) / 2;
  return Math.max(1, Math.round(price / step) * step);
}
