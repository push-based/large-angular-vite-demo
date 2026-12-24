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

export const auctionHouse: Preset = {
  name: 'auction house',
  about: 'Live updates and countdowns.',
  configuration: {
    frame: 'side-menu',
    pages: {
      ...WORK_PAGES,
      ...personalPages('personal/side-menu', 'groups', { side: 'end' }),
      [LANDING]: {
        template: 'shop-window',
        slots: {
          hero: [section('stack', ['blocks/heroes/event-hero'])],
          main: [
            section('stack', ['blocks/listings/listing-carousel']),
            section('stack', ['discovery/events/upcoming-events']),
            section('stack', [BECAUSE_YOU_LOOKED]),
            section('stack', ['discovery/categories/category-grid']),
          ],
          extra: [section('stack', ['discovery/landing/newsletter-signup'])],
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
        template: 'split-screen',
        slots: {
          media: [section('stack', ['listing/details/gallery'])],
          summary: [
            section('stack', [
              'listing/details/key-facts',
              'purchase/auctions/countdown',
              'purchase/auctions/bid-box',
            ]),
          ],
          main: [
            section('tabs', [
              labelled('About this lot', 'listing/details/description'),
              labelled('Details', 'listing/details/specifications'),
              labelled('Bids', 'purchase/auctions/bid-history'),
              labelled('Condition', 'listing/condition/condition-summary'),
            ]),
          ],
          side: [section('stack', ['listing/sellers/seller-card'])],
          related: [
            section('stack', ['discovery/recommendations/similar-listings']),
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
      'opening-a-listing': 'quick-view',
      'pointing-at-a-card': 'show-buttons',
      'swiping-a-card': 'show-actions',
      'loading-more': 'button',
      'applying-filters': 'at-once',
      'moving-a-carousel': 'thumbnails',
      'appearing-on-screen': 'fade',
      'changing-page': 'fade',
      'viewing-images': 'lightbox',
      searching: 'on-enter',
      scrolling: 'normal',
      waiting: 'progress-bar',
      confirming: 'hold-to-confirm',
      'showing-feedback': 'banner',
    },
  },
};
