import { Preset } from '../market-definition';
import {
  BECAUSE_YOU_LOOKED,
  CHECKOUT,
  DETAILS,
  LANDING,
  RESULTS,
  labelled,
  section,
} from '../page-parts';
import { personalPages } from '../personal-pages';
import { WORK_PAGES } from '../work-pages';

export const magazine: Preset = {
  name: 'magazine',
  about: 'Stories first, large pictures.',
  configuration: {
    frame: 'magazine',
    pages: {
      ...WORK_PAGES,
      ...personalPages('personal/tabs', 'row', { side: 'below' }),
      [LANDING]: {
        template: 'magazine',
        slots: {
          hero: [section('stack', ['blocks/heroes/editorial-hero'])],
          main: [
            section('stack', ['discovery/guides/guide-teaser']),
            section('stack', ['blocks/listings/listing-carousel']),
            section('stack', ['blocks/text/quote']),
            section('stack', ['discovery/collections/collection-grid']),
            section('stack', [BECAUSE_YOU_LOOKED]),
          ],
          extra: [
            section('stack', [
              'discovery/guides/related-guides',
              'discovery/landing/newsletter-signup',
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
              'search/results/result-gallery',
              'search/results/no-results',
            ]),
          ],
        },
      },
      [DETAILS]: {
        template: 'long-story',
        slots: {
          media: [section('stack', ['listing/details/gallery'])],
          summary: [
            section('stack', [
              'listing/details/key-facts',
              'purchase/bag/buy-box',
            ]),
          ],
          main: [
            section('stack', ['listing/details/description'], {
              width: 'reading',
            }),
            section('stack', ['listing/details/specifications']),
            section('stack', ['listing/reviews/review-list']),
          ],
          side: [
            section('stack', [
              labelled('Seller', 'listing/sellers/seller-card'),
            ]),
          ],
          related: [
            section('stack', [
              'discovery/guides/related-guides',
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
      'opening-a-listing': 'go-to-the-page',
      'pointing-at-a-card': 'nothing',
      'swiping-a-card': 'nothing',
      'loading-more': 'button',
      'applying-filters': 'at-once',
      'moving-a-carousel': 'drag',
      'appearing-on-screen': 'slide',
      'changing-page': 'picture-grows-into-the-next-page',
      searching: 'full-screen',
      scrolling: 'normal',
      waiting: 'skeleton',
      confirming: 'ask-first',
      'showing-feedback': 'banner',
    },
  },
};
