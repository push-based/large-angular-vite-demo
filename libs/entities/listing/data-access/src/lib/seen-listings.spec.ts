import { TestBed } from '@angular/core/testing';
import { provideMarket } from '@marketplace/core/configuration/testing';
import { provideConsentFake } from '@marketplace/core/consent/testing';
import {
  BrowserStorageFake,
  provideBrowserStorageFake,
} from '@marketplace/core/storage/testing';
import { ListingRepository } from './listing-repository';
import { SeenListings } from './seen-listings';

describe(SeenListings, () => {
  it('puts what somebody opens again in front', () => {
    const seen = createStore();

    seen.remember('demo:1');
    seen.remember('demo:2');
    seen.remember('demo:1');

    expect(seen.ids()).toEqual(['demo:1', 'demo:2']);
  });

  it('adds to what was there from the last visit', () => {
    const seen = createStore();
    TestBed.inject(BrowserStorageFake).set('seen:wheels', ['demo:4']);

    seen.remember('demo:2');

    expect(TestBed.inject(BrowserStorageFake).get('seen:wheels')).toEqual([
      'demo:2',
      'demo:4',
    ]);
  });

  it('loads them, the last one first', async () => {
    const seen = createStore();
    seen.remember('demo:3');
    seen.remember('demo:1');

    const listings = TestBed.runInInjectionContext(() => seen.list());

    await expect
      .poll(() => listings.value()?.map(({ id }) => id))
      .toEqual(['demo:1', 'demo:3']);
  });

  it('forgets everything when asked to', () => {
    const seen = createStore();
    seen.remember('demo:1');

    seen.clear();

    expect(seen.ids()).toEqual([]);
  });

  function createStore() {
    TestBed.configureTestingModule({
      providers: [
        provideMarket({ market: 'wheels' }),
        provideBrowserStorageFake(),
        provideConsentFake(['suggestions']),
        // Not the fake: that one is built on this library.
        {
          provide: ListingRepository,
          useValue: {
            find: async (ids: readonly string[]) => ids.map((id) => ({ id })),
          },
        },
      ],
    });
    return TestBed.inject(SeenListings);
  }
});
