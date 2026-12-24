import {
  art,
  electronics,
  fashion,
  furniture,
  grocery,
  homeDecor,
  kitchen,
  shoe,
  sportToy,
  tool,
  watch,
} from '@marketplace/server/kinds';
import { FARWHARF_WORDS } from './farwharf-words';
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
  ASK_THE_SELLER,
  BECAUSE_YOU_LOOKED,
  DETAILS,
  HOW_IT_WORKS,
  LANDING,
  SEEN_BEFORE,
  greeting,
  labelled,
  section,
  widget,
} from './page-parts';
import { denseMarketplace } from './presets';

/** Everything, from everywhere: many departments, sellers in many countries. */
export const farwharf: MarketDefinition = {
  description:
    'One market for everything: eleven departments, sellers from many countries, brought to your door.',
  preset: denseMarketplace,
  configuration: {
    market: 'farwharf',
    name: 'Farwharf',
    language: 'en',
    currency: 'EUR',
    theme: {
      'color-primary': '#2f2bb8',
      'color-on-primary': '#ffffff',
      'color-background': '#f3f4f8',
      'color-surface': '#ffffff',
      'color-text': '#16172b',
      'color-text-muted': '#565a73',
      'color-border': '#d9dbe6',
      'color-danger': '#b3261e',
      'color-focus': '#c2410c',
      radius: '10px',
      'radius-button': '999px',
      'radius-card': '18px',
      shadow: '0 10px 30px -14px rgb(22 23 43 / 28%)',
      'font-body': 'Archivo, "Helvetica Neue", Arial, sans-serif',
      'font-heading': 'Archivo, "Helvetica Neue", Arial, sans-serif',
    },
    frameOptions: { width: 'wide', footer: 'dark' },
    interactions: {
      'opening-a-listing': 'go-to-the-page',
      'changing-page': 'picture-grows-into-the-next-page',
      'adding-to-the-bag': 'fly-to-the-bag',
    },
    texts: {
      [HOW_IT_WORKS]:
        'Find it here, wherever it is. The seller sends it, we watch the way, and your money waits with us until it is with you.',
      'What are you looking for?': 'Lamps, sneakers, a drill, anything',
    },
    translations: FARWHARF_WORDS,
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
      'listing/location',
      'purchase/offers',
      'communication/messages',
      'purchase/taxes',
      'purchase/gift-cards',
      // Goods cross borders here: duties, papers and rules of each country.
      'cross-border/*',
      'shipping-desk/*',
    ],
    catalog: {
      electronics,
      'home-decor': homeDecor,
      furniture,
      shoe,
      kitchen,
      tool,
      fashion,
      watch,
      'sport-toy': sportToy,
      art,
      grocery,
    },
    navigation: [
      { label: 'Home', path: '', icon: 'home' },
      {
        label: 'Departments',
        path: 'discovery/categories',
        icon: 'grid',
        module: 'discovery/categories',
      },
      {
        label: 'Deals',
        path: 'discovery/deals',
        icon: 'tag',
        module: 'discovery/deals',
      },
      {
        label: 'For you',
        path: 'discovery/recommendations',
        icon: 'sparkles',
        module: 'discovery/recommendations',
      },
      {
        label: 'Sell',
        path: 'selling/onboarding',
        icon: 'plus',
        module: 'selling/onboarding',
      },
    ],
    pages: {
      [LANDING]: {
        template: 'shop-window',
        options: { heroHeight: 'medium' },
        slots: {
          hero: greeting({
            title: 'Everything, from everywhere',
            text: 'Eleven departments, and sellers from many countries. We bring it to your door.',
          }).slots.hero,
          main: [
            section('stack', [
              {
                widget: 'discovery/categories/category-grid',
                design: 'circles',
                options: { title: 'Departments', count: 11, level: 'top' },
              },
            ]),
            section('stack', [
              {
                widget: 'discovery/recommendations/picked-for-you',
                design: 'carousel',
                options: { count: 12 },
              },
            ]),
            section('stack', ['discovery/deals/deal-of-the-day']),
            section('stack', [BECAUSE_YOU_LOOKED]),
            section('stack', [SEEN_BEFORE]),
            section('stack', [
              widget('discovery/recommendations/because-you-looked', {
                about: 2,
              }),
            ]),
            section('stack', [
              widget('blocks/listings/listing-carousel', {
                title: 'Small things, small prices',
                show: 'cheapest',
              }),
            ]),
            section('stack', ['blocks/showcases/seller-grid']),
          ],
          extra: [
            section('stack', [
              widget('discovery/landing/trust-strip', {
                title: 'However far it comes',
                topics: [
                  {
                    title: 'Your money waits',
                    text: 'The seller is paid once it is with you.',
                  },
                  {
                    title: 'No surprise at the border',
                    text: 'Count duty and tax before you buy.',
                  },
                  {
                    title: 'You see where it is',
                    text: 'From the seller’s door to yours, on one page.',
                  },
                  {
                    title: 'Thirty days to return',
                    text: 'Send it back when it isn’t what you expected.',
                  },
                ],
              }),
            ]),
          ],
        },
      },
      [DETAILS]: {
        slots: {
          summary: [
            section('stack', [
              'listing/details/key-facts',
              'listing/variants/variant-picker',
              'purchase/bag/buy-box',
              'purchase/offers/offer-button',
              'listing/sellers/seller-card',
              ASK_THE_SELLER,
            ]),
          ],
          main: [
            section('tabs', [
              labelled('Description', 'listing/details/description'),
              labelled('Details', 'listing/details/specifications'),
              labelled('Reviews', 'listing/reviews/review-list'),
              labelled('Questions', 'listing/questions/questions-and-answers'),
              labelled('Duty and tax', 'purchase/taxes/import-duties'),
            ]),
          ],
          related: [
            section('stack', [
              'discovery/recommendations/similar-listings',
              'listing/sellers/more-from-this-seller',
              SEEN_BEFORE,
            ]),
          ],
        },
      },
    },
    notifications: [
      { topic: 'offer.accepted', show: 'toast' },
      { topic: 'offer.received', show: 'toast' },
      { topic: 'message.received', show: 'toast' },
      { topic: 'order.shipped', show: 'toast' },
      { topic: 'search.new-match', show: 'inbox' },
    ],
  },
  // Several carriers, one place to ask where it is.
  sources: {
    shipment: [{ use: 'shipping-provider' }],
    quote: [{ use: 'shipping-provider' }],
  },
};
