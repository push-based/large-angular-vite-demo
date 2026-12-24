import { Preset } from '../market-definition';
import {
  BECAUSE_YOU_LOOKED,
  CHECKOUT,
  DETAILS,
  LANDING,
  PICKED_FOR_YOU,
  RESULTS,
  labelled,
  section,
} from '../page-parts';
import { personalPages } from '../personal-pages';
import { WORK_PAGES } from '../work-pages';

export const cleanShop: Preset = {
  name: 'clean shop',
  about: 'Lots of white space, few choices per screen.',
  configuration: {
    frame: 'header-and-footer',
    pages: {
      ...WORK_PAGES,
      ...personalPages('personal/side-menu', 'groups'),
      [LANDING]: {
        template: 'shop-window',
        slots: {
          hero: [section('stack', ['blocks/heroes/search-hero'])],
          main: [
            section('stack', ['discovery/categories/category-grid']),
            section('stack', [PICKED_FOR_YOU]),
            section('stack', ['blocks/listings/listing-carousel']),
            section('stack', [BECAUSE_YOU_LOOKED]),
            section('stack', ['discovery/collections/collection-grid']),
          ],
          extra: [
            section('stack', ['discovery/landing/trust-strip']),
            section('stack', ['discovery/landing/newsletter-signup']),
          ],
        },
      },
      [RESULTS]: {
        template: 'filters-beside',
        slots: {
          summary: [
            section('stack', [
              'search/filters/active-filters',
              'search/results/sort-menu',
            ]),
          ],
          filters: [section('stack', ['search/filters/filter-panel'])],
          main: [
            section('stack', [
              'search/results/result-grid',
              'search/results/no-results',
            ]),
          ],
        },
      },
      [DETAILS]: {
        template: 'two-columns',
        slots: {
          media: [section('stack', ['listing/details/gallery'])],
          summary: [
            section('stack', [
              'listing/details/key-facts',
              'listing/variants/variant-picker',
              'purchase/bag/buy-box',
              'listing/availability/stock-level',
            ]),
          ],
          main: [
            section('accordion', [
              labelled('Description', 'listing/details/description'),
              labelled('Details', 'listing/details/specifications'),
              labelled('Reviews', 'listing/reviews/review-list'),
            ]),
          ],
          side: [section('stack', ['listing/sellers/seller-card'])],
          related: [
            section('stack', [
              'discovery/recommendations/similar-listings',
              'discovery/recommendations/recently-viewed',
            ]),
          ],
        },
      },
      [CHECKOUT]: {
        template: 'one-page',
        slots: {
          main: [section('stack', ['account/addresses/address-picker'])],
          summary: [
            section('stack', [
              { widget: 'purchase/bag/bag-summary', options: { button: '' } },
            ]),
          ],
        },
      },
    },
    interactions: {
      'opening-a-listing': 'go-to-the-page',
      'pointing-at-a-card': 'second-image',
      'swiping-a-card': 'next-image',
      'loading-more': 'button',
      'applying-filters': 'at-once',
      'adding-to-the-bag': 'message',
      'moving-a-carousel': 'arrows',
      'appearing-on-screen': 'fade',
      'changing-page': 'fade',
      searching: 'as-you-type',
      scrolling: 'shrinking-header',
      waiting: 'skeleton',
      confirming: 'undo-afterwards',
      'showing-feedback': 'toast',
    },
  },
};
