import { attribute } from '@marketplace/server/kinds';
import { MarketDefinition } from './market-definition';
import { BROWSING, COMPANY, MEMBERS, RUNNING, SELLING } from './module-groups';
import {
  CHECKOUT,
  DETAILS,
  HOW_IT_WORKS,
  LANDING,
  greeting,
  section,
} from './page-parts';
import { cleanShop } from './presets';

/** Not things but people: help in and around the house. */
export const handrail: MarketDefinition = {
  description: 'Painters, plumbers and gardeners who come when they say.',
  preset: cleanShop,
  configuration: {
    market: 'handrail',
    name: 'Handrail',
    language: 'en',
    currency: 'EUR',
    theme: {
      'color-primary': '#1e3260',
      'color-on-primary': '#ffffff',
      'color-background': '#fffdf6',
      'color-surface': '#fff1c9',
      'color-text': '#1b2030',
      'color-text-muted': '#575a63',
      'color-border': '#e6d596',
      'color-focus': '#b03a00',
      radius: '14px',
      shadow: '0 6px 20px rgb(27 32 48 / 12%)',
      'font-body': '"Verdana", "DejaVu Sans", sans-serif',
      'font-heading': '"Avenir Next", "Verdana", sans-serif',
    },
    texts: {
      [HOW_IT_WORKS]:
        'Say what needs doing and look at who is free. Ask what it costs, agree on a day, and pay when the work is done.',
      'What are you looking for?': 'What needs doing?',
    },
    modules: [
      ...BROWSING,
      ...COMPANY,
      ...SELLING,
      ...MEMBERS,
      ...RUNNING,
      'search/map-search',
      'listing/availability',
      'listing/location',
      'purchase/reservations',
      'purchase/contracts',
    ],
    catalog: {
      service: {
        label: 'Home service',
        attributes: [
          attribute('trade', 'Trade', 'single-choice', {
            options: ['Painting', 'Plumbing', 'Electrics', 'Garden', 'Moving'],
            filter: 'list',
            onCard: true,
            required: true,
          }),
          attribute('town', 'Based in', 'place', { onCard: true }),
          attribute('radius', 'Comes up to', 'measurement', {
            unit: 'km',
            filter: 'range',
          }),
          attribute('response', 'Answers within', 'duration', {
            group: 'Working together',
          }),
          attribute('hours', 'Working hours', 'schedule', {
            settings: { opening: true },
            group: 'Working together',
          }),
          attribute('from', 'Free from', 'date', {
            filter: 'range',
            group: 'Working together',
          }),
          attribute('callout', 'Coming to look', 'price', {
            group: 'What it costs',
          }),
          attribute('range', 'Most jobs cost', 'price', {
            settings: { range: true },
            group: 'What it costs',
          }),
          attribute('experience', 'Years of experience', 'number', {
            filter: 'range',
            onCard: true,
          }),
          attribute('languages', 'Speaks', 'language', { filter: 'list' }),
          attribute('licence', 'Licence', 'certificate', {
            options: ['Trade licence', 'Liability insurance'],
          }),
          attribute('emergency', 'Comes in an emergency', 'yes-or-no', {
            filter: 'yes-no',
          }),
          attribute('phone', 'Phone', 'phone-number', { group: 'Contact' }),
          attribute('email', 'Email', 'email-address', { group: 'Contact' }),
          attribute('website', 'Website', 'link', { group: 'Contact' }),
        ],
      },
    },
    navigation: [
      { label: 'Home', path: '', icon: 'home' },
      { label: 'Find somebody', path: 'search/results', icon: 'search' },
      {
        label: 'Advice',
        path: 'discovery/guides',
        icon: 'info',
        module: 'discovery/guides',
      },
    ],
    pages: {
      [LANDING]: greeting({
        title: 'A good pair of hands, close to home',
        text: 'Painters, plumbers, electricians and gardeners who come when they say.',
      }),
      // Nothing goes into a bag here: people agree on a day.
      [CHECKOUT]: { slots: { summary: [] } },
      [DETAILS]: {
        template: 'sticky-summary',
        slots: {
          summary: [section('stack', ['listing/details/key-facts'])],
          main: [
            section('stack', [
              'listing/details/description',
              'listing/details/specifications',
              'listing/reviews/review-list',
            ]),
          ],
        },
      },
    },
    interactions: { 'pointing-at-a-card': 'lift' },
    notifications: [
      { topic: 'question.asked', show: 'toast' },
      { topic: 'review.posted', show: 'inbox' },
      { topic: 'offer.received', show: 'toast' },
    ],
  },
  // Reviews are what people choose by, and problems go to a team of its own.
  sources: {
    review: [{ use: 'review-provider' }],
    question: [{ use: 'review-provider' }],
    case: [{ use: 'support-tool' }],
    conversation: [{ use: 'support-tool' }],
  },
};
