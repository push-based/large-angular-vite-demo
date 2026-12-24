import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
} from '@angular/core';
import { provideActionsFake } from '@marketplace/core/actions/testing';
import { provideApiClientFake } from '@marketplace/core/api/testing';
import { provideMarket } from '@marketplace/core/configuration/testing';
import { LayoutRegistry } from '@marketplace/core/layout/util';
import { provideBrowserStorageFake } from '@marketplace/core/storage/testing';
import { provideTrackerFake } from '@marketplace/core/tracking/testing';
import { provideWidgetRegistryFake } from '@marketplace/core/widgets/testing';
import { Listing } from '@marketplace/entities/listing/model';
import {
  ListingRepositoryFake,
  listingMother,
  provideListingRepositoryFake,
} from '@marketplace/entities/listing/testing';

/** What there is. A few believable ones of each, unless a test says otherwise. */
export interface RecommendationsSeed {
  readonly listings?: readonly Listing[];
}

/**
 * A market with a backend that lives in memory:
 * `providers: [provideRecommendationsFakes({ listings: [] })]`. Ask the fakes for more, such as
 * `TestBed.inject(ListingRepositoryFake).refuse(500)`.
 */
export function provideRecommendationsFakes(
  seed: RecommendationsSeed = {},
): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideMarket({ market: 'wheels', name: 'Wheels' }),
    provideApiClientFake(),
    provideActionsFake(),
    provideTrackerFake(),
    provideBrowserStorageFake(),
    provideWidgetRegistryFake(),
    {
      // Nobody arranged these pages, so they show only their own content.
      provide: LayoutRegistry,
      useValue: {
        find: () => undefined,
        load: () => Promise.reject(new Error('No layouts here')),
      } satisfies LayoutRegistry,
    },
    provideListingRepositoryFake(),
    provideEnvironmentInitializer(() => {
      inject(ListingRepositoryFake).setListings(
        seed.listings ?? listingMother.list(5),
      );
    }),
  ]);
}
