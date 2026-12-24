import { inputBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideMarket } from '@marketplace/core/configuration/testing';
import { collectionMother } from '@marketplace/entities/collection/testing';
import { screen } from '@testing-library/dom';
import { provideRouter } from '@angular/router';
import { CollectionInspector } from './collection-inspector/collection-inspector';
import { CollectionWays } from './collection-ways/collection-ways';

describe('ways of looking at collections', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideMarket({ market: 'orbit' })],
    });
  });

  it('opens each view of many', async () => {
    const all = collectionMother.list(3);
    const fixture = TestBed.createComponent(CollectionWays, {
      bindings: [inputBinding('collections', () => all)],
    });
    for (const tab of await screen.findAllByRole('tab')) {
      tab.click();
      await fixture.whenStable();
      expect(tab.getAttribute('aria-selected')).toBe('true');
    }
    expect(screen.getAllByRole('tab')).toHaveLength(9);
  });

  it('opens each view of one', async () => {
    const fixture = TestBed.createComponent(CollectionInspector, {
      bindings: [
        inputBinding('collection', () => collectionMother.build()),
        inputBinding('editable', () => true),
      ],
    });
    for (const tab of await screen.findAllByRole('tab')) {
      tab.click();
      await fixture.whenStable();
      expect(tab.getAttribute('aria-selected')).toBe('true');
    }
    expect(screen.getAllByRole('tab')).toHaveLength(5);
  });
});
