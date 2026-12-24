import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import {
  CategoriesSeed,
  provideCategoriesFakes,
} from '@marketplace/discovery/categories/testing';
import {
  CategoryRepositoryFake,
  categoryMother,
} from '@marketplace/entities/category/testing';
import { CategoryGridWidget } from '../category-grid-widget/category-grid-widget';

describe(CategoryGridWidget, () => {
  it('leaves out categories with nothing in them', async () => {
    mountCategoryGrid({
      seed: {
        categories: [
          categoryMother.build({
            id: 'demo:1',
            name: 'Bikes',
            status: 'visible',
            listings: 3,
          }),
          categoryMother.build({
            id: 'demo:2',
            name: 'Boats',
            status: 'visible',
            listings: 0,
          }),
        ],
      },
    });

    await screen.findByText('Bikes');
    expect(screen.queryByText('Boats')).toBeNull();
  });

  it('shows no more than the market wants', async () => {
    mountCategoryGrid({ options: { count: 2 } });

    // The list has an order of its own, so any two of them may be the ones shown.
    const names = [...new Set(categoryMother.list(4).map((one) => one.name))];
    const shown = () =>
      names.filter((name) => screen.queryAllByText(name).length).length;
    await expect.poll(shown).toBeGreaterThan(0);
    expect(shown()).toBeLessThanOrEqual(2);
  });

  it('keeps to the departments where a market has many', async () => {
    const shown = { status: 'visible', listings: 3 } as const;
    mountCategoryGrid({
      options: { level: 'top' },
      seed: {
        categories: [
          categoryMother.build({
            ...shown,
            id: 'demo:1',
            name: 'Tools',
            parentId: undefined,
          }),
          categoryMother.build({
            ...shown,
            id: 'demo:2',
            name: 'Hand tools',
            parentId: 'demo:1',
          }),
        ],
      },
    });

    await screen.findByText('Tools');
    expect(screen.queryByText('Hand tools')).toBeNull();
  });

  it('leaves the heading to a tab around it', async () => {
    mountCategoryGrid({ label: 'In a tab' });

    await screen.findAllByText(categoryMother.list(1)[0].name);
    expect(screen.queryByRole('heading', { name: 'Look around' })).toBeNull();
  });

  it('disappears when there is nothing to show', async () => {
    mountCategoryGrid({ seed: { categories: [] } });

    const words = await screen.findByText(
      'This market doesn’t sort what it has yet',
    );
    await expect
      .poll(() => words.closest('[hidden]'))
      .toBeInstanceOf(HTMLElement);
  });

  it('says so instead where that helps', async () => {
    mountCategoryGrid({
      seed: { categories: [] },
      options: { whenEmpty: 'say' },
    });

    const words = await screen.findByText(
      'This market doesn’t sort what it has yet',
    );
    expect(words.closest('[hidden]')).toBeNull();
  });

  it('can be tried again when loading failed', async () => {
    const repository = mountCategoryGrid({ refusal: 503 });
    const again = await screen.findByRole('button', { name: 'Try again' });

    repository.refuse(undefined);
    await userEvent.click(again);

    await expect
      .poll(() => screen.queryByRole('button', { name: 'Try again' }))
      .toBeNull();
  });

  it.each(['equal', 'circles'])('says what matters as “%s”', async (design) => {
    mountCategoryGrid({ design });

    expect(
      (await screen.findAllByText(categoryMother.list(1)[0].name)).length,
    ).toBeGreaterThan(0);
  });

  function mountCategoryGrid({
    seed = {
      categories: categoryMother.list(4, {
        status: 'visible',
        listings: 12,
        position: 7,
      }),
    },
    refusal,
    ...placed
  }: Partial<PlacedWidget> & {
    readonly seed?: CategoriesSeed;
    readonly refusal?: number;
  } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget(placed),
        provideCategoriesFakes(seed),
        provideRouter([{ path: '**', children: [] }]),
      ],
    });
    const repository = TestBed.inject(CategoryRepositoryFake);
    repository.refuse(refusal);
    TestBed.createComponent(CategoryGridWidget);
    return repository;
  }
});
