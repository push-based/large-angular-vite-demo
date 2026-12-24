import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
} from '@angular/core';
import { provideMarket } from '@marketplace/core/configuration/testing';
import { LayoutRegistry } from '@marketplace/core/layout/util';
import { provideSignedInUser } from '@marketplace/core/session/testing';
import { provideTrackerFake } from '@marketplace/core/tracking/testing';
import { provideWidgetRegistryFake } from '@marketplace/core/widgets/testing';
import { Conversation } from '@marketplace/entities/conversation/model';
import {
  ConversationRepositoryFake,
  conversationMother,
  provideConversationRepositoryFake,
} from '@marketplace/entities/conversation/testing';
import { Listing } from '@marketplace/entities/listing/model';
import {
  ListingRepositoryFake,
  listingMother,
  provideListingRepositoryFake,
} from '@marketplace/entities/listing/testing';
import { Offer } from '@marketplace/entities/offer/model';
import {
  OfferRepositoryFake,
  provideOfferRepositoryFake,
} from '@marketplace/entities/offer/testing';
import { Seller } from '@marketplace/entities/seller/model';
import {
  SellerRepositoryFake,
  provideSellerRepositoryFake,
  sellerMother,
} from '@marketplace/entities/seller/testing';

/** What there is. A few believable ones of each, unless a test says otherwise. */
export interface MessagesSeed {
  readonly conversations?: readonly Conversation[];
  readonly listings?: readonly Listing[];
  readonly offers?: readonly Offer[];
  readonly sellers?: readonly Seller[];
}

/**
 * A market with a backend that lives in memory:
 * `providers: [provideMessagesFakes({ conversations: [] })]`. Ask the fakes for more, such as
 * `TestBed.inject(ConversationRepositoryFake).refuse(500)`.
 */
export function provideMessagesFakes(
  seed: MessagesSeed = {},
): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideMarket({ market: 'wheels', name: 'Wheels' }),
    provideSignedInUser({ id: 'demo:1', name: 'Ada Buyer', permissions: [] }),
    provideTrackerFake(),
    provideWidgetRegistryFake(),
    {
      // Nobody arranged these pages, so they show only their own content.
      provide: LayoutRegistry,
      useValue: {
        find: () => undefined,
        load: () => Promise.reject(new Error('No layouts here')),
      } satisfies LayoutRegistry,
    },
    provideConversationRepositoryFake(),
    provideListingRepositoryFake(),
    provideOfferRepositoryFake(),
    provideSellerRepositoryFake(),
    provideEnvironmentInitializer(() => {
      inject(ConversationRepositoryFake).setConversations(
        seed.conversations ?? conversationMother.list(5),
      );
      inject(ListingRepositoryFake).setListings(
        seed.listings ?? listingMother.list(5),
      );
      inject(OfferRepositoryFake).setOffers(seed.offers ?? []);
      inject(SellerRepositoryFake).setSellers(
        seed.sellers ?? sellerMother.list(5, { userId: 'demo:2' }),
      );
    }),
  ]);
}
