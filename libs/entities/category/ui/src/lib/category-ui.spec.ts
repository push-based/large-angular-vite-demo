import { Binding, Type, inputBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideMarket } from '@marketplace/core/configuration/testing';
import { categoryMother } from '@marketplace/entities/category/testing';
import { screen } from '@testing-library/dom';
import { CategoryCard } from './category-card/category-card';
import { CategoryLabel } from './category-label/category-label';
import { CategoryRow } from './category-row/category-row';
import { CategoryTile } from './category-tile/category-tile';
import { provideRouter } from '@angular/router';

describe('the views of a category', () => {
  it('shows a card with a link to it', async () => {
    mount(CategoryCard, 'somewhere');

    const link = await screen.findByRole('link', { name: 'Comet' });

    expect(link.getAttribute('href')).toBe('/orbit/somewhere');
    expect(screen.getAllByText('Hidden').length).toBeGreaterThan(0);
  });

  it.each<[string, Type<unknown>]>([
    ['row', CategoryRow],
    ['tile', CategoryTile],
  ])('shows its name in a %s, also without a link', async (_, view) => {
    mount(view);

    expect((await screen.findAllByText('Comet')).length).toBeGreaterThan(0);

    expect(screen.queryByRole('link')).toBeNull();
  });

  it('says where it stands', async () => {
    mount(CategoryLabel);

    expect(await screen.findByText('Hidden')).toBeTruthy();
  });

  it('says nothing about it while everything is as usual', async () => {
    mount(CategoryCard, 'somewhere', { isUsual: true });

    await screen.findByRole('link', { name: 'Comet' });

    // Not by its word: a date can be called "Published" as well.
    expect(document.querySelector('entity-category-label')).toBeNull();
  });
});

function mount(view: Type<unknown>, link?: string, { isUsual = false } = {}) {
  const category = categoryMother.build({
    ...{ id: 'demo:1', name: 'Comet', status: 'hidden' },
    ...(isUsual && { status: 'visible' }),
  });
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideMarket({ market: 'orbit' })],
  });
  const bindings: Binding[] = [inputBinding('category', () => category)];
  if (link) bindings.push(inputBinding('link', () => link));
  TestBed.createComponent(view, { bindings });
}
