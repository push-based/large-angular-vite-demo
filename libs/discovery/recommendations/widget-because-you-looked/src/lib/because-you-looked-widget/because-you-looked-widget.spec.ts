import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen, within } from '@testing-library/dom';
import { provideBrowserStorageFake } from '@marketplace/core/storage/testing';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import { SeenListings } from '@marketplace/discovery/recommendations/data-access';
import { provideRecommendationsFakes } from '@marketplace/discovery/recommendations/testing';
import { Listing } from '@marketplace/entities/listing/model';
import { listingMother } from '@marketplace/entities/listing/testing';
import { BecauseYouLookedWidget } from './because-you-looked-widget';

describe(BecauseYouLookedWidget, () => {
  it('shows others like the last one, and says which that was', async () => {
    mountWidget(['demo:oak-lamp']);

    const title = await screen.findByRole('heading', { name: /Oak lamp/ });
    expect(
      within(title)
        .getByRole('link', { name: 'Oak lamp' })
        .getAttribute('href'),
    ).toBe('/wheels/listing/details/demo:oak-lamp');
    expect(screen.getByRole('link', { name: 'Brass lamp' })).toBeInstanceOf(
      HTMLElement,
    );
    expect(screen.queryByRole('link', { name: 'Stool' })).toBeNull();
  });

  it('goes on with more of its type where the category has only a few', async () => {
    mountWidget(['demo:chair']);

    await screen.findByRole('heading', { name: /Chair/ });
    await screen.findByRole('link', { name: 'Shelf' });
    expect(
      screen
        .getAllByRole('link')
        .map((link) => link.textContent?.trim())
        .filter((name) => name === 'Stool' || name === 'Shelf'),
    ).toEqual(['Stool', 'Shelf']);
  });

  it('can be about the last one of another kind', async () => {
    mountWidget(['demo:oak-lamp', 'demo:brass-lamp', 'demo:chair'], {
      options: { about: 2 },
    });

    expect(
      await screen.findByRole('heading', { name: /Chair/ }),
    ).toBeInstanceOf(HTMLElement);
    expect(screen.getByRole('link', { name: 'Stool' })).toBeInstanceOf(
      HTMLElement,
    );
  });

  it('is not there for somebody who is new', async () => {
    const host = mountWidget([]);

    await TestBed.inject(SeenListings).ids();
    expect(host.hidden).toBe(true);
    expect(screen.queryByRole('heading')).toBeNull();
  });

  /** @param seen the last one first */
  function mountWidget(
    seen: readonly string[],
    placed: Partial<PlacedWidget> = {},
  ): HTMLElement {
    TestBed.configureTestingModule({
      providers: [
        provideWidget(placed),
        provideRecommendationsFakes({
          listings: [
            named('Oak lamp', 'demo:lamps', 'light'),
            named('Brass lamp', 'demo:lamps', 'light'),
            named('Chair', 'demo:chairs', 'furniture'),
            named('Shelf', 'demo:storage', 'furniture'),
            named('Stool', 'demo:chairs', 'furniture'),
          ],
        }),
        provideRouter([{ path: '**', children: [] }]),
        provideBrowserStorageFake(),
      ],
    });
    const kept = TestBed.inject(SeenListings);
    seen.toReversed().forEach((id) => kept.remember(id));
    const fixture = TestBed.createComponent(BecauseYouLookedWidget);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  const named = (title: string, categoryId: string, type: string): Listing =>
    listingMother.build({
      id: `demo:${title.toLowerCase().replace(' ', '-')}`,
      title,
      type,
      categoryId,
      status: 'live',
    });
});
