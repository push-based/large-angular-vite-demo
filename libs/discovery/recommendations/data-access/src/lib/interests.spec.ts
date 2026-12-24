import { TestBed } from '@angular/core/testing';
import { provideMarket } from '@marketplace/core/configuration/testing';
import { provideBrowserStorageFake } from '@marketplace/core/storage/testing';
import { SeenListings } from '@marketplace/entities/listing/data-access';
import {
  ListingRepositoryFake,
  listingMother,
  provideListingRepositoryFake,
} from '@marketplace/entities/listing/testing';
import { Interests } from './interests';

describe(Interests, () => {
  it('forgets on request', () => {
    const { interests, seen } = createInterests();
    seen.remember('demo:lamp');
    expect(interests.isKnown()).toBe(true);

    interests.forget();

    expect(interests.isKnown()).toBe(false);
    expect(seen.ids()).toEqual([]);
  });

  it('follows along while somebody looks at more', async () => {
    const { interests, seen } = createInterests();
    const { listings, isPersonal } = TestBed.runInInjectionContext(() =>
      interests.suggest(() => 1),
    );
    await expect.poll(() => listings()?.[0].id).toBe('demo:chair');
    expect(isPersonal()).toBe(false);

    seen.remember('demo:lamp');

    await expect.poll(() => listings()?.[0].id).toBe('demo:brass');
    expect(isPersonal()).toBe(true);
  });

  function createInterests() {
    const kinds = [
      ['demo:chair', 'chair', 90],
      ['demo:lamp', 'lamp', 50],
      ['demo:brass', 'lamp', 10],
    ] as const;
    TestBed.configureTestingModule({
      providers: [
        provideMarket({ market: 'wheels' }),
        provideListingRepositoryFake(),
        provideBrowserStorageFake(),
      ],
    });
    TestBed.inject(ListingRepositoryFake).setListings(
      kinds.map(([id, type, favorites]) =>
        listingMother.build({
          id,
          type,
          favorites,
          categoryId: type,
          status: 'live',
        }),
      ),
    );
    return {
      interests: TestBed.inject(Interests),
      seen: TestBed.inject(SeenListings),
    };
  }
});
