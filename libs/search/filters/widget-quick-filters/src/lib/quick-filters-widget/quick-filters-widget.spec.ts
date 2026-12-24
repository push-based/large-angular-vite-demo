import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import {
  ApiClientFake,
  provideApiClientFake,
} from '@marketplace/core/api/testing';
import { provideFieldRegistryFake } from '@marketplace/core/catalog/testing';
import { useMarket } from '@marketplace/core/configuration/testing';
import { answerSearch } from '@marketplace/core/search/testing';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import { listingMother } from '@marketplace/entities/listing/testing';
import {
  FiltersSeed,
  provideFiltersFakes,
} from '@marketplace/search/filters/testing';
import { QuickFiltersWidget } from '../quick-filters-widget/quick-filters-widget';

const listings = [
  {
    ...listingMother.build({
      id: 'demo:1',
      type: 'home',
      price: { amount: 80, currency: 'EUR' },
    }),
    heating: 'Gas',
  },
  {
    ...listingMother.build({
      id: 'demo:2',
      type: 'home',
      price: { amount: 420, currency: 'EUR' },
    }),
    heating: 'Gas',
  },
  {
    ...listingMother.build({
      id: 'demo:3',
      type: 'home',
      price: { amount: 950, currency: 'EUR' },
    }),
    heating: 'Heat pump',
  },
];

describe(QuickFiltersWidget, () => {
  it('says how many there are of each', async () => {
    mountQuickFilters({ design: 'list' });

    const rows = await screen.findAllByRole('listitem');
    expect(rows[0].textContent).toMatch(/Gas\s*2/);
    expect(rows[1].textContent).toMatch(/Heat pump\s*1/);
  });

  it.each(['chips', 'tiles'])(
    'narrows down, and opens up again as “%s”',
    async (design) => {
      mountQuickFilters({ design });

      await userEvent.click(
        await screen.findByRole('button', { name: /Heat pump/ }),
      );
      await expect
        .poll(() => TestBed.inject(Router).url)
        .toBe('/?f.heating=Heat%20pump');

      await userEvent.click(
        await screen.findByRole('button', { name: /Heat pump/, pressed: true }),
      );
      await expect.poll(() => TestBed.inject(Router).url).toBe('/');
    },
  );

  it.each(['chips', 'list', 'tiles'])(
    'says what matters as “%s”',
    async (design) => {
      mountQuickFilters({ design });

      expect((await screen.findAllByText('Gas')).length).toBeGreaterThan(0);
    },
  );

  function mountQuickFilters({
    seed = {},
    ...placed
  }: Partial<PlacedWidget> & { readonly seed?: FiltersSeed } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget(placed),
        provideFiltersFakes(seed),
        provideRouter([{ path: '**', children: [] }]),
        provideApiClientFake(),
        provideFieldRegistryFake(),
      ],
    });
    useMarket({
      market: 'wheels',
      catalog: {
        home: {
          label: 'Home',
          attributes: [
            {
              name: 'heating',
              label: 'Heating',
              type: 'choice',
              filter: 'list',
              options: ['Gas', 'Heat pump'],
            },
          ],
        },
        bike: { label: 'Bike', attributes: [] },
      },
    });
    const api = TestBed.inject(ApiClientFake);
    api.onGet(
      'markets/wheels/search',
      answerSearch(listings, { facets: ['heating'] }),
    );
    TestBed.createComponent(QuickFiltersWidget);
    return api;
  }
});
