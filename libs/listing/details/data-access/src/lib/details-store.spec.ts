import { TestBed } from '@angular/core/testing';
import { provideMarket } from '@marketplace/core/configuration/testing';
import { provideBrowserStorageFake } from '@marketplace/core/storage/testing';
import {
  ListingRepositoryFake,
  listingMother,
  provideListingRepositoryFake,
} from '@marketplace/entities/listing/testing';
import { provideMediaAssetRepositoryFake } from '@marketplace/entities/media-asset/testing';
import { provideSellerRepositoryFake } from '@marketplace/entities/seller/testing';
import { DetailsStore } from './details-store';

describe(DetailsStore, () => {
  it('lists again after something was removed', async () => {
    const { store, listingFake } = createStore();
    listingFake.setListings(listingMother.list(3));
    const page = TestBed.runInInjectionContext(() => store.list());
    await expect.poll(() => page.value()?.total).toBe(3);

    await store.remove(['demo:1', 'demo:3']);

    await expect
      .poll(() => page.value()?.items.map(({ id }) => id))
      .toEqual(['demo:2']);
  });

  it('counts the ones that fit', async () => {
    const { store, listingFake } = createStore();
    listingFake.setListings(listingMother.list(4));

    const count = TestBed.runInInjectionContext(() => store.count());

    await expect.poll(count).toBe(4);
  });

  function createStore() {
    TestBed.configureTestingModule({
      providers: [
        provideBrowserStorageFake(),
        provideMarket({ market: 'wheels' }),
        provideBrowserStorageFake(),
        provideListingRepositoryFake(),
        provideSellerRepositoryFake(),
        provideMediaAssetRepositoryFake(),
      ],
    });
    return {
      store: TestBed.inject(DetailsStore),
      listingFake: TestBed.inject(ListingRepositoryFake),
    };
  }
});
