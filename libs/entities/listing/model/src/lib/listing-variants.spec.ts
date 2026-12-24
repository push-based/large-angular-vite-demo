import type { Listing } from './listing';
import { asVariant, chosenVariant, listingVariants } from './listing-variants';

const LISTING = {
  id: 'demo:1',
  price: { amount: 80, currency: 'EUR' },
  quantity: 6,
  pictures: [
    { src: '/moss.jpg', alt: 'Moss' },
    { src: '/sand.jpg', alt: 'Sand' },
  ],
  attributes: {
    variants: [
      'Colour=Moss #6b7d4f; Size=M | 0 | 1',
      'Colour=Moss #6b7d4f; Size=L | 4 | 1',
      'Colour=Sand #d8c3a5; Size=M | 2 | 2 | 95',
    ],
  },
} as unknown as Listing;

describe(listingVariants, () => {
  it('knows what each one is, how it looks and how many there are', () => {
    expect(listingVariants(LISTING)[2]).toEqual({
      id: 'sand-m',
      options: { Colour: 'Sand', Size: 'M' },
      left: 2,
      isAvailable: true,
      image: 1,
      price: { amount: 95, currency: 'EUR' },
      colors: { Sand: '#d8c3a5' },
    });
  });

  it('is empty where there is only one version', () => {
    expect(listingVariants({ ...LISTING, attributes: {} })).toEqual([]);
  });
});

describe(chosenVariant, () => {
  it('is the first one left before anybody chose', () => {
    expect(chosenVariant(LISTING)?.id).toBe('moss-l');
  });

  it('completes what somebody left open', () => {
    expect(chosenVariant(LISTING, { Size: 'M' })?.id).toBe('sand-m');
  });

  it('also shows what is sold out, to whoever asked for it', () => {
    expect(chosenVariant(LISTING, { Colour: 'Moss', Size: 'M' })?.id).toBe(
      'moss-m',
    );
  });

  it('is the first one where all are sold out', () => {
    const attributes = { variants: ['Size=M | 0', 'Size=L | 0'] };

    expect(chosenVariant({ ...LISTING, attributes })).toMatchObject({
      id: 'm',
      isAvailable: false,
    });
  });

  it("doesn't mind an old link", () => {
    expect(chosenVariant(LISTING, { Colour: 'Pink' })?.id).toBe('moss-l');
  });
});

describe(asVariant, () => {
  it('shows its own pictures from all sides, and none of another colour', () => {
    const pictures = ['moss', 'moss-back', 'sand', 'sand-back'].map((name) => ({
      src: `/${name}.jpg`,
      alt: name,
    }));
    const listing = {
      ...LISTING,
      pictures,
      attributes: {
        variants: [
          'Colour=Moss; Size=M | 4 | 1',
          'Colour=Sand; Size=M | 2 | 3',
        ],
      },
    } as unknown as Listing;

    const sand = asVariant(listing, chosenVariant(listing, { Colour: 'Sand' }));

    expect(sand.pictures.map(({ alt }) => alt)).toEqual(['sand', 'sand-back']);
  });

  it('has the price, the number and the picture of that version', () => {
    const sand = asVariant(LISTING, chosenVariant(LISTING, { Colour: 'Sand' }));

    expect(sand.price.amount).toBe(95);
    expect(sand.quantity).toBe(2);
    expect(sand.pictures.map(({ alt }) => alt)).toEqual(['Sand', 'Moss']);
  });
});
