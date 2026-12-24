// Written by `npm run libraries` from the plan. Changes are overwritten.
import { AreaRegistration, widgetsOf } from '@marketplace/core/areas/util';

export const discoveryArea: AreaRegistration = {
  path: 'discovery',
  isForStaff: false,
  domains: [
    'landing',
    'categories',
    'collections',
    'recommendations',
    'guides',
    'saved',
    'compare',
    'deals',
    'trends',
    'events',
  ],
  load: () => import('./routes').then((m) => m.domains),
  widgets: widgetsOf(
    'discovery',
    {
      landing: ['trust-strip', 'market-highlights', 'newsletter-signup'],
      categories: ['category-menu', 'category-grid', 'breadcrumbs'],
      collections: ['collection-carousel', 'collection-grid'],
      recommendations: [
        'similar-listings',
        'recently-viewed',
        'because-you-looked',
        'picked-for-you',
        'bought-together',
        'picked-for-your-group',
      ],
      guides: ['guide-teaser', 'related-guides'],
      saved: ['favourites-strip'],
      compare: ['compare-tray'],
      deals: ['deal-of-the-day', 'deal-countdown'],
      trends: ['trending-now', 'price-index'],
      events: ['upcoming-events'],
    },
    () => import('./widgets').then((m) => m.loads),
  ),
  actions: [
    {
      name: 'saved.toggle',
      module: 'discovery/saved',
      signedIn: true,
      load: () =>
        import('@marketplace/discovery/saved/data-access').then(
          (m) => m.savedToggle,
        ),
    },
    {
      name: 'compare.add',
      module: 'discovery/compare',
      load: () =>
        import('@marketplace/discovery/compare/data-access').then(
          (m) => m.compareAdd,
        ),
    },
  ],
  loadBlocks: () => import('./blocks').then((m) => m.blocks),
};
