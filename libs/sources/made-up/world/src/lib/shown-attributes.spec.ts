import { Chance } from './chance';
import { goodsOf } from './goods';
import {
  aroundToday,
  exampleValue,
  fits,
  shownValue,
} from './shown-attributes';

const today = new Date('2026-03-19T18:00:00Z');
const price = { amount: 1_000, currency: 'EUR' };

describe(shownValue, () => {
  it('asks about as much as others do', () => {
    const attribute = { name: 'market-price', example: 480 };

    const prices = drawMany(attribute).filter((one) => typeof one === 'number');

    expect(prices.length).toBeGreaterThan(40);
    expect(Math.min(...prices)).toBeGreaterThanOrEqual(850);
    expect(Math.max(...prices)).toBeLessThanOrEqual(1_200);
  });

  it('ends with the price of today, and was as much higher before', () => {
    const attribute = {
      name: 'price-history',
      example: ['May | 1500', 'June | 1000'],
    };

    const values = drawMany(attribute).filter(Boolean);

    expect(values[0]).toEqual(['May | 1500', 'June | 1000']);
    expect(shown({ ...attribute, price: 60 })).toEqual([
      'May | 90',
      'June | 60',
    ]);
  });

  it('takes any of the levels, and sometimes says nothing', () => {
    const attribute = {
      name: 'condition',
      options: ['New', 'Good'],
      example: 'Good',
    };

    expect(new Set(drawMany(attribute))).toEqual(
      new Set(['New', 'Good', undefined]),
    );
  });

  function shown({
    price: amount,
    ...attribute
  }: {
    price: number;
    name: string;
    example: unknown;
  }) {
    const always = { happens: () => false } as unknown as Chance;
    return shownValue(
      attribute,
      { price: { amount, currency: 'EUR' }, today },
      always,
    );
  }

  function drawMany(attribute: Parameters<typeof shownValue>[0]) {
    return Array.from({ length: 100 }, (_, index) =>
      shownValue(attribute, { price, today }, new Chance(`shown ${index}`)),
    );
  }
});

describe(fits, () => {
  it.each([
    ['service-history', 'Tractor', true],
    ['service-history', 'Bread', false],
    ['service-history', 'Sneakers', false],
    ['delivers-to', 'House', false],
    ['around-here', 'House', true],
    ['taken-days', 'Holiday cabin', true],
    ['taken-days', 'Watch', false],
    ['market-price', 'Bread', true],
  ])('says whether %s belongs to %s: %s', (name, what, expected) => {
    expect(fits(name, goodsOf(what))).toBe(expected);
  });
});

describe(exampleValue, () => {
  it('takes what belongs together, and starts again after the last one', () => {
    expect(
      [0, 1, 2].map((which) =>
        exampleValue([84_000, 31_500], which, { price, today }),
      ),
    ).toEqual([84_000, 31_500, 84_000]);
  });

  it('writes amounts in the currency of the market', () => {
    const deposit = { amount: 300, currency: 'EUR' };

    expect(
      exampleValue([deposit], 0, {
        price: { ...price, currency: 'CHF' },
        today,
      }),
    ).toEqual({
      amount: 300,
      currency: 'CHF',
    });
  });

  it('asks less for many than for one', () => {
    const steps = ['10 | -10%', '50 | -25%'];

    expect(exampleValue([steps], 0, { price, today })).toEqual([
      '10 | 900.00',
      '50 | 750.00',
    ]);
  });
});

describe(aroundToday, () => {
  it('finds or draws the pictures an example only names', () => {
    const [boat, shirt] = aroundToday(
      ['drawn:boat:200:0 | At the quay', 'drawn:shirt:200:0 | On a hanger'],
      today,
    ) as string[];

    expect(boat).toMatch(/^\/demo\/goods\/.+\.avif \| At the quay$/);
    expect(shirt).toMatch(/^data:image\/svg\+xml,.+ \| On a hanger$/);
    expect(shirt.split('|')).toHaveLength(2);
  });

  it('moves days along, and leaves everything else alone', () => {
    const times = [
      '2026-03-08 | 10:00 | 5 places',
      '2026-03-30 | 16:30 | 1 place',
      'By appointment',
    ];

    expect(aroundToday(times, today)).toEqual([
      '2026-03-18 | 10:00 | 5 places',
      '2026-04-09 | 16:30 | 1 place',
      'By appointment',
    ]);
    expect(aroundToday(12, today)).toBe(12);
  });
});
