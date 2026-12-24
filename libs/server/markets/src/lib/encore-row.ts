import { ticket } from '@marketplace/server/kinds';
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
  BECAUSE_YOU_LOOKED,
  DETAILS,
  HOW_IT_WORKS,
  LANDING,
  section,
} from './page-parts';
import { appLike } from './presets';

/** Concert tickets that change hands at a fair price. A dark market. */
export const encoreRow: MarketDefinition = {
  description: 'Concert tickets from fans to fans, never above what they cost.',
  preset: appLike,
  configuration: {
    market: 'encore-row',
    name: 'Encore Row',
    language: 'en',
    currency: 'EUR',
    theme: {
      'color-primary': '#ff7a59',
      'color-on-primary': '#210a04',
      'color-background': '#131016',
      'color-surface': '#211c27',
      'color-text': '#f7f3f0',
      'color-text-muted': '#bdb2c0',
      'color-border': '#3d3546',
      'color-success': '#6fd39a',
      'color-warning': '#f2c14e',
      'color-danger': '#ff8a8a',
      'color-focus': '#9ad1ff',
      radius: '12px',
      shadow: '0 10px 30px rgb(0 0 0 / 55%)',
      'font-body': '"Futura", "Century Gothic", "Trebuchet MS", sans-serif',
      'font-heading': '"Futura", "Century Gothic", "Trebuchet MS", sans-serif',
    },
    texts: {
      [HOW_IT_WORKS]:
        'Find the concert and pick your seats. Nobody asks more than the ticket cost, and we keep your payment until you are in.',
      'What are you looking for?': 'Artist, city or venue',
    },
    modules: [
      ...BROWSING,
      ...COMPANY,
      ...PRODUCT,
      ...SHOPPING,
      ...SELLING,
      ...MEMBERS,
      ...RUNNING,
      'discovery/events',
      'discovery/trends',
      'search/map-search',
      'listing/location',
      'purchase/reservations',
      'venues/*',
    ],
    catalog: {
      ticket,
    },
    navigation: [
      { label: 'Tonight', path: '', icon: 'home' },
      { label: 'Find tickets', path: 'search/results', icon: 'search' },
      {
        label: 'Calendar',
        path: 'discovery/events',
        icon: 'calendar',
        module: 'discovery/events',
      },
      {
        label: 'Saved',
        path: 'discovery/saved',
        icon: 'heart',
        module: 'discovery/saved',
      },
    ],
    pages: {
      [LANDING]: {
        template: 'endless-feed',
        slots: {
          hero: [section('stack', ['blocks/heroes/event-hero'])],
          main: [
            section('stack', ['blocks/listings/listing-carousel']),
            section('stack', ['discovery/events/upcoming-events']),
            section('stack', [BECAUSE_YOU_LOOKED]),
            section('stack', ['discovery/trends/trending-now']),
          ],
        },
      },
      [DETAILS]: {
        template: 'compact',
        slots: {
          main: [section('stack', ['listing/details/description'])],
        },
      },
    },
    interactions: { 'pointing-at-a-card': 'lift' },
    notifications: [
      { topic: 'search.new-match', show: 'banner' },
      { topic: 'listing.price-dropped', show: 'toast' },
      { topic: 'order.placed', show: 'toast' },
    ],
  },
  // Refunds and questions before a concert go to people who answer at night.
  sources: {
    payment: [{ use: 'payment-provider' }],
    case: [{ use: 'support-tool' }],
  },
};
