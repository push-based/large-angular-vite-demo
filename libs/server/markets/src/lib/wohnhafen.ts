import { attribute } from '@marketplace/server/kinds';
import { MarketDefinition } from './market-definition';
import { BROWSING, COMPANY, MEMBERS, RUNNING, SELLING } from './module-groups';
import {
  BECAUSE_YOU_LOOKED,
  DETAILS,
  HOW_IT_WORKS,
  LANDING,
  SEEN_BEFORE,
  greeting,
  section,
  sections,
  widget,
} from './page-parts';
import { mapFirst } from './presets';

const ENERGY = ['A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

/** Homes to buy and to rent, in German. */
export const wohnhafen: MarketDefinition = {
  description: 'Wohnungen und Häuser, zuerst auf der Karte.',
  preset: mapFirst,
  configuration: {
    market: 'wohnhafen',
    name: 'Wohnhafen',
    language: 'de',
    currency: 'EUR',
    theme: {
      'color-primary': '#0c5a69',
      'color-on-primary': '#ffffff',
      'color-background': '#fcfbf8',
      'color-surface': '#f0eee6',
      'color-text': '#1b2426',
      'color-text-muted': '#55605f',
      'color-border': '#d6d3c6',
      'color-focus': '#b0480f',
      radius: '10px',
      shadow: '0 4px 20px rgb(27 36 38 / 14%)',
      'font-body': '"Avenir Next", "Segoe UI", sans-serif',
      'font-heading': '"Avenir Next", "Segoe UI", sans-serif',
    },
    texts: {
      [HOW_IT_WORKS]:
        'Suchen Sie auf der Karte, fragen Sie nach, was Sie wissen möchten, und buchen Sie eine Besichtigung. Den Vertrag schließen Sie direkt mit dem Anbieter.',
      'What are you looking for?': 'Ort, Straße oder Stadtteil',
    },
    modules: [
      ...BROWSING,
      ...COMPANY,
      ...SELLING,
      ...MEMBERS,
      ...RUNNING,
      'search/map-search',
      'listing/location',
      'listing/viewings',
      'listing/pricing',
    ],
    catalog: {
      apartment: {
        label: 'Wohnung',
        attributes: [
          attribute('rooms', 'Zimmer', 'number', {
            filter: 'range',
            onCard: true,
            required: true,
          }),
          attribute('area', 'Wohnfläche', 'measurement', {
            unit: 'm²',
            filter: 'range',
            onCard: true,
            required: true,
          }),
          attribute('kind', 'Art der Wohnung', 'single-choice', {
            options: ['Etagenwohnung', 'Dachgeschoss', 'Maisonette', 'Loft'],
            filter: 'list',
          }),
          attribute('floor', 'Etage', 'number', { filter: 'range' }),
          attribute('address', 'Adresse', 'address', { group: 'Lage' }),
          attribute('station', 'Weg zum Bahnhof', 'measurement', {
            unit: 'km',
            settings: { away: true },
            group: 'Lage',
          }),
          attribute('available', 'Frei ab', 'date', { onCard: true }),
          attribute('built', 'Baujahr', 'number', {
            settings: { format: 'year' },
            filter: 'range',
            group: 'Gebäude',
          }),
          attribute('condition', 'Zustand', 'single-choice', {
            options: ['Neubau', 'Saniert', 'Gepflegt', 'Zu renovieren'],
            filter: 'list',
            group: 'Gebäude',
          }),
          attribute('lift', 'Aufzug', 'yes-or-no', {
            filter: 'yes-no',
            group: 'Gebäude',
          }),
          attribute('energy', 'Energieklasse', 'grade', {
            settings: { coloured: true },
            options: ENERGY,
            filter: 'list',
            group: 'Energie',
          }),
          attribute('heating', 'Heizung', 'single-choice', {
            options: ['Fernwärme', 'Wärmepumpe', 'Gas', 'Holz'],
            filter: 'list',
            group: 'Energie',
          }),
          attribute('extras', 'Ausstattung', 'multiple-choice', {
            options: [
              'Balkon',
              'Garten',
              'Keller',
              'Einbauküche',
              'Stellplatz',
            ],
            filter: 'list',
          }),
          attribute('fee', 'Hausgeld', 'price', {
            settings: { per: ['month'] },
            group: 'Kosten',
          }),
          attribute('floor-plan', 'Grundriss', 'image', {
            group: 'Unterlagen',
          }),
          attribute('tour', 'Rundgang', 'video', { group: 'Unterlagen' }),
          attribute('brochure', 'Exposé', 'file', { group: 'Unterlagen' }),
        ],
      },
      house: {
        label: 'Haus',
        attributes: [
          attribute('rooms', 'Zimmer', 'number', {
            filter: 'range',
            onCard: true,
            required: true,
          }),
          attribute('area', 'Wohnfläche', 'measurement', {
            unit: 'm²',
            filter: 'range',
            onCard: true,
            required: true,
          }),
          attribute('plot', 'Grundstück', 'measurement', {
            unit: 'm²',
            filter: 'range',
            onCard: true,
          }),
          attribute('kind', 'Art des Hauses', 'single-choice', {
            options: ['Einfamilienhaus', 'Reihenhaus', 'Doppelhaus', 'Hof'],
            filter: 'list',
          }),
          attribute('address', 'Adresse', 'address', { group: 'Lage' }),
          attribute('built', 'Baujahr', 'number', {
            settings: { format: 'year' },
            filter: 'range',
            group: 'Gebäude',
          }),
          attribute('energy', 'Energieklasse', 'grade', {
            settings: { coloured: true },
            options: ENERGY,
            filter: 'list',
            group: 'Energie',
          }),
          attribute('solar', 'Solaranlage', 'yes-or-no', {
            filter: 'yes-no',
            group: 'Energie',
          }),
        ],
      },
    },
    navigation: [
      { label: 'Start', path: '', icon: 'home' },
      { label: 'Kaufen und mieten', path: 'search/results', icon: 'search' },
      {
        label: 'Karte',
        path: 'search/map-search',
        icon: 'map',
        module: 'search/map-search',
      },
      {
        label: 'Ratgeber',
        path: 'discovery/guides',
        icon: 'info',
        module: 'discovery/guides',
      },
      {
        label: 'Merkliste',
        path: 'discovery/saved',
        icon: 'heart',
        module: 'discovery/saved',
      },
    ],
    pages: {
      [LANDING]: {
        slots: {
          ...greeting({
            title: 'Ankommen, wo Sie gern wohnen',
            text: 'Wohnungen und Häuser zum Mieten und Kaufen, zuerst auf der Karte.',
          }).slots,
          main: [
            // Looking for a home takes weeks, so what they liked comes first.
            {
              ...section('stack', ['discovery/saved/favourites-strip']),
              when: { signedIn: true },
            },
            {
              ...section('stack', [
                'discovery/recommendations/picked-for-your-group',
              ]),
              when: { signedIn: true },
            },
            section('stack', ['search/map-search/nearby-listings']),
            section('stack', [SEEN_BEFORE]),
            section('stack', ['blocks/listings/listing-carousel']),
            section('stack', [BECAUSE_YOU_LOOKED]),
            section('stack', ['discovery/categories/category-grid']),
          ],
        },
      },
      [DETAILS]: {
        template: 'gallery-first',
        slots: {
          summary: [section('stack', ['listing/details/key-facts'])],
          main: [
            section('stack', ['listing/details/description'], {
              width: 'reading',
            }),
            section('stack', [
              'listing/details/specifications',
              widget('listing/location/map', undefined, {
                fallback: widget('listing/location/distance', undefined, {
                  fallback: widget('listing/questions/ask-a-question'),
                }),
              }),
            ]),
            // Next to each other after all there is to read. On a phone nobody
            // should have to scroll that far to visit a home.
            sections(
              'columns',
              [
                section('stack', ['listing/viewings/viewing-slots']),
                section('stack', ['listing/sellers/seller-card']),
              ],
              { onPhone: 'first' },
            ),
          ],
          side: [],
        },
      },
    },
    notifications: [
      { topic: 'search.new-match', show: 'toast' },
      { topic: 'listing.price-dropped', show: 'toast' },
      { topic: 'question.asked', show: 'inbox' },
    ],
  },
  sources: {
    // What a loan for a home costs.
    quote: [{ use: 'finance-provider' }],
    maps: [{ use: 'map-provider' }],
  },
};
