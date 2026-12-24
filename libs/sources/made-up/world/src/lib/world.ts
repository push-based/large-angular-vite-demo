import { AUCTION_SALES, LEDGER_ACCOUNTS } from './finance-names';
import type { AttributeDefinition } from '@marketplace/core/catalog/util';
import type {
  ListingType,
  MarketConfiguration,
} from '@marketplace/core/configuration/util';
import type { Picture } from '@marketplace/core/media/util';
import type { Money } from '@marketplace/toolkit/money';
import { draw } from './artwork';
import { attributeValue } from './attribute-values';
import { WORLD_WORKFLOWS } from './automation';
import { Chance } from './chance';
import {
  CompanyKind,
  CompanyWorld,
  isCompanyKind,
  makeCompany,
} from './company';
import { WORLD_COURSES, WORLD_VEHICLES } from './fleet-staff';
import { WORLD_ASSETS, WORLD_CARRIERS, WORLD_PLANS } from './planned-things';
import { describe } from './descriptions';
import { MADE_UP_FORMS, formAbout } from './form-about';
import { examplesOf } from './examples/examples-of';
import { WORLD_APPS, WORLD_KEYS, WORLD_WEBHOOKS } from './developers';
import { Goods, Per, goodsOf, roundPrice } from './goods';
import { InEveryLanguage, Language, languageOf } from './languages';
import {
  MarketingKind,
  MarketingWorld,
  isMarketingKind,
  makeMarketing,
} from './marketing';
import { agreeingFacts } from './shoe-facts';
import { shoePictures } from './shoe-pictures';
import { exampleValue, fits, shownValue } from './shown-attributes';
import {
  BRANDS,
  CITIES,
  City,
  MODELS,
  personName,
  shopName,
  streetName,
} from './made-up-names';
import { SAID_ANYWHERE } from './said-anywhere';
import { Photographed, photographedOf } from './photographs/photographed';
import { placeOf, placePictures } from './photographs/places';
import { titleOf, titleOfPhotographed } from './titles';
import { VenueKind, VenueWorld, makeVenues } from './venues';
import { versionsOf } from './versions';
import { WORDS } from './words';

export interface WorldPerson {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: 'member' | 'seller' | 'staff';
  readonly city: City;
  /** Where they live, by the id of the address. */
  readonly addressId: string;
}
export interface WorldAddress {
  readonly id: string;
  readonly userId: string;
  readonly label: string;
  readonly street: string;
  readonly city: City;
}
export interface WorldSeller {
  readonly id: string;
  readonly name: string;
  readonly userId: string;
  readonly kind: 'private' | 'professional';
  readonly city: City;
  readonly addressId: string;
}
export interface WorldCategory {
  readonly id: string;
  readonly name: string;
  readonly path: string;
  readonly parentId?: string;
  /** The listing type it holds. */
  readonly type: string;
  readonly goods: Goods;
}
export type SaleMode =
  | 'fixed-price'
  | 'offers'
  | 'auction'
  | 'rental'
  | 'booking'
  | 'contact';
export type WorldStatus =
  | 'draft'
  | 'review'
  | 'live'
  | 'reserved'
  | 'paused'
  | 'sold'
  | 'expired'
  | 'rejected';
export interface WorldListing {
  readonly id: string;
  readonly type: string;
  readonly status: WorldStatus;
  readonly title: string;
  readonly description: string;
  readonly goods: Goods;
  readonly price: Money;
  readonly per: Per;
  readonly saleMode: SaleMode;
  readonly sellerId: string;
  readonly sellerName: string;
  readonly categoryId: string;
  readonly categoryName: string;
  readonly attributes: Readonly<Record<string, unknown>>;
  readonly pictures: readonly Picture[];
  readonly city: City;
  readonly publishedAt: string;
}
export interface WorldOrder {
  readonly id: string;
  readonly number: string;
  readonly buyerId: string;
  readonly sellerId: string;
  readonly lines: readonly {
    readonly listing: WorldListing;
    readonly quantity: number;
  }[];
  readonly subtotal: Money;
  readonly delivery: Money;
  readonly tax: Money;
  readonly total: Money;
  readonly addressId: string;
  readonly status:
    | 'placed'
    | 'paid'
    | 'preparing'
    | 'ready'
    | 'shipped'
    | 'delivered'
    | 'returned'
    | 'cancelled';
  readonly placedAt: string;
}
interface NamedThing {
  readonly id: string;
  readonly name: string;
}

/** What other things point at, so a name is the same wherever it is written. */
export interface World {
  /** What people there write in. */
  readonly language: Language;
  readonly people: readonly WorldPerson[];
  readonly addresses: readonly WorldAddress[];
  readonly sellers: readonly WorldSeller[];
  readonly categories: readonly WorldCategory[];
  readonly listings: readonly WorldListing[];
  readonly orders: readonly WorldOrder[];
  readonly clients: readonly NamedThing[];
  readonly markets: readonly NamedThing[];
  readonly promotions: readonly NamedThing[];
  readonly conversations: readonly NamedThing[];
  /** Halls and events. Made when somebody first asks: most markets have none. */
  readonly venues: VenueWorld;
  /** Jobs and who applied. Made when somebody first asks, like the halls. */
  readonly marketing: MarketingWorld;
  /** What visitors can fill in. */
  readonly forms: readonly NamedThing[];
  /** Behind the shop. Made when somebody first asks: most markets never do. */
  readonly company: CompanyWorld;
  /** Somebody to write or buy something. The buyer to sign in as is chosen often. */
  somebody(chance: Chance): WorldPerson;
  nameOf(kind: WorldKind, id: string): string | undefined;
}
export type WorldKind =
  | 'ledger-account'
  | 'auction-sale'
  | 'user'
  | 'address'
  | 'seller'
  | 'category'
  | 'listing'
  | 'order'
  | 'client'
  | 'market'
  | 'promotion'
  | 'conversation'
  | 'form'
  | 'workflow'
  | 'app'
  | 'api-key'
  | 'webhook'
  | 'vehicle'
  | 'course'
  | 'plan'
  | 'asset'
  | 'carrier'
  | CompanyKind
  | MarketingKind
  | VenueKind;

const DAY = 86_400_000;
const FALLBACK: ListingType = { label: 'Item', attributes: [] };
const PICTURE: InEveryLanguage<string> = {
  en: 'picture',
  de: 'Bild',
  es: 'foto',
};
const SUBJECTS = [
  'Is it still available?',
  'Picking it up on Friday',
  'A question about the size',
  'Can you hold it for me?',
  'Thank you!',
  'Where is my parcel?',
  'More pictures, please',
];
const OFFERS = [
  'Welcome',
  'Spring clean',
  'Free delivery week',
  'Second one half price',
  'Early birds',
  'Thank you',
];
const COMPANIES = [
  'Alder Group',
  'Fennwick Trade',
  'Lumenary Media',
  'Oskelund Haus',
  'Tarnwick Motors',
  'Velmora Retail',
];

const idOf = (number: number) => `demo:${number}`;
const count = <T>(length: number, make: (number: number) => T): readonly T[] =>
  Array.from({ length }, (_, index) => make(index + 1));
/** Every one gets a name of its own: a second "Welcome" is "Welcome 2". */
const numbered = (names: readonly string[], number: number) => {
  const round = Math.floor((number - 1) / names.length);
  return names[(number - 1) % names.length] + (round ? ` ${round + 1}` : '');
};
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\d]+/gu, '-')
    .replace(/^-|-$/g, '');

/** Everything that exists on the first day of the demo. The same market always gets the same. */
export function makeWorld(market: MarketConfiguration, now: Date): World {
  const chanceFor = (what: string) =>
    new Chance(`${market.market}/world/${what}`);
  const language = languageOf(market.language);
  const people = makePeople();
  const sellers = makeSellers(people);
  const categories = makeCategories(market);
  const listings = makeListings(
    market,
    now,
    { sellers, categories },
    chanceFor('listings'),
    180,
  );
  const somebody = (chance: Chance) =>
    // The first is who most people sign in as, the next two sell and moderate.
    chance.happens(0.2)
      ? people[0]
      : people[chance.between(3, people.length - 1)];
  const world = {
    language,
    people,
    sellers,
    categories,
    listings,
    addresses: makeAddresses(people, language),
    orders: makeOrders(
      market,
      now,
      { people, sellers, listings, somebody },
      chanceFor('orders'),
    ),
    clients: count(60, (number) => ({
      id: idOf(number),
      name: numbered(COMPANIES, number),
    })),
    markets: count(60, (number) => ({
      id: idOf(number),
      name:
        number === 1
          ? market.name || 'This market'
          : `${COMPANIES[number % COMPANIES.length].split(' ')[0]} ${CITIES[number % CITIES.length].name}${number > 24 ? ` ${Math.ceil(number / 24)}` : ''}`,
    })),
    promotions: count(60, (number) => ({
      id: idOf(number),
      name: numbered(OFFERS, number),
    })),
    conversations: count(80, (number) => ({
      id: idOf(number),
      name: SUBJECTS[number % SUBJECTS.length],
    })),
    forms: count(MADE_UP_FORMS, (number) => ({
      id: idOf(number),
      name: formAbout(language, number - 1).name,
    })),
  };
  const names: Readonly<
    Partial<Record<WorldKind, ReadonlyMap<string, string>>>
  > = {
    user: named(people),
    'ledger-account': new Map(
      LEDGER_ACCOUNTS.map(([, name], index) => [`demo:${index + 1}`, name]),
    ),
    'auction-sale': new Map(
      AUCTION_SALES.map((name, index) => [`demo:${index + 1}`, name]),
    ),
    address: new Map(
      world.addresses.map(({ id, street, city }) => [
        id,
        `${street}, ${city.name}`,
      ]),
    ),
    seller: named(sellers),
    category: named(categories),
    listing: new Map(listings.map(({ id, title }) => [id, title])),
    order: new Map(world.orders.map(({ id, number }) => [id, number])),
    client: named(world.clients),
    market: named(world.markets),
    promotion: named(world.promotions),
    conversation: named(world.conversations),
    form: named(world.forms),
    workflow: named(WORLD_WORKFLOWS),
    app: named(WORLD_APPS),
    'api-key': named(WORLD_KEYS),
    webhook: named(WORLD_WEBHOOKS),
    vehicle: named(WORLD_VEHICLES),
    course: named(WORLD_COURSES),
    plan: named(WORLD_PLANS),
    asset: named(WORLD_ASSETS),
    carrier: named(WORLD_CARRIERS),
  };
  let company: CompanyWorld | undefined;
  const behindTheShop = () =>
    (company ??= makeCompany(world, market.market, market.currency));
  let venues: VenueWorld | undefined;
  const halls = () =>
    (venues ??= makeVenues(people, market.market, market.currency, now));
  let marketing: MarketingWorld | undefined;
  const jobs = () => (marketing ??= makeMarketing(world, market.market));
  return {
    ...world,
    somebody,
    get company() {
      return behindTheShop();
    },
    get marketing() {
      return jobs();
    },
    get venues() {
      return halls();
    },
    nameOf: (kind, id) => {
      const whole = id.includes(':') ? id : `demo:${id}`;
      const known = names[kind];
      if (known) return known.get(whole);
      if (isMarketingKind(kind)) return jobs().nameOf(kind, whole);
      return isCompanyKind(kind)
        ? behindTheShop().nameOf(kind, whole)
        : halls().nameOf(kind as VenueKind, whole);
    },
  };
}

const named = (things: readonly NamedThing[]) =>
  new Map(things.map(({ id, name }) => [id, name]));

function makePeople(): readonly WorldPerson[] {
  return count(80, (number) => {
    const name = personName(number);
    return {
      id: idOf(number),
      name,
      email: `${slug(name).replace('-', '.')}@mail.invalid`,
      role:
        number === 3 || number % 27 === 0 || (number > 65 && number < 78)
          ? 'staff'
          : number === 2 || (number > 4 && number < 64)
            ? 'seller'
            : 'member',
      city: CITIES[number % CITIES.length],
      addressId: idOf(number),
    };
  });
}

/** One for everybody, and a second one for the first twenty. */
function makeAddresses(
  people: readonly WorldPerson[],
  language: Language,
): readonly WorldAddress[] {
  return count(100, (number) => {
    const person = people[(number - 1) % people.length];
    const isFirst = number <= people.length;
    return {
      id: idOf(number),
      userId: person.id,
      label: isFirst ? 'Home' : 'Work',
      street: streetName(number, language),
      city: isFirst ? person.city : CITIES[(number * 3) % CITIES.length],
    };
  });
}

/** The first one belongs to the seller people can sign in as. */
function makeSellers(people: readonly WorldPerson[]): readonly WorldSeller[] {
  return count(60, (number) => {
    const {
      id: userId,
      name,
      city,
      addressId,
    } = people[number === 1 ? 1 : number + 2];
    const isShop = number === 1 || number % 3 !== 0;
    return {
      id: idOf(number),
      name: isShop ? shopName(number) : name,
      userId,
      kind: isShop ? 'professional' : 'private',
      city,
      addressId,
    };
  });
}

/** One for each listing type, and a few below it: its first choice, or a mood. */
function makeCategories({
  catalog,
  language,
}: MarketConfiguration): readonly WorldCategory[] {
  const { moods } = WORDS[languageOf(language)];
  const all: WorldCategory[] = [];
  for (const [type, { label, attributes }] of typesOf(catalog)) {
    const parentId = idOf(all.length + 1);
    const goods = goodsOf(type, label);
    all.push({ id: parentId, name: label, path: slug(label), type, goods });
    const choice = attributes.find(isMainChoice)?.options ?? [];
    for (const name of [...new Set([...choice.slice(0, 6), ...moods])].slice(
      0,
      9,
    )) {
      const path = `${slug(label)}-${slug(name)}`;
      all.push({
        id: idOf(all.length + 1),
        name,
        path,
        parentId,
        type,
        goods: { ...goods, subject: { type, kind: name } },
      });
    }
  }
  return all;
}

const typesOf = (
  catalog: MarketConfiguration['catalog'],
): readonly (readonly [string, ListingType])[] => {
  const types = Object.entries(catalog);
  return types.length ? types : [['item', FALLBACK]];
};
const isMainChoice = ({ type, options = [] }: AttributeDefinition) =>
  type === 'single-choice' && options.length > 2;

/** @param chance another one gives other listings, for systems that have their own */
export function makeListings(
  market: MarketConfiguration,
  now: Date,
  { sellers, categories }: Pick<World, 'sellers' | 'categories'>,
  chance: Chance,
  length: number,
): readonly WorldListing[] {
  const types = typesOf(market.catalog);
  const language = languageOf(market.language);
  const things = new Map(
    types.map(([type, { attributes }]) => [
      type,
      inAnyOrder(
        photographedOf(type, attributes.find(isMainChoice)?.options),
        new Chance(`${market.market}/things/${type}`),
      ),
    ]),
  );
  return count(length, (number) => {
    const [type, definition] = types[(number - 1) % types.length];
    const goods = goodsOf(type, definition.label);
    const choice = definition.attributes.find(isMainChoice);
    const round = Math.floor((number - 1) / types.length);
    const all = things.get(type) ?? [];
    const thing = all.at(round % all.length);
    // Those who can be signed in as have more to look at.
    const seller = number % 6 === 1 ? sellers[0] : chance.pick(sellers);
    const price = {
      amount: roundPrice(
        chance.mostlyLow((thing ?? goods).from, (thing ?? goods).to),
      ),
      currency: market.currency,
    };
    const about = {
      price,
      city: seller.city,
      brand: chance.pick(BRANDS),
      model: `${chance.pick(MODELS)} ${chance.between(1, 9)}`,
      motif: goods.motif,
      per: goods.per,
      today: now,
      language,
    };
    // What widgets show. Drawn apart, so a new one leaves everything else as it was.
    const apart = new Chance(`${market.market}/shown/${number}`);
    const examples = examplesOf(language, type);
    const which = exampleFor(
      thing?.kind,
      choice && examples[choice.name],
      apart.between(0, 11),
    );
    const attributes: Record<string, unknown> = {};
    for (const attribute of definition.attributes) {
      const written = examples[attribute.name];
      const from = written ? apart : chance;
      // Not everybody fills in everything.
      if (!attribute.required && !attribute.onCard && from.happens(0.08))
        continue;
      const value = written
        ? exampleValue(written, which, about)
        : attributeValue(chance, attribute, about);
      if (value !== undefined) attributes[attribute.name] = value;
    }
    if (thing)
      Object.assign(attributes, saidBy(thing, choice, definition.attributes));
    const versions = versionsOf(
      { goods, definitions: definition.attributes, attributes, language },
      apart,
    );
    // There is only the one in the picture. Of food there is more, by weight.
    if (versions && (!thing || goods.motif === 'plate'))
      attributes['variants'] ??= versions;
    for (const attribute of SAID_ANYWHERE) {
      if (attribute.name === 'variants' || !fits(attribute.name, goods))
        continue;
      const value = shownValue(attribute, about, apart);
      if (value !== undefined) attributes[attribute.name] ??= value;
    }
    // Only where people can see the condition do the rest have to agree with it.
    const saysCondition = definition.attributes.some(
      ({ name }) => name === 'condition',
    );
    if (goods.motif === 'shoe' && saysCondition)
      Object.assign(attributes, agreeingFacts(attributes, price, now, apart));
    const own = categories.filter((category) => category.type === type);
    const category =
      own.find(({ name }) => choice && name === attributes[choice.name]) ??
      chance.pick(own);
    const kind = choice && attributes[choice.name];
    const title = thing
      ? titleOfPhotographed(thing, { ...about, goods }, chance)
      : titleOf(
          {
            ...about,
            goods,
            label: definition.label,
            kind: typeof kind === 'string' ? kind : undefined,
          },
          chance,
        );
    const hue = chance.between(0, 359);
    return {
      id: idOf(number),
      type,
      status: statusOf(new Chance(`${market.market}/status/${number}`)),
      title,
      description: describe(
        { goods, city: seller.city.name, language },
        new Chance(`${market.market}/description/${number}`),
      ),
      goods,
      price,
      per: goods.per,
      saleMode: saleModeOf(market, goods, chance),
      sellerId: seller.id,
      sellerName: seller.name,
      categoryId: category.id,
      categoryName: category.name,
      attributes,
      pictures: numberedPictures(
        thing?.pictures(title) ??
          picturesOf(
            {
              goods: { ...goods, subject: { type, kind: category.name } },
              attributes,
              language,
              title,
              hue,
            },
            chance.between(2, 4),
            goods.motif === 'truck' && kind ? which : round,
          ),
        title,
        language,
      ),
      city: seller.city,
      publishedAt: new Date(
        now.getTime() - chance.mostlyLow(0.1, 120) * DAY,
      ).toISOString(),
    };
  });
}

/** Every one once, and always in the same order. */
const inAnyOrder = <T>(all: readonly T[], chance: Chance): readonly T[] =>
  all
    .map((one) => ({ one, at: chance.next() }))
    .sort((a, b) => a.at - b.at)
    .map(({ one }) => one);

/** Which of the examples is about this kind, starting to look at one of them. */
function exampleFor(
  kind: string | undefined,
  kinds: readonly unknown[] = [],
  start: number,
): number {
  const next = kinds.findIndex(
    (_, index) => kinds[(start + index) % kinds.length] === kind,
  );
  return next < 0 ? start : start + next;
}

/** What people see in the picture anyway: the kind, the colour, what it is made of. */
function saidBy(
  { kind, color, material }: Photographed,
  choice: AttributeDefinition | undefined,
  definitions: readonly AttributeDefinition[],
): Readonly<Record<string, unknown>> {
  const colored = definitions.find(({ type }) => type === 'colour');
  const made = definitions.find(
    ({ options }) => material && options?.includes(material),
  );
  return {
    ...(choice && { [choice.name]: kind }),
    ...(colored && color && { [colored.name]: color }),
    ...(made && {
      [made.name]: made.type === 'multiple-choice' ? [material] : material,
    }),
  };
}

/** The first says what it is, the others which picture they are. */
const numberedPictures = (
  pictures: readonly Picture[],
  title: string,
  language: Language,
): readonly Picture[] =>
  pictures.map((picture, index) => ({
    ...picture,
    alt: index ? `${title}, ${PICTURE[language]} ${index + 1}` : title,
  }));

/** A sneaker in both of its colours, from all sides, a place from several. Anything else as often as somebody drew it. */
function picturesOf(
  {
    goods,
    attributes,
    language,
    title,
    hue,
  }: {
    readonly goods: Goods;
    readonly attributes: Readonly<Record<string, unknown>>;
    readonly language: Language;
    readonly title: string;
    readonly hue: number;
  },
  length: number,
  which: number,
): readonly Picture[] {
  const colors = goods.motif === 'shoe' ? colorsIn(attributes) : [];
  const { kind } = attributes;
  if (colors.length)
    return colors.flatMap((color) =>
      shoePictures({
        kind: typeof kind === 'string' ? kind : undefined,
        color,
        language,
        alt: title,
      }),
    );
  const place = goods.subject && placeOf(goods.subject.type);
  if (place) return placePictures(place, which, title, goods.subject?.kind);
  return count(length, (view) =>
    draw({ motif: goods.motif, hue, view: view - 1, alt: title }),
  );
}

/** The colours it comes in, its own first. */
function colorsIn({
  variants,
}: Readonly<Record<string, unknown>>): readonly string[] {
  const names = Array.isArray(variants)
    ? variants.map((one) => /=([^=;|]+?) #/.exec(String(one))?.[1])
    : [];
  return [...new Set(names)].filter((name) => name !== undefined);
}

const statusOf = (chance: Chance): WorldStatus =>
  chance.weighted({
    live: 40,
    reserved: 2,
    paused: 2,
    sold: 4,
    draft: 2,
    review: 2,
    expired: 1,
    rejected: 1,
  });

/** Only ways of selling this market switched on. */
function saleModeOf(
  { modules }: MarketConfiguration,
  { per, nature }: Goods,
  chance: Chance,
): SaleMode {
  if (per === 'night') return 'booking';
  if (per !== 'once' && per !== 'kilogram')
    return nature === 'service' ? 'contact' : 'rental';
  const can = (module: string) => !modules.length || modules.includes(module);
  if (can('purchase/auctions') && chance.happens(0.18)) return 'auction';
  if (can('purchase/offers') && chance.happens(0.35)) return 'offers';
  return nature === 'place' ? 'contact' : 'fixed-price';
}

const TAX = 20;

/** What the three people to sign in as find in their orders, so that no page is empty for them. */
const TO_LOOK_AT = [
  'placed',
  'shipped',
  'delivered',
  'delivered',
  'returned',
  'cancelled',
] as const;

function makeOrders(
  { currency }: MarketConfiguration,
  now: Date,
  {
    people,
    sellers,
    listings,
    somebody,
  }: Pick<World, 'people' | 'sellers' | 'listings' | 'somebody'>,
  chance: Chance,
): readonly WorldOrder[] {
  const euros = (amount: number): Money => ({
    amount: Math.round(amount * 100) / 100,
    currency,
  });
  return count(120, (number) => {
    const first = chance.pick(listings);
    const more = listings.filter(
      ({ sellerId, id }) => sellerId === first.sellerId && id !== first.id,
    );
    const lines = [first, ...(chance.happens(0.3) ? more.slice(0, 1) : [])].map(
      (listing) => ({
        listing,
        quantity: listing.price.amount < 100 ? chance.between(1, 3) : 1,
      }),
    );
    const subtotal = lines.reduce(
      (sum, { listing, quantity }) => sum + listing.price.amount * quantity,
      0,
    );
    const delivery = subtotal > 500 ? 0 : 5.9;
    const seller = sellers.find(({ id }) => id === first.sellerId);
    const row = Math.floor((number - 1) / 3);
    // Each time somebody else is first, or every third claim is about the same person.
    const wanted =
      row < TO_LOOK_AT.length
        ? people[(number - 1 + row) % 3]
        : somebody(chance);
    // Nobody buys from themselves.
    const buyer = wanted.id === seller?.userId ? people[0] : wanted;
    const status =
      TO_LOOK_AT[row] ??
      chance.weighted({
        placed: 1,
        paid: 1,
        preparing: 2,
        ready: 1,
        shipped: 3,
        delivered: 9,
        returned: 1,
        cancelled: 1,
      });
    // What is still on its way was ordered a few days ago, not last year.
    const days = ['delivered', 'returned', 'cancelled'].includes(status)
      ? chance.mostlyLow(8, 300)
      : chance.mostlyLow(0.1, 7);
    return {
      id: idOf(number),
      number: `A-${10_400 + number}`,
      buyerId: buyer.id,
      sellerId: first.sellerId,
      lines,
      subtotal: euros(subtotal),
      delivery: euros(delivery),
      tax: euros(((subtotal + delivery) * TAX) / (100 + TAX)),
      total: euros(subtotal + delivery),
      addressId: buyer.addressId,
      status,
      placedAt: new Date(now.getTime() - days * DAY).toISOString(),
    };
  });
}
