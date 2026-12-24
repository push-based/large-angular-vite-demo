import { inputBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideMarket } from '@marketplace/core/configuration/testing';
import { bidMother } from '@marketplace/entities/bid/testing';
import { screen } from '@testing-library/dom';
import { provideRouter } from '@angular/router';
import { BidInspector } from './bid-inspector/bid-inspector';
import { BidWays } from './bid-ways/bid-ways';

describe('ways of looking at bids', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideMarket({ market: 'orbit' })],
    });
  });

  it('opens each view of many', async () => {
    const all = bidMother.list(3);
    const fixture = TestBed.createComponent(BidWays, {
      bindings: [inputBinding('bids', () => all)],
    });
    for (const tab of await screen.findAllByRole('tab')) {
      tab.click();
      await fixture.whenStable();
      expect(tab.getAttribute('aria-selected')).toBe('true');
    }
    expect(screen.getAllByRole('tab')).toHaveLength(9);
  });

  it('opens each view of one', async () => {
    const fixture = TestBed.createComponent(BidInspector, {
      bindings: [
        inputBinding('bid', () => bidMother.build()),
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
