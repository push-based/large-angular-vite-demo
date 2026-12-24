import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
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
