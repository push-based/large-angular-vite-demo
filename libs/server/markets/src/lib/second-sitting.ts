import { attribute, furniture } from '@marketplace/server/kinds';
import { MarketDefinition } from './market-definition';
import {
  BROWSING,
  COMPANY,
  MEMBERS,
  PRODUCT,
  RUNNING,
  SELLING,
  SHOPPING,
} from './module-groups';
import {
  DETAILS,
  HOW_IT_WORKS,
  LANDING,
  greeting,
  section,
} from './page-parts';
import { appLike } from './presets';

/** Furniture that had another home first. */
export const secondSitting: MarketDefinition = {
  description: 'Furniture with a past, picked up close to home.',
  preset: appLike,
  configuration: {
    market: 'second-sitting',
    name: 'Second Sitting',
    language: 'en',
    currency: 'EUR',
    theme: {
      'color-primary': '#a5402a',
      'color-on-primary': '#ffffff',
      'color-background': '#fef9f3',
      'color-surface': '#f7ebdd',
      'color-text': '#33211a',
      'color-text-muted': '#6e554a',
      'color-border': '#e4d2be',
      'color-focus': '#1f5f7a',
      radius: '18px',
      shadow: '0 6px 18px rgb(51 33 26 / 12%)',
      'font-body': '"SF Pro Rounded", "Nunito Sans", system-ui, sans-serif',
      'font-heading': '"SF Pro Rounded", "Nunito Sans", system-ui, sans-serif',
    },
    texts: {
      [HOW_IT_WORKS]:
        'Look around near you, ask about the scratches, then make an offer. Pick it up, or let somebody bring it.',
      'What are you looking for?': 'A table, a lamp, an armchair',
    },
    modules: [
      ...BROWSING,
      ...COMPANY,
      ...PRODUCT,
      ...SHOPPING,
      ...SELLING,
      ...MEMBERS,
      ...RUNNING,
      'discovery/deals',
      'search/photo-search',
      'search/map-search',
      'search/wanted',
      'listing/location',
      'purchase/offers',
      'purchase/reservations',
    ],
    catalog: {
      furniture,
      lamp: {
        label: 'Lamps and decor',
        attributes: [
          attribute('kind', 'Kind', 'single-choice', {
            options: [
              'Lamps',
              'Mirrors and frames',
              'Vases',
              'Textiles',
              'Clocks',
            ],
            filter: 'list',
            required: true,
          }),
          attribute('condition', 'Condition', 'grade', {
            options: ['Like new', 'Good', 'Marks of use', 'For repair'],
            filter: 'list',
            onCard: true,
          }),
          attribute('height', 'Height', 'measurement', { unit: 'cm' }),
          attribute('colour', 'Colour', 'colour', { filter: 'list' }),
          attribute('energy', 'Energy class', 'grade', {
            settings: { coloured: true },
          }),
          attribute('works', 'Works', 'yes-or-no', {
            filter: 'yes-no',
            onCard: true,
          }),
          attribute('pickup', 'Pick up in', 'place', { onCard: true }),
          attribute('story', 'Its story', 'text', {
            settings: { format: 'long' },
          }),
        ],
      },
    },
    navigation: [
      { label: 'Home', path: '', icon: 'home' },
      { label: 'Search', path: 'search/results', icon: 'search' },
      {
        label: 'Sell',
        path: 'selling/onboarding',
        icon: 'plus',
        module: 'selling/onboarding',
      },
      {
        label: 'Saved',
        path: 'discovery/saved',
        icon: 'heart',
        module: 'discovery/saved',
      },
    ],
    pages: {
      [LANDING]: greeting({
        title: 'Furniture with a past',
        text: 'Tables, lamps and armchairs from people nearby, ready to be picked up.',
      }),
      [DETAILS]: {
        template: 'compact',
        slots: {
          main: [
            section('stack', ['listing/details/description']),
            section('stack', ['listing/details/specifications']),
          ],
        },
      },
    },
    notifications: [
      { topic: 'offer.received', show: 'banner' },
      { topic: 'offer.accepted', show: 'banner' },
      { topic: 'question.asked', show: 'toast' },
      { topic: 'search.new-match', show: 'toast' },
    ],
  },
  // Sofas are heavy: somebody else brings them, and tells what that costs.
  sources: {
    shipment: [{ use: 'shipping-provider' }],
    quote: [{ use: 'shipping-provider' }],
  },
};
