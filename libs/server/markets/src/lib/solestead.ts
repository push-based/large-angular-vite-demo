import { shoe } from '@marketplace/server/kinds';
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
  DETAILS,
  HOW_IT_WORKS,
  LANDING,
  RESULTS,
  section,
  sections,
} from './page-parts';
import { POINTS_PAGES } from './personal-pages';
import { cleanShop } from './presets';
import { SOLESTEAD_WORDS } from './solestead-words';

/** Sneakers, new and worn once. */
export const solestead: MarketDefinition = {
  description: 'Sneakers from collectors and small shops, checked by hand.',
  preset: cleanShop,
  configuration: {
    market: 'solestead',
    name: 'Solestead',
    language: 'en',
    currency: 'EUR',
    // A studio: grey walls, black type. The shoes bring the color.
    theme: {
      'color-primary': '#111113',
      'color-on-primary': '#ffffff',
      'color-background': '#ffffff',
      'color-surface': '#f2f3f5',
      'color-text': '#111113',
      'color-text-muted': '#5a5d66',
      'color-border': '#dcdee3',
      'color-danger': '#c22f00',
      'color-focus': '#1450d2',
      radius: '12px',
      'radius-button': '999px',
      'radius-card': '24px',
      shadow: '0 24px 60px -24px rgb(17 17 19 / 28%)',
      'font-body': 'Archivo, "Helvetica Neue", Arial, sans-serif',
      'font-heading':
        '"Archivo Wide", Archivo, "Helvetica Neue", Arial, sans-serif',
      motion: '320ms',
    },
    frameOptions: { width: 'full', header: 'clear', footer: 'dark' },
    interactions: {
      'changing-page': 'picture-grows-into-the-next-page',
      'adding-to-the-bag': 'fly-to-the-bag',
      'appearing-on-screen': 'one-after-another',
      'picking-a-variant': 'slide-to-the-image',
      scrolling: 'hide-header-on-the-way-down',
    },
    texts: {
      [HOW_IT_WORKS]:
        'Find your size, buy at the price or make an offer. Every pair comes to us first, and to you once we know it is real.',
      'What are you looking for?': 'Model, brand or size',
    },
    translations: SOLESTEAD_WORDS,
    modules: [
      ...BROWSING,
      ...COMPANY,
      ...PRODUCT,
      ...SHOPPING,
      ...SELLING,
      ...MEMBERS,
      ...RUNNING,
      'discovery/deals',
      'discovery/trends',
      'listing/pricing',
      'purchase/offers',
      'purchase/gift-cards',
      'account/loyalty',
    ],
    catalog: {
      shoe,
    },
    navigation: [
      { label: 'New in', path: '', icon: 'home' },
      { label: 'All sneakers', path: 'search/results', icon: 'grid' },
      {
        label: 'Collections',
        path: 'discovery/collections',
        icon: 'sparkles',
        module: 'discovery/collections',
      },
      {
        label: 'Deals',
        path: 'discovery/deals',
        icon: 'tag',
        module: 'discovery/deals',
      },
      {
        label: 'Saved',
        path: 'discovery/saved',
        icon: 'heart',
        module: 'discovery/saved',
      },
    ],
    pages: {
      ...POINTS_PAGES,
      [LANDING]: {
        template: 'story',
        options: { start: 'under', rhythm: 'close', extra: 'plain' },
        slots: {
          hero: [
            section('stack', [
              {
                widget: 'blocks/heroes/product-hero',
                design: 'stage',
                options: {
                  title: 'Sneakers, checked by hand',
                  text: 'Pairs from collectors and small shops. We look at each one before it goes to you.',
                  label: 'Find your pair',
                  whenEmpty: 'say',
                },
              },
            ]),
          ],
          main: [
            // Who comes back wants to know where their pair is.
            {
              ...section('columns', [
                'orders/history/latest-order',
                'discovery/saved/favourites-strip',
              ]),
              when: { signedIn: true },
            },
            {
              ...section('stack', [
                'discovery/recommendations/picked-for-your-group',
              ]),
              when: { signedIn: true },
            },
            section('stack', ['discovery/categories/category-grid']),
            section('stack', [
              {
                widget: 'blocks/heroes/product-hero',
                design: 'turning',
                options: {
                  show: 'newest',
                  title: 'Nothing leaves before we turned it over',
                  points: [
                    {
                      title: 'The sole',
                      text: 'We measure how much tread is left, at the heel and at the toe.',
                    },
                    {
                      title: 'The stitching',
                      text: 'Every seam gets a look under the lamp. Copies give themselves away here.',
                    },
                    {
                      title: 'The inside',
                      text: 'Insole out, label checked, and we press the foam to see how it comes back.',
                    },
                    {
                      title: 'The number',
                      text: 'The pair gets a tag. Its number tells you who checked it, and when.',
                    },
                  ],
                },
              },
            ]),
            section('stack', ['blocks/listings/listing-carousel']),
            section('stack', ['discovery/collections/collection-grid']),
          ],
          extra: [
            section('stack', ['discovery/landing/trust-strip']),
            // With an account, news is among the preferences.
            {
              ...section('stack', ['discovery/landing/newsletter-signup']),
              when: { signedIn: false },
            },
          ],
        },
      },
      [RESULTS]: {
        options: { summary: 'beside' },
      },
      [DETAILS]: {
        template: 'two-columns',
        options: { media: 'wide', actions: 'bar' },
        slots: {
          media: [
            section('stack', [
              { widget: 'listing/details/gallery', options: { ratio: '1' } },
            ]),
          ],
          summary: [
            section(
              'stack',
              [
                'listing/details/key-facts',
                'listing/variants/variant-picker',
                {
                  widget: 'purchase/bag/buy-box',
                  design: 'plain',
                  only: 'desktop',
                },
                {
                  widget: 'purchase/offers/offer-button',
                  options: { look: 'quiet' },
                },
              ],
              { gap: 'large' },
            ),
          ],
          // On a phone the price and the button stay within reach.
          actions: [
            section('stack', [
              {
                widget: 'purchase/bag/buy-box',
                design: 'sticky-bar',
                only: 'phone',
              },
            ]),
          ],
          main: [
            sections('accordion', [
              {
                ...section('stack', [
                  'listing/details/description',
                  'listing/details/specifications',
                ]),
                label: 'About this pair',
              },
              {
                ...section('stack', [
                  'listing/reviews/rating-summary',
                  'listing/reviews/review-list',
                ]),
                label: 'Reviews',
              },
            ]),
          ],
          related: [
            section('stack', [
              {
                widget: 'discovery/recommendations/similar-listings',
                options: { card: 'simple' },
              },
              'discovery/recommendations/recently-viewed',
            ]),
          ],
        },
      },
    },
    notifications: [
      { topic: 'offer.received', show: 'toast' },
      { topic: 'offer.accepted', show: 'banner' },
      { topic: 'listing.price-dropped', show: 'toast' },
      { topic: 'order.shipped', show: 'toast' },
      { topic: 'review.posted', show: 'inbox' },
    ],
  },
  // Its shoes come from the demo; finding, paying, sending and reviews from
  // those who do that.
  sources: {
    search: [{ use: 'search-engine' }],
    payment: [{ use: 'payment-provider' }],
    payout: [{ use: 'payment-provider' }],
    invoice: [{ use: 'payment-provider' }],
    shipment: [{ use: 'shipping-provider' }],
    review: [{ use: 'review-provider' }],
    question: [{ use: 'review-provider' }],
  },
};
