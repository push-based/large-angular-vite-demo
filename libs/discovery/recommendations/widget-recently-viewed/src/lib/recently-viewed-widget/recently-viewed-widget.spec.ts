import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import { provideBrowserStorageFake } from '@marketplace/core/storage/testing';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import { SeenListings } from '@marketplace/discovery/recommendations/data-access';
import {
  RecommendationsSeed,
  provideRecommendationsFakes,
} from '@marketplace/discovery/recommendations/testing';
import {
  ListingRepositoryFake,
  listingMother,
} from '@marketplace/entities/listing/testing';
import { RecentlyViewedWidget } from '../recently-viewed-widget/recently-viewed-widget';

describe(RecentlyViewedWidget, () => {
  it('leaves out the one on the page', async () => {
    mountRecentlyViewed({ context: { listingId: 'demo:2' } });

    await screen.findAllByText(listingMother.list(1)[0].title);
    await expect
      .poll(() => screen.queryByText(listingMother.list(2)[1].title))
      .toBeNull();
  });

  it('shows no more than the market wants', async () => {
    mountRecentlyViewed({ options: { count: 2 } });

    await screen.findAllByText(listingMother.list(1)[0].title);
    expect(screen.queryByText(listingMother.list(3)[2].title)).toBeNull();
  });

  it('shows as many as somebody chose', async () => {
    mountRecentlyViewed();
    const many = await screen.findByRole('combobox', { name: 'How many' });

    await userEvent.selectOptions(many, '3');

    await expect
      .poll(() => screen.queryByText(listingMother.list(4)[3].title))
      .toBeNull();
  });

  it('asks nothing where the market decides', async () => {
    mountRecentlyViewed({ options: { howMany: 'fixed' } });

    await screen.findAllByText(listingMother.list(1)[0].title);
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('disappears when there is nothing to show', async () => {
    mountRecentlyViewed({ seed: { listings: [] } });

    const words = await screen.findByText('What you open shows up here');
    await expect
      .poll(() => words.closest('[hidden]'))
      .toBeInstanceOf(HTMLElement);
  });

  it('says so instead where that helps', async () => {
    mountRecentlyViewed({
      seed: { listings: [] },
      options: { whenEmpty: 'say' },
    });

    const words = await screen.findByText('What you open shows up here');
    expect(words.closest('[hidden]')).toBeNull();
  });

  it('can be tried again when loading failed', async () => {
    const repository = mountRecentlyViewed({ refusal: 503 });
    const again = await screen.findByRole('button', { name: 'Try again' });

    repository.refuse(undefined);
    await userEvent.click(again);

    await expect
      .poll(() => screen.queryByRole('button', { name: 'Try again' }))
      .toBeNull();
  });

  it.each(['rows', 'carousel'])('says what matters as “%s”', async (design) => {
    mountRecentlyViewed({ design });

    expect(
      (await screen.findAllByText(listingMother.list(1)[0].title)).length,
    ).toBeGreaterThan(0);
  });

  function mountRecentlyViewed({
    seed = { listings: listingMother.list(4) },
    refusal,
    ...placed
  }: Partial<PlacedWidget> & {
    readonly seed?: RecommendationsSeed;
    readonly refusal?: number;
  } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget(placed),
        provideRecommendationsFakes(seed),
        provideRouter([{ path: '**', children: [] }]),
        provideBrowserStorageFake(),
      ],
    });
    const repository = TestBed.inject(ListingRepositoryFake);
    repository.refuse(refusal);
    const kept = TestBed.inject(SeenListings);
    ['demo:4', 'demo:3', 'demo:2', 'demo:1'].forEach((id) => kept.remember(id));
    TestBed.createComponent(RecentlyViewedWidget);
    return repository;
  }
});
