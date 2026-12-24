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

export const denseMarketplace: Preset = {
  name: 'dense marketplace',
  about: 'Many listings, tables, quick filters.',
  configuration: {
    frame: 'header-and-footer',
    pages: {
      ...WORK_PAGES,
      ...personalPages('personal/side-menu', 'groups', { card: false }),
      [LANDING]: {
        template: 'search-first',
        slots: {
          hero: [section('stack', ['blocks/heroes/search-hero'])],
          main: [
            section('stack', ['discovery/categories/category-grid']),
            section('stack', [PICKED_FOR_YOU]),
            section('stack', ['blocks/listings/listing-grid']),
            section('columns', [
              'discovery/trends/trending-now',
              'discovery/landing/market-highlights',
            ]),
            section('stack', [BECAUSE_YOU_LOOKED]),
          ],
          extra: [
            section('stack', ['blocks/showcases/seller-grid']),
            section('stack', ['discovery/landing/trust-strip']),
          ],
        },
      },
      [RESULTS]: {
        template: 'filters-beside',
        slots: {
          summary: [
            section(
              'stack',
              [
                'search/filters/quick-filters',
                'search/filters/active-filters',
                'search/results/sort-menu',
              ],
              { gap: 'small' },
            ),
          ],
          filters: [
            section('stack', [
              'search/filters/price-histogram',
              'search/filters/filter-panel',
              'search/saved-searches/save-this-search',
            ]),
          ],
          main: [
            section('stack', [
              'search/results/result-list',
              'search/results/no-results',
            ]),
          ],
        },
      },
      [DETAILS]: {
        template: 'sticky-summary',
        slots: {
          media: [section('stack', ['listing/details/gallery'])],
          summary: [
            section('stack', [
              'listing/details/key-facts',
              'purchase/offers/offer-button',
              'listing/sellers/seller-card',
            ]),
          ],
          main: [
            section('tabs', [
              labelled('Details', 'listing/details/specifications'),
              labelled('Description', 'listing/details/description'),
              labelled('Documents', 'listing/details/documents'),
              labelled('Questions', 'listing/questions/questions-and-answers'),
            ]),
          ],
          related: [
            section('stack', [
              'listing/sellers/more-from-this-seller',
              'discovery/recommendations/similar-listings',
            ]),
          ],
        },
      },
      [CHECKOUT]: {
        template: 'one-page',
        slots: {
          main: [section('stack', ['account/addresses/address-picker'])],
        },
      },
    },
    interactions: {
      'opening-a-listing': 'new-tab',
      'pointing-at-a-card': 'show-buttons',
      'swiping-a-card': 'next-image',
      'loading-more': 'pages',
      'applying-filters': 'at-once',
      'moving-a-carousel': 'arrows',
      'appearing-on-screen': 'nothing',
      'changing-page': 'nothing',
      searching: 'as-you-type',
      scrolling: 'normal',
      waiting: 'skeleton',
      confirming: 'ask-first',
      'showing-feedback': 'toast',
    },
  },
};
