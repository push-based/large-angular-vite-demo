import { Preset } from '../market-definition';
import {
  CHECKOUT,
  DETAILS,
  LANDING,
  RESULTS,
  SEEN_BEFORE,
  labelled,
  section,
} from '../page-parts';
import { personalPages } from '../personal-pages';
import { WORK_PAGES } from '../work-pages';

export const tradeCounter: Preset = {
  name: 'trade counter',
  about: 'Tables, bulk orders, keyboard use.',
  configuration: {
    frame: 'dashboard',
    theme: { motion: '0s' },
    pages: {
      ...WORK_PAGES,
      ...personalPages('personal/side-menu', 'groups', { card: false }),
      [LANDING]: {
        template: 'search-first',
        slots: {
          hero: [section('stack', ['blocks/heroes/search-hero'])],
          main: [
            section('stack', ['discovery/categories/category-menu']),
            section('columns', [
              'discovery/deals/deal-of-the-day',
              'discovery/trends/price-index',
            ]),
            section('stack', [SEEN_BEFORE]),
            section('stack', ['blocks/listings/listing-grid']),
          ],
        },
      },
      [RESULTS]: {
        template: 'table',
        slots: {
          summary: [
            section('stack', [
              'search/filters/active-filters',
              'search/results/sort-menu',
            ]),
          ],
          filters: [section('stack', ['search/filters/quick-filters'])],
          main: [
            section('stack', [
              'search/results/result-list',
              'search/results/no-results',
            ]),
          ],
        },
      },
      [DETAILS]: {
        template: 'compact',
        options: { unfolded: true, thumbnail: 'small' },
        slots: {
          media: [section('stack', ['listing/details/gallery'])],
          summary: [
            section('stack', [
              'listing/details/key-facts',
              'listing/availability/stock-level',
            ]),
          ],
          actions: [section('stack', ['purchase/bag/buy-box'])],
          main: [
            section('tabs', [
              labelled('Details', 'listing/details/specifications'),
              labelled('Documents', 'listing/details/documents'),
              labelled('Description', 'listing/details/description'),
            ]),
          ],
          side: [section('stack', ['listing/sellers/seller-card'])],
          related: [
            section('stack', ['discovery/recommendations/bought-together']),
          ],
        },
      },
      [CHECKOUT]: {
        template: 'accordion',
        slots: {
          main: [section('stack', ['account/addresses/address-picker'])],
        },
      },
    },
    interactions: {
      'opening-a-listing': 'expand-in-place',
      'pointing-at-a-card': 'show-buttons',
      'swiping-a-card': 'show-actions',
      'loading-more': 'pages',
      'applying-filters': 'at-once',
      'adding-to-the-bag': 'count-on-the-button',
      'moving-a-carousel': 'arrows',
      'appearing-on-screen': 'nothing',
      'changing-page': 'nothing',
      searching: 'on-enter',
      scrolling: 'normal',
      waiting: 'spinner',
      confirming: 'undo-afterwards',
      'showing-feedback': 'banner',
    },
  },
};
