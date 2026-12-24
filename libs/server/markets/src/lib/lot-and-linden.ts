import { attribute } from '@marketplace/server/kinds';
import { MarketDefinition } from './market-definition';
import {
  BROWSING,
  COMPANY,
  MEMBERS,
  RUNNING,
  SELLING,
  SHOPPING,
} from './module-groups';
import {
  ASK_THE_SELLER,
  BECAUSE_YOU_LOOKED,
  DETAILS,
  HOW_IT_WORKS,
  LANDING,
  labelled,
  section,
  widget,
} from './page-parts';
import { auctionHouse } from './presets';

/** Art under the hammer. */
export const lotAndLinden: MarketDefinition = {
  description: 'Paintings, prints and sculpture under the hammer, every week.',
  preset: auctionHouse,
  configuration: {
    market: 'lot-and-linden',
    name: 'Lot & Linden',
    language: 'en',
    currency: 'EUR',
    theme: {
      'color-primary': '#7c1f30',
      'color-on-primary': '#ffffff',
      'color-background': '#f9f8f6',
      'color-surface': '#eeebe5',
      'color-text': '#1b1917',
      'color-text-muted': '#5d5852',
      'color-border': '#d5cfc5',
      'color-focus': '#1f5673',
      radius: '2px',
      shadow: '0 4px 16px rgb(27 25 23 / 14%)',
      'font-body': '"Gill Sans", "Gill Sans MT", Calibri, sans-serif',
      'font-heading': '"Baskerville", "Libre Baskerville", Georgia, serif',
    },
    texts: {
      [HOW_IT_WORKS]:
        'Look at the lots, ask for a condition report, then bid until the hammer falls. We keep your payment until the work is with you.',
      'What are you looking for?': 'Artist, title or lot number',
    },
    modules: [
      ...BROWSING,
      ...COMPANY,
      ...SHOPPING,
      ...SELLING,
      ...MEMBERS,
      ...RUNNING,
      'discovery/events',
      'listing/history',
      'purchase/auctions',
      'purchase/escrow',
      'communication/messages',
    ],
    catalog: {
      art: {
        label: 'Art',
        attributes: [
          attribute('kind', 'Kind', 'single-choice', {
            options: [
              'Paintings',
              'Prints',
              'Sculpture',
              'Photographs',
              'Drawings',
            ],
            filter: 'list',
            onCard: true,
            required: true,
          }),
          attribute('artist', 'Artist', 'person-or-company', {
            settings: { who: 'person' },
            onCard: true,
            required: true,
          }),
          attribute('made', 'Made in', 'number', {
            settings: { format: 'year' },
            filter: 'range',
          }),
          attribute('dimensions', 'Dimensions', 'dimensions', { unit: 'cm' }),
          attribute('technique', 'Technique', 'multiple-choice', {
            options: ['Oil', 'Watercolour', 'Etching', 'Bronze', 'Charcoal'],
            filter: 'list',
          }),
          attribute('signed', 'Signed', 'yes-or-no', { filter: 'yes-no' }),
          attribute('estimate', 'Estimate', 'price', {
            settings: { range: true },
            onCard: true,
            group: 'The sale',
          }),
          attribute('lot', 'Lot', 'number', { group: 'The sale' }),
          attribute('viewing', 'On view', 'date-range', { group: 'The sale' }),
          attribute('condition', 'Condition', 'grade', {
            options: ['Excellent', 'Very good', 'Good', 'Restored'],
            filter: 'list',
            group: 'Condition',
          }),
          attribute('framed', 'Framed', 'yes-or-no', {
            filter: 'yes-no',
            group: 'Condition',
          }),
          attribute('provenance', 'Provenance', 'text', {
            settings: { format: 'long' },
            group: 'Papers',
          }),
          attribute('certificate', 'Certificate', 'certificate', {
            group: 'Papers',
            options: ['Certificate of authenticity'],
          }),
          attribute('origin', 'Country', 'country', { filter: 'list' }),
        ],
      },
    },
    navigation: [
      { label: 'This week', path: '', icon: 'home' },
      { label: 'All lots', path: 'search/results', icon: 'gavel' },
      {
        label: 'Calendar',
        path: 'discovery/events',
        icon: 'calendar',
        module: 'discovery/events',
      },
      {
        label: 'My bids',
        path: 'purchase/auctions/my-bids',
        icon: 'list',
        module: 'purchase/auctions',
      },
    ],
    pages: {
      [LANDING]: {
        slots: {
          main: [
            section('stack', ['blocks/listings/listing-carousel']),
            section('stack', [
              widget('purchase/auctions/bid-history', {
                title: 'Under the hammer right now',
                show: 'latest',
                count: 6,
              }),
            ]),
            section('stack', ['discovery/events/upcoming-events']),
            section('stack', [BECAUSE_YOU_LOOKED]),
            section('stack', ['discovery/categories/category-grid']),
          ],
        },
      },
      [DETAILS]: {
        template: 'split-screen',
        slots: {
          summary: [
            section('stack', [
              'listing/details/key-facts',
              'purchase/auctions/countdown',
              { widget: 'purchase/auctions/bid-box', design: 'live' },
            ]),
          ],
          side: [
            section('stack', ['listing/sellers/seller-card', ASK_THE_SELLER]),
          ],
          main: [
            section('tabs', [
              labelled('About this lot', 'listing/details/description'),
              labelled('Details', 'listing/details/specifications'),
              labelled('Bids', 'purchase/auctions/bid-history'),
            ]),
          ],
        },
      },
    },
    notifications: [
      { topic: 'auction.outbid', show: 'banner' },
      { topic: 'message.received', show: 'toast' },
      { topic: 'order.shipped', show: 'toast' },
    ],
  },
  // Whoever is outbid has to know before the hammer falls.
  sources: {
    notifications: [{ use: 'message-provider' }],
    'media-asset': [{ use: 'media-host' }],
  },
};
