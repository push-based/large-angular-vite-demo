import { Binding, Type, inputBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideMarket } from '@marketplace/core/configuration/testing';
import { collectionMother } from '@marketplace/entities/collection/testing';
import { screen } from '@testing-library/dom';
import { CollectionCard } from './collection-card/collection-card';
import { CollectionLabel } from './collection-label/collection-label';
import { CollectionRow } from './collection-row/collection-row';
import { CollectionTile } from './collection-tile/collection-tile';
import { provideRouter } from '@angular/router';

describe('the views of a collection', () => {
  it('shows a card with a link to it', async () => {
    mount(CollectionCard, 'somewhere');

    const link = await screen.findByRole('link', { name: 'Comet' });

    expect(link.getAttribute('href')).toBe('/orbit/somewhere');
    expect(screen.getAllByText('Draft').length).toBeGreaterThan(0);
  });

  it.each<[string, Type<unknown>]>([
    ['row', CollectionRow],
    ['tile', CollectionTile],
  ])('shows its name in a %s, also without a link', async (_, view) => {
    mount(view);

    expect((await screen.findAllByText('Comet')).length).toBeGreaterThan(0);

    expect(screen.queryByRole('link')).toBeNull();
  });

  it('says where it stands', async () => {
    mount(CollectionLabel);

    expect(await screen.findByText('Draft')).toBeTruthy();
  });

  it('says nothing about it while everything is as usual', async () => {
    mount(CollectionCard, 'somewhere', { isUsual: true });

    await screen.findByRole('link', { name: 'Comet' });

    // Not by its word: a date can be called "Published" as well.
    expect(document.querySelector('entity-collection-label')).toBeNull();
  });
});

function mount(view: Type<unknown>, link?: string, { isUsual = false } = {}) {
  const collection = collectionMother.build({
    ...{ id: 'demo:1', name: 'Comet', status: 'draft' },
    ...(isUsual && { status: 'published' }),

    updatedAt: '2026-03-09T12:00:00Z',
  });
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideMarket({ market: 'orbit' })],
  });
  const bindings: Binding[] = [inputBinding('collection', () => collection)];
  if (link) bindings.push(inputBinding('link', () => link));
  TestBed.createComponent(view, { bindings });
}
