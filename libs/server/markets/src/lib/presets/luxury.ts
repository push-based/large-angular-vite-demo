import { Preset } from '../market-definition';
import {
  CHECKOUT,
  DETAILS,
  LANDING,
  RESULTS,
  SEEN_BEFORE,
  section,
} from '../page-parts';
import { personalPages } from '../personal-pages';
import { WORK_PAGES } from '../work-pages';

export const luxury: Preset = {
  name: 'luxury',
  about: 'Full-screen pictures, slow movement.',
  configuration: {
    frame: 'immersive',
    theme: { motion: '600ms' },
    pages: {
      ...WORK_PAGES,
      ...personalPages('personal/tabs', 'row'),
      [LANDING]: {
        template: 'shop-window',
        options: { heroHeight: 'full' },
        slots: {
          hero: [section('stack', ['blocks/heroes/video-hero'])],
          main: [
            section('stack', ['discovery/collections/collection-carousel']),
            section('stack', ['blocks/showcases/lookbook']),
            section('stack', [SEEN_BEFORE]),
            section('stack', ['blocks/text/quote'], { width: 'reading' }),
          ],
          extra: [section('stack', ['blocks/calls-to-action/contact-card'])],
        },
      },
      [RESULTS]: {
        template: 'filters-on-top',
        slots: {
          summary: [section('stack', ['search/results/sort-menu'])],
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
        template: 'gallery-first',
        options: { height: 'full' },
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
      'opening-a-listing': 'go-to-the-page',
      'pointing-at-a-card': 'second-image',
      'swiping-a-card': 'next-image',
      'loading-more': 'button',
      'applying-filters': 'with-a-button',
      'adding-to-the-bag': 'open-the-bag',
      'moving-a-carousel': 'drag',
      'appearing-on-screen': 'scale',
      'changing-page': 'picture-grows-into-the-next-page',
      searching: 'full-screen',
      scrolling: 'hide-header-on-the-way-down',
      'viewing-images': 'magnifier',
      waiting: 'progress-bar',
      confirming: 'ask-first',
      'showing-feedback': 'dialog',
    },
  },
};
