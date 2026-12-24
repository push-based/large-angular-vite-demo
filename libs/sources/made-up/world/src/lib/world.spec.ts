import type { AttributeDefinition } from '@marketplace/core/catalog/util';
import { mergeConfiguration } from '@marketplace/core/configuration/util';
import { fixedClock } from '@marketplace/toolkit/testing';
import { goodsOf } from './goods';
import { makeWorld } from './world';

const homes = mergeConfiguration({
  market: 'homes',
  currency: 'CHF',
  modules: ['purchase/offers'],
  catalog: {
    apartment: {
      label: 'Apartment',
      attributes: [
        { name: 'rooms', label: 'Rooms', type: 'number', required: true },
        {
          name: 'floor-area',
          label: 'Floor area',
          type: 'measurement',
          unit: 'm²',
          required: true,
        },
        {
          name: 'heating',
          label: 'Heating',
          type: 'single-choice',
          options: ['Gas', 'Heat pump', 'Wood'],
          required: true,
        },
      ],
    },
  },
});

describe(makeWorld, () => {
  it('gives the same market the same world every time', () => {
    const { now } = fixedClock();

    expect(makeWorld(homes, now()).listings).toEqual(
      makeWorld(homes, now()).listings,
    );
  });

  it('fills in what the catalog asks about, with values it allows', () => {
    const { listings } = makeWorld(homes, fixedClock().now());

    const heating = new Set(
      listings.map(({ attributes }) => attributes['heating']),
    );
    expect(heating).toEqual(new Set(['Gas', 'Heat pump', 'Wood']));
    expect(listings[0].attributes).toMatchObject({
      rooms: expect.any(Number),
      'floor-area': { value: expect.any(Number), unit: 'm²' },
    });
  });

  it('says about a pair of shoes what belongs together, where somebody thought of it', () => {
    const attributes = [
      { name: 'cushioning', label: 'Cushioning', type: 'number' },
      { name: 'tread', label: 'Tread left', type: 'measurement', unit: 'mm' },
    ];
    const shoes = mergeConfiguration({
      market: 'shoes',
      catalog: { shoe: { label: 'Shoes', attributes } },
    });

    const { listings } = makeWorld(shoes, fixedClock().now());

    const softest = listings.filter(
      ({ attributes }) => attributes['cushioning'] === 9,
    );
    expect(
      new Set(softest.map(({ attributes }) => attributes['tread'])),
    ).toEqual(new Set([{ value: 4.4, unit: 'mm' }, undefined]));
  });

  it('wears a pair down as far as its condition says', () => {
    const attributes: readonly AttributeDefinition[] = [
      {
        name: 'condition',
        label: 'Condition',
        type: 'single-choice',
        options: ['New with box', 'Worn'],
      },
      { name: 'tread', label: 'Tread left', type: 'measurement', unit: 'mm' },
    ];
    const shoes = mergeConfiguration({
      market: 'shoes',
      catalog: { shoe: { label: 'Shoes', attributes } },
    });

    const { listings } = makeWorld(shoes, fixedClock().now());

    const treadOf = (condition: string) =>
      listings
        .filter(({ attributes }) => attributes['condition'] === condition)
        .flatMap(({ attributes: { tread } }) =>
          tread ? [tread as { value: number }] : [],
        );
    expect(treadOf('New with box').map(({ value }) => value)).toEqual(
      treadOf('New with box').map(() => 5),
    );
    expect(treadOf('Worn').length).toBeGreaterThan(0);
    expect(treadOf('Worn').filter(({ value }) => value > 4)).toEqual([]);
  });

  it('shows a pair from all sides, in both of its colours', () => {
    const shoes = mergeConfiguration({
      market: 'shoes',
      catalog: {
        shoe: {
          label: 'Shoes',
          attributes: [],
        },
      },
    });

    const { listings } = makeWorld(shoes, fixedClock().now());

    const [{ pictures }] = listings;
    expect(pictures).toHaveLength(8);
    expect(new Set(pictures.map(({ color }) => color)).size).toBe(2);
    expect(pictures[0]).toMatchObject({
      isCutOut: true,
      turntable: { columns: 6, rows: 4 },
    });
  });

  it.each(['demo:1', 'demo:3'])(
    'has orders of every kind for %s, who people sign in as',
    (id) => {
      const { orders } = makeWorld(homes, fixedClock().now());

      const kinds = orders
        .filter(({ buyerId }) => buyerId === id)
        .map(({ status }) => status);
      expect(kinds).toEqual(
        expect.arrayContaining([
          'placed',
          'delivered',
          'returned',
          'cancelled',
        ]),
      );
    },
  );

  it('says what help somebody offers', () => {
    const trades = mergeConfiguration({
      market: 'trades',
      catalog: {
        service: {
          label: 'Home service',
          attributes: [
            {
              name: 'trade',
              label: 'Trade',
              type: 'single-choice',
              options: ['Painting', 'Plumbing', 'Chimneys'],
              required: true,
            },
          ],
        },
      },
    });
    const { listings } = makeWorld(trades, fixedClock().now());

    const helpers = new Set(listings.map(({ title }) => title.split(':')[0]));
    expect(helpers).toEqual(new Set(['Painter', 'Plumber', 'Chimneys']));
  });

  it('asks a price that fits, in the money of the market', () => {
    const prices = makeWorld(homes, fixedClock().now()).listings.map(
      ({ price }) => price,
    );

    expect(Math.min(...prices.map(({ amount }) => amount))).toBeGreaterThan(
      100_000,
    );
    expect(new Set(prices.map(({ currency }) => currency))).toEqual(
      new Set(['CHF']),
    );
  });

  it('only sells in ways that are switched on', () => {
    const { listings } = makeWorld(homes, fixedClock().now());

    expect(new Set(listings.map(({ saleMode }) => saleMode))).toEqual(
      new Set(['offers', 'contact']),
    );
  });

  it('keeps most listings on sale, and not all', () => {
    const { listings } = makeWorld(homes, fixedClock().now());

    const live = listings.filter(({ status }) => status === 'live').length;
    expect(live).toBeGreaterThan(listings.length / 2);
    expect(live).toBeLessThan(listings.length);
  });

  it('lets nobody buy from themselves', () => {
    const { orders, sellers } = makeWorld(homes, fixedClock().now());

    const own = orders.filter(({ buyerId, sellerId }) =>
      sellers.some(({ id, userId }) => id === sellerId && userId === buyerId),
    );
    expect(own).toEqual([]);
  });
});

describe(goodsOf, () => {
  it.each([
    ['home-rental', 'Flat to rent', 'house', 'month'],
    ['sneaker', 'Sneaker', 'shoe', 'once'],
    ['job', 'Job', 'person', 'month'],
    ['whatsit', 'Whatsit', 'box', 'once'],
  ])('knows what a %s is', (type, label, motif, per) => {
    expect(goodsOf(type, label)).toMatchObject({ motif, per });
  });
});

describe('what sellers write', () => {
  const home = { apartment: { label: 'Whatever', attributes: [] } };
  const tractor = { tractor: { label: 'Tractores', attributes: [] } };
  const course = { course: { label: 'Courses', attributes: [] } };

  it.each([
    [
      'en',
      home,
      /^Apartment on (Old Market|Mill Lane|[A-Z][a-z]+ [A-Z][a-z]+), /,
    ],
    ['de', home, /^Wohnung (in der|im|am) \S.*, /],
    [
      'es',
      home,
      /^Piso en (la|el) (calle|callejón|camino|plaza|paseo|muelle|cuesta|avenida) .+, /,
    ],
    ['es-ES', tractor, /^(Tractor )?[A-Z]\S+.* \d$/],
    ['en', tractor, /^[A-Z]\S+.* \d( tractor)?$/],
    ['de', course, /^Kurs bei \S+ \S+, /],
  ])(
    'is a title in the language of the market: %s',
    (language, catalog, form) => {
      const { listings } = makeWorld(
        mergeConfiguration({ market: 'one', language, catalog }),
        fixedClock().now(),
      );

      expect(
        listings.map(({ title }) => title).filter((title) => !form.test(title)),
      ).toEqual([]);
    },
  );

  it('names one of what the category holds', () => {
    const attribute = {
      name: 'kind',
      label: 'Kind',
      type: 'single-choice',
      options: ['Rugs', 'Mirrors', 'Table lamps'],
    };
    const market = mergeConfiguration({
      market: 'attic',
      catalog: {
        decor: {
          label: 'Lamps and decor',
          attributes: [{ ...attribute, required: true }],
        },
      },
    });

    const titles = makeWorld(market, fixedClock().now())
      .listings.filter(({ attributes }) => attributes['kind'] === 'Rugs')
      .map(({ title }) => title);

    expect(titles.filter((title) => !/ \d( rug)?$/.test(title))).toEqual([]);
    expect(titles.some((title) => title.endsWith(' rug'))).toBe(true);
  });

  it('is a description in the language of the market, without the title above it', () => {
    const { listings } = makeWorld(
      mergeConfiguration({ market: 'hafen', language: 'de', catalog: home }),
      fixedClock().now(),
    );

    const [{ title, description }] = listings;
    expect(description).toMatch(/Bahnhof|Dächer|Nachbarschaft/);
    expect(description).not.toContain(title);
  });

  it('has addresses the way people there write them', () => {
    const addressIn = (language: string) =>
      makeWorld(
        mergeConfiguration({ market: 'one', language }),
        fixedClock().now(),
      ).addresses[0].street;

    expect(['en', 'de', 'es'].map(addressIn)).toEqual([
      '8 Mill Lane',
      'Mühlengasse 8',
      'Callejón del Molino, 8',
    ]);
  });
});
