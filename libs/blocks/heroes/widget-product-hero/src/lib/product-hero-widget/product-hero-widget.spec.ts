import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import {
  HeroesSeed,
  provideHeroesFakes,
} from '@marketplace/blocks/heroes/testing';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import { Listing, listingTitle } from '@marketplace/entities/listing/model';
import {
  ListingRepositoryFake,
  listingMother,
} from '@marketplace/entities/listing/testing';
import { ProductHeroWidget } from '../product-hero-widget/product-hero-widget';

describe(ProductHeroWidget, () => {
  it('leads to what it shows', async () => {
    mountProductHero();

    expect(
      await screen.findByRole('link', { name: 'Have a closer look' }),
    ).toHaveProperty('pathname', '/wheels/listing/details/demo:1');
  });

  it('disappears when there is nothing to show', async () => {
    mountProductHero({ seed: { listings: [] } });

    const words = await screen.findByText('Nothing for sale right now');
    await expect
      .poll(() => words.closest('[hidden]'))
      .toBeInstanceOf(HTMLElement);
  });

  it('says so instead where that helps', async () => {
    mountProductHero({ seed: { listings: [] }, options: { whenEmpty: 'say' } });

    const words = await screen.findByText('Nothing for sale right now');
    expect(words.closest('[hidden]')).toBeNull();
  });

  it('can be tried again when loading failed', async () => {
    const repository = mountProductHero({ refusal: 503 });
    const again = await screen.findByRole('button', { name: 'Try again' });

    repository.refuse(undefined);
    await userEvent.click(again);

    await expect
      .poll(() => screen.queryByRole('button', { name: 'Try again' }))
      .toBeNull();
  });

  it.each(['single', 'trio', 'stage'])(
    'says what matters as “%s”',
    async (design) => {
      mountProductHero({ design });

      expect(
        (await screen.findAllByText(listingMother.list(1)[0].title)).length,
      ).toBeGreaterThan(0);
    },
  );

  it('lets people choose what stands on the stage', async () => {
    const [first, second] = listingMother.list(2, { status: 'live' });
    mountProductHero({
      design: 'stage',
      options: { title: 'Checked by hand' },
      seed: {
        listings: [painted(first, '#c4212b'), painted(second, '#2f55c4')],
      },
    });

    await userEvent.click(
      await screen.findByRole('button', { name: listingTitle(second) }),
    );

    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      'Checked by hand',
    );
    await expect
      .poll(() => screen.getAllByRole('link', { name: listingTitle(second) }))
      .not.toHaveLength(0);
  });

  it('puts each colour on the stage once', async () => {
    const listings = listingMother
      .list(3, { status: 'live' })
      .map((one) => painted(one, '#c4212b'));
    mountProductHero({ design: 'stage', seed: { listings } });

    await screen.findByRole('group', { name: 'Choose what to look at' });
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
    expect(screen.queryAllByRole('button', { pressed: false })).toEqual([]);
  });

  it('says every point about what turns', async () => {
    mountProductHero({
      design: 'turning',
      options: {
        title: 'Turned over twice',
        points: [
          { title: 'The sole', text: 'We measure the tread.' },
          { title: 'The seams', text: 'We look at each.' },
        ],
      },
    });

    expect(
      await screen.findByRole('heading', { name: 'Turned over twice' }),
    ).toBeInstanceOf(HTMLElement);
    expect(
      screen.getAllByRole('listitem').map(({ textContent }) => textContent),
    ).toEqual([
      expect.stringContaining('We measure the tread.'),
      expect.stringContaining('We look at each.'),
    ]);
  });

  const painted = (listing: Listing, color: string): Listing => ({
    ...listing,
    pictures: [{ ...listing.pictures[0], color, isCutOut: true }],
  });

  function mountProductHero({
    seed = {
      listings: listingMother.list(4, { status: 'live', favorites: 9 }),
    },
    refusal,
    ...placed
  }: Partial<PlacedWidget> & {
    readonly seed?: HeroesSeed;
    readonly refusal?: number;
  } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget(placed),
        provideHeroesFakes(seed),
        provideRouter([{ path: '**', children: [] }]),
      ],
    });
    const repository = TestBed.inject(ListingRepositoryFake);
    repository.refuse(refusal);
    TestBed.createComponent(ProductHeroWidget);
    return repository;
  }
});
