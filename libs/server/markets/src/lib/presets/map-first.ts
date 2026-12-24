import { Preset } from '../market-definition';
import {
  BECAUSE_YOU_LOOKED,
  DETAILS,
  LANDING,
  RESULTS,
  SEEN_BEFORE,
  section,
} from '../page-parts';
import { personalPages } from '../personal-pages';
import { WORK_PAGES } from '../work-pages';

export const mapFirst: Preset = {
  name: 'map first',
  about: 'Places before products.',
  configuration: {
    frame: 'header-and-footer',
    pages: {
      ...WORK_PAGES,
      ...personalPages('personal/tiles', 'groups', { mainFirst: true }),
      [LANDING]: {
        template: 'search-first',
        slots: {
          hero: [section('stack', ['blocks/heroes/search-hero'])],
          main: [
            section('stack', ['search/map-search/nearby-listings']),
            section('stack', [SEEN_BEFORE]),
            section('stack', ['blocks/listings/listing-carousel']),
            section('stack', [BECAUSE_YOU_LOOKED]),
            section('stack', ['discovery/categories/category-grid']),
          ],
          extra: [section('stack', ['discovery/landing/trust-strip'])],
        },
      },
      [RESULTS]: {
        template: 'split-map',
        slots: {
          summary: [section('stack', ['search/results/sort-menu'])],
          filters: [
            section('stack', [
              'search/filters/quick-filters',
              'search/filters/active-filters',
            ]),
          ],
          map: [section('stack', ['search/results/result-map'])],
          main: [
            section('stack', [
              'search/results/result-list',
              'search/results/no-results',
            ]),
          ],
        },
      },
      [DETAILS]: {
        template: 'gallery-first',
        slots: {
          media: [section('stack', ['listing/details/gallery'])],
          summary: [
            section('stack', [
              'listing/details/key-facts',
              'listing/viewings/viewing-slots',
            ]),
          ],
          main: [
            section('stack', ['listing/details/description'], {
              width: 'reading',
            }),
            section('stack', ['listing/details/specifications']),
            section('stack', ['listing/location/map']),
          ],
          side: [section('stack', ['listing/sellers/seller-card'])],
          related: [
            section('stack', ['discovery/recommendations/similar-listings']),
          ],
        },
      },
    },
    interactions: {
      'opening-a-listing': 'go-to-the-page',
      'pointing-at-a-card': 'lift',
      'swiping-a-card': 'next-image',
      'loading-more': 'endless',
      'applying-filters': 'with-a-result-count',
      'moving-a-carousel': 'arrows',
      'appearing-on-screen': 'nothing',
      'changing-page': 'fade',
      searching: 'as-you-type',
      scrolling: 'normal',
      waiting: 'skeleton',
      confirming: 'ask-first',
      'showing-feedback': 'toast',
    },
  },
};
