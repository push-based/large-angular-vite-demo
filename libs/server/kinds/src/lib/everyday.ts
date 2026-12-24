import {
  AttributeDefinition,
  ListingType,
} from '@marketplace/core/configuration/util';
import { attribute } from './parts';

/**
 * What everything in a department store has in common: a kind, a state, who made
 * it and where it comes from. The questions of one department come after.
 */
const everyday = (
  label: string,
  kinds: readonly string[],
  ...own: readonly AttributeDefinition[]
): ListingType => ({
  label,
  attributes: [
    attribute('kind', 'Kind', 'single-choice', {
      options: kinds,
      filter: 'list',
      required: true,
    }),
    attribute('condition', 'Condition', 'grade', {
      options: ['New', 'Like new', 'Good', 'Marks of use'],
      filter: 'list',
      onCard: true,
      required: true,
    }),
    attribute('ships-from', 'Ships from', 'country', {
      filter: 'list',
      onCard: true,
    }),
    attribute('brand', 'Brand', 'person-or-company', {
      settings: { who: 'brand' },
      filter: 'list',
    }),
    attribute('colour', 'Colour', 'colour', { filter: 'list' }),
    ...own,
  ],
});

const WARRANTY = attribute('warranty', 'Warranty', 'duration', {
  unit: 'years',
});
const WORKS = attribute('works', 'Works', 'yes-or-no', { filter: 'yes-no' });
const HEIGHT = attribute('height', 'Height', 'measurement', { unit: 'cm' });

export const electronics = everyday(
  'Electronics',
  ['Cameras', 'Audio', 'Televisions', 'Computers and games', 'Optics'],
  WORKS,
  WARRANTY,
);

export const homeDecor = everyday(
  'Home and light',
  ['Lamps', 'Mirrors and frames', 'Vases', 'Textiles', 'Clocks'],
  HEIGHT,
);

export const kitchen = everyday(
  'Kitchen',
  ['Pots and pans', 'Tableware', 'Small appliances'],
  attribute('dishwasher', 'Can go in the dishwasher', 'yes-or-no', {
    filter: 'yes-no',
  }),
);

export const tool = everyday(
  'Tools and garden',
  ['Hand tools', 'Power tools', 'Workshop', 'Garden'],
  WORKS,
  WARRANTY,
);

export const sportToy = everyday(
  'Games and sport',
  ['Games', 'Sports', 'Music', 'Models'],
  attribute('from-age', 'For ages from', 'number', { filter: 'range' }),
);

export const fashion = everyday('Fashion', [
  'Bags',
  'Watches',
  'Hats and glasses',
  'Boots',
]);

export const art = everyday(
  'Art',
  ['Paintings', 'Prints', 'Drawings', 'Sculpture'],
  HEIGHT,
  attribute('signed', 'Signed', 'yes-or-no', { filter: 'yes-no' }),
);
