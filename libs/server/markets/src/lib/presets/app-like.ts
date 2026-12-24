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
  widget,
} from '../page-parts';
import { personalPages } from '../personal-pages';
import { WORK_PAGES } from '../work-pages';

export const appLike: Preset = {
  name: 'app-like',
  about: 'Bottom tabs, sheets and swiping.',
  configuration: {
    frame: 'bottom-tabs',
    pages: {
      ...WORK_PAGES,
      ...personalPages('personal/tabs', 'row', { tabsAt: 'bottom' }),
      [LANDING]: {
        template: 'endless-feed',
        options: { width: 'wide' },
        slots: {
          hero: [section('stack', ['blocks/heroes/search-hero'])],
          main: [
            section('stack', ['discovery/categories/category-grid']),
            section('stack', [PICKED_FOR_YOU]),
            section('stack', ['blocks/listings/listing-grid']),
            section('stack', ['discovery/deals/deal-of-the-day']),
            section('stack', [BECAUSE_YOU_LOOKED]),
          ],
          extra: [
            section('stack', [
              widget('blocks/calls-to-action/button-row', {
                title: 'Something to sell?',
                buttons: [
                  { label: 'Sell something', link: 'selling/overview' },
                  { label: 'See what you saved', link: 'discovery/saved' },
                ],
              }),
            ]),
          ],
        },
      },
      [RESULTS]: {
        template: 'filters-on-top',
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
              'search/results/result-grid',
              'search/results/no-results',
            ]),
          ],
        },
      },
      [DETAILS]: {
        template: 'compact',
        options: { unfolded: true, thumbnail: 'medium' },
        slots: {
          media: [section('stack', ['listing/details/gallery'])],
          summary: [section('stack', ['listing/details/key-facts'])],
          actions: [section('stack', ['purchase/bag/buy-box'])],
          main: [
            section('accordion', [
              labelled('Description', 'listing/details/description'),
              labelled('Details', 'listing/details/specifications'),
              labelled('Questions', 'listing/questions/questions-and-answers'),
            ]),
          ],
          side: [section('stack', ['listing/sellers/seller-card'])],
          related: [
            section('stack', ['discovery/recommendations/similar-listings']),
          ],
        },
      },
      [CHECKOUT]: {
        template: 'steps',
        slots: {
          main: [section('stack', ['account/addresses/address-picker'])],
        },
      },
    },
    interactions: {
      'opening-a-listing': 'side-panel',
      'pointing-at-a-card': 'lift',
      'swiping-a-card': 'save-or-skip',
      'loading-more': 'endless',
      'applying-filters': 'with-a-result-count',
      'adding-to-the-bag': 'fly-to-the-bag',
      'moving-a-carousel': 'drag',
      'appearing-on-screen': 'one-after-another',
      'changing-page': 'slide',
      'picking-a-variant': 'open-a-sheet',
      'viewing-images': 'swipe-down-to-close',
      searching: 'full-screen',
      scrolling: 'hide-header-on-the-way-down',
      sharing: 'system-menu',
      waiting: 'skeleton',
      confirming: 'hold-to-confirm',
      'showing-feedback': 'toast',
    },
  },
};
