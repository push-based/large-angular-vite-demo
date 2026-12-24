import { inputBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideMarket } from '@marketplace/core/configuration/testing';
import { categoryMother } from '@marketplace/entities/category/testing';
import { screen } from '@testing-library/dom';
import { provideRouter } from '@angular/router';
import { CategoryInspector } from './category-inspector/category-inspector';
import { CategoryWays } from './category-ways/category-ways';

describe('ways of looking at categories', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideMarket({ market: 'orbit' })],
    });
  });

  it('opens each view of many', async () => {
    const all = categoryMother.list(3);
    const fixture = TestBed.createComponent(CategoryWays, {
      bindings: [inputBinding('categories', () => all)],
    });
    for (const tab of await screen.findAllByRole('tab')) {
      tab.click();
      await fixture.whenStable();
      expect(tab.getAttribute('aria-selected')).toBe('true');
    }
    expect(screen.getAllByRole('tab')).toHaveLength(7);
  });

  it('opens each view of one', async () => {
    const fixture = TestBed.createComponent(CategoryInspector, {
      bindings: [
        inputBinding('category', () => categoryMother.build()),
        inputBinding('editable', () => true),
      ],
    });
    for (const tab of await screen.findAllByRole('tab')) {
      tab.click();
      await fixture.whenStable();
      expect(tab.getAttribute('aria-selected')).toBe('true');
    }
    expect(screen.getAllByRole('tab')).toHaveLength(4);
  });
});
