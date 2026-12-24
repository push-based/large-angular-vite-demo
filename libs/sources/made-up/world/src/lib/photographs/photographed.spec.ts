/// <reference types="node" />
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { mergeConfiguration } from '@marketplace/core/configuration/util';
import { fixedClock } from '@marketplace/toolkit/testing';
import { draw } from '../artwork';
import { makeWorld } from '../world';
import { photographedOf } from './photographed';
import { placePictures } from './places';

const PUBLIC = join(process.cwd(), 'apps/marketplace/public');
const TYPES = [
  'art',
  'car',
  'collectible',
  'electronics',
  'fashion',
  'furniture',
  'grocery',
  'home-decor',
  'kitchen',
  'other',
  'solar-panel',
  'sport-toy',
  'tiles',
  'tool',
  'watch',
];
const PLACES = [
  'field',
  'flat',
  'hall',
  'house',
  'implement',
  'shop',
  'tractor',
  'workshop',
] as const;

const WORK = [
  '',
  'Baking',
  'Drawing',
  'Electrics',
  'Garden',
  'Moving',
  'Painting',
  'Plumbing',
  'Repair',
  'Sewing',
  'Woodwork',
];

const secondhand = mergeConfiguration({
  market: 'secondhand',
  catalog: {
    furniture: {
      label: 'Furniture',
      attributes: [
        {
          name: 'kind',
          label: 'Kind',
          type: 'single-choice',
          options: ['Seating', 'Tables', 'Desks'],
        },
        { name: 'colour', label: 'Colour', type: 'colour' },
      ],
    },
    boat: { label: 'Boats', attributes: [] },
  },
});

describe(photographedOf, () => {
  it('names only files that are there', () => {
    const things = TYPES.flatMap((type) =>
      photographedOf(type).flatMap(({ pictures }) => pictures('')),
    );
    const places = PLACES.flatMap((place) =>
      WORK.flatMap((kind) =>
        Array.from({ length: 24 }, (_, which) =>
          placePictures(place, which, '', kind),
        ).flat(),
      ),
    );

    const files = [...things, ...places].flatMap((picture) => [
      picture.src,
      ...(picture.smaller ?? []).map(({ src }) => src),
      ...(picture.turntable ? [picture.turntable.src] : []),
    ]);

    expect(files.length).toBeGreaterThan(500);
    expect(
      [...new Set(files)].filter((file) => !existsSync(join(PUBLIC, file))),
    ).toEqual([]);
  });

  it('has something of every kind it is asked for, and nothing for what nobody took a picture of', () => {
    expect(
      photographedOf('furniture', ['Beds']).every(
        ({ kind }) => kind === 'Beds',
      ),
    ).toBe(true);
    expect(photographedOf('furniture', ['Beds'])).not.toHaveLength(0);
    expect(photographedOf('submarine')).toEqual([]);
  });

  it('lets listings say what is on their picture', () => {
    const { listings } = makeWorld(secondhand, fixedClock().now());
    const furniture = listings.filter(({ type }) => type === 'furniture');

    expect(furniture.length).toBeGreaterThan(5);
    for (const { pictures, attributes, price } of furniture) {
      const thing = photographedOf('furniture').find(
        (one) => one.pictures('')[0].src === pictures[0].src,
      );
      expect(attributes['kind']).toBe(thing?.kind);
      expect(attributes['colour']).toBe(thing?.color);
      expect(['Seating', 'Tables', 'Desks']).toContain(thing?.kind);
      expect(price?.amount).toBeDefined();
    }
  });

  it('looks for a workshop that fits what is done there', () => {
    const [bathroom] = placePictures('workshop', 1, '', 'Plumbing');
    const [anywhere] = placePictures('workshop', 1, '', 'Something new');

    expect(bathroom.src).toMatch(/bathroom/);
    expect(anywhere.src).not.toBe(bathroom.src);
  });

  it('still draws what there is no photograph of', () => {
    expect(draw({ motif: 'shirt', hue: 10, alt: 'A shirt' }).src).toMatch(
      /^data:image\/svg/,
    );
    expect(
      draw({ motif: 'box', subject: { type: 'store' }, hue: 2, alt: 'A shop' }),
    ).toMatchObject({
      src: expect.stringMatching(/^\/demo\/places\//),
      alt: 'A shop',
    });
  });
});
