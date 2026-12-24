import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import { provideBrowserStorageFake } from '@marketplace/core/storage/testing';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import { SeenListings } from '@marketplace/discovery/recommendations/data-access';
import { provideRecommendationsFakes } from '@marketplace/discovery/recommendations/testing';
import {
  ListingRepositoryFake,
  listingMother,
} from '@marketplace/entities/listing/testing';
import { PickedForYouWidget } from './picked-for-you-widget';

describe(PickedForYouWidget, () => {
  it('shows somebody new what most people like', async () => {
    mountWidget();

    expect(
      await screen.findByRole('heading', { name: 'Many people like these' }),
    ).toBeInstanceOf(HTMLElement);
    expect(screen.queryByRole('link', { name: 'See all' })).toBeNull();
  });

  it('puts first what is like the things somebody looked at', async () => {
    mountWidget({ seen: ['demo:lamp'] });

    await screen.findByRole('heading', { name: 'Picked for you' });
    const links = screen
      .getAllByRole('link')
      .map((link) => link.textContent?.trim());
    expect(links).toEqual(['See all', 'Brass lamp', 'Chair']);
  });

  it('can stay away until we know somebody', async () => {
    const host = mountWidget({ options: { whenNew: 'hide' } });

    await screen.findByText('Many people like these');
    expect(host.hidden).toBe(true);
  });

  it('can be tried again when loading failed', async () => {
    mountWidget({ refusal: 503 });
    const again = await screen.findByRole('button', { name: 'Try again' });

    TestBed.inject(ListingRepositoryFake).refuse(undefined);
    await userEvent.click(again);

    expect(
      await screen.findByRole('heading', { name: 'Many people like these' }),
    ).toBeInstanceOf(HTMLElement);
  });

  function mountWidget({
    seen = [],
    refusal,
    ...placed
  }: Partial<PlacedWidget> & {
    readonly seen?: readonly string[];
    readonly refusal?: number;
  } = {}): HTMLElement {
    TestBed.configureTestingModule({
      providers: [
        provideWidget(placed),
        provideRecommendationsFakes({
          listings: [
            named('demo:chair', 'Chair', 'demo:chairs', 90),
            named('demo:lamp', 'Oak lamp', 'demo:lamps', 50),
            named('demo:brass', 'Brass lamp', 'demo:lamps', 10),
          ],
        }),
        provideRouter([{ path: '**', children: [] }]),
        provideBrowserStorageFake(),
      ],
    });
    TestBed.inject(ListingRepositoryFake).refuse(refusal);
    const kept = TestBed.inject(SeenListings);
    seen.forEach((id) => kept.remember(id));
    return TestBed.createComponent(PickedForYouWidget).nativeElement;
  }

  const named = (
    id: string,
    title: string,
    categoryId: string,
    favorites: number,
  ) =>
    listingMother.build({ id, title, categoryId, favorites, status: 'live' });
});
