import { TestBed } from '@angular/core/testing';
import {
  Router,
  provideRouter,
  withComponentInputBinding,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import {
  CategoriesSeed,
  provideCategoriesFakes,
} from '@marketplace/discovery/categories/testing';
import { categoryTitle } from '@marketplace/entities/category/model';
import {
  CategoryRepositoryFake,
  categoryMother,
} from '@marketplace/entities/category/testing';
import { CategoryIndexPage } from '../category-index-page/category-index-page';

describe(CategoryIndexPage, () => {
  it('shows what there is', async () => {
    const categories = categoryMother.list(3, {});
    await openPage({ categories });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'All categories' }),
    ).toBeInstanceOf(HTMLElement);
    expect(
      (await screen.findAllByText(categoryTitle(categories[0]))).length,
    ).toBeGreaterThan(0);
  });

  it('finds by words, and keeps them in the address', async () => {
    await openPage({
      categories: [
        categoryMother.build({ id: 'demo:1', name: 'Lantern' }),
        categoryMother.build({ id: 'demo:2', name: 'Compass' }),
      ],
    });
    await screen.findAllByText('Compass');

    await userEvent.type(screen.getByRole('searchbox'), 'lantern{Enter}');

    await expect.poll(() => screen.queryAllByText('Compass')).toEqual([]);
    expect((await screen.findAllByText('Lantern')).length).toBeGreaterThan(0);
    expect(TestBed.inject(Router).url).toContain('q=lantern');
  });

  it('says so when nothing fits, and shows everything again', async () => {
    await openPage({ categories: categoryMother.list(2, {}) }, '?q=xyzzy');

    await userEvent.click(
      await screen.findByRole('button', { name: 'Show everything' }),
    );

    await expect.poll(() => screen.queryByText('Nothing fits')).toBeNull();
    expect(TestBed.inject(Router).url).not.toContain('q=');
  });

  it('can be tried again when it fails', async () => {
    const categories = categoryMother.list(1, {});
    await openPage({ categories }, '', 503);
    const again = await screen.findByRole('button', { name: 'Try again' });

    TestBed.inject(CategoryRepositoryFake).refuse(undefined);
    await userEvent.click(again);

    expect(
      (await screen.findAllByText(categoryTitle(categories[0]))).length,
    ).toBeGreaterThan(0);
  });

  async function openPage(seed: CategoriesSeed, query = '', refusal?: number) {
    TestBed.configureTestingModule({
      providers: [
        provideCategoriesFakes(seed),
        provideRouter(
          [{ path: 'page', component: CategoryIndexPage }],
          withComponentInputBinding(),
        ),
      ],
    });
    TestBed.inject(CategoryRepositoryFake).refuse(refusal);
    await RouterTestingHarness.create(`/page${query}`);
  }
});
