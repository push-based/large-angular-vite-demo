import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import {
  ApiClientFake,
  provideApiClientFake,
} from '@marketplace/core/api/testing';
import {
  answerSearch,
  createSearchResult,
} from '@marketplace/core/search/testing';
import { provideBrowserStorageFake } from '@marketplace/core/storage/testing';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import { listingMother } from '@marketplace/entities/listing/testing';
import {
  ResultsSeed,
  provideResultsFakes,
} from '@marketplace/search/results/testing';
import { ResultGridWidget } from '../result-grid-widget/result-grid-widget';

const listings = [
  listingMother.build({
    id: 'demo:1',
    title: 'Harbour loft',
    categoryName: 'Homes',
    sellerId: 'demo:4',
    sellerName: 'Studio Orrin',
    price: { amount: 80, currency: 'EUR' },
    endsAt: '2026-03-12T10:00:00Z',
  }),
  listingMother.build({
    id: 'demo:2',
    title: 'Blue tandem',
    categoryName: 'Bikes',
    sellerId: 'demo:5',
    sellerName: 'Harbour Supply',
    price: { amount: 420, currency: 'EUR' },
    endsAt: '2026-03-14T10:00:00Z',
  }),
  listingMother.build({
    id: 'demo:3',
    title: 'Garden room',
    categoryName: 'Homes',
    sellerId: 'demo:4',
    sellerName: 'Studio Orrin',
    price: { amount: 950, currency: 'EUR' },
    endsAt: '2026-03-14T12:00:00Z',
  }),
];

describe(ResultGridWidget, () => {
  it('says how many there are, not only how many it shows', async () => {
    mountResultGrid();

    expect(await screen.findByText('3 found')).toBeInstanceOf(HTMLElement);
  });

  it('adds the next ones below', async () => {
    mountResultGrid();
    await screen.findAllByText(/Blue tandem/);
    expect(screen.queryByText(/Garden room/)).toBeNull();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Show more' }),
    );

    expect((await screen.findAllByText(/Garden room/)).length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText(/Blue tandem/).length).toBeGreaterThan(0);
  });

  it('leaves the page to “no results” when nothing fits', async () => {
    const api = mountResultGrid();
    api.onGet('markets/wheels/search', createSearchResult([]));

    const words = await screen.findByText(
      'Nothing fits what you are looking for',
    );
    await expect
      .poll(() => words.closest('[hidden]'))
      .toBeInstanceOf(HTMLElement);
  });

  it('can be tried again when the search failed', async () => {
    const api = mountResultGrid();
    api.fail('GET', 'markets/wheels/search', 503);
    const again = await screen.findByRole('button', { name: 'Try again' });

    api.onGet('markets/wheels/search', answerSearch(listings));
    await userEvent.click(again);

    expect((await screen.findAllByText(/Harbour loft/)).length).toBeGreaterThan(
      0,
    );
  });

  it.each(['small-tiles', 'large-tiles', 'masonry'])(
    'says what matters as “%s”',
    async (design) => {
      mountResultGrid({ design });

      expect(
        (await screen.findAllByText(/Harbour loft/)).length,
      ).toBeGreaterThan(0);
    },
  );

  function mountResultGrid({
    seed = {},
    ...placed
  }: Partial<PlacedWidget> & { readonly seed?: ResultsSeed } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget(placed),
        provideResultsFakes(seed),
        provideRouter([{ path: '**', children: [] }]),
        provideBrowserStorageFake(),
        provideApiClientFake(),
      ],
    });
    const api = TestBed.inject(ApiClientFake);
    api.onGet('markets/wheels/search', answerSearch(listings, { pageSize: 2 }));
    TestBed.createComponent(ResultGridWidget);
    return api;
  }
});
