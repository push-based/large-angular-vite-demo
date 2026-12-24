import { Binding, Type, inputBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideMarket } from '@marketplace/core/configuration/testing';
import { bidMother } from '@marketplace/entities/bid/testing';
import { screen } from '@testing-library/dom';
import { BidCard } from './bid-card/bid-card';
import { BidLabel } from './bid-label/bid-label';
import { BidRow } from './bid-row/bid-row';
import { provideRouter } from '@angular/router';

describe('the views of a bid', () => {
  it('shows a card with a link to it', async () => {
    mount(BidCard, 'somewhere');

    const link = await screen.findByRole('link', { name: 'Comet' });

    expect(link.getAttribute('href')).toBe('/orbit/somewhere');
    expect(screen.getAllByText('Highest bid').length).toBeGreaterThan(0);
  });

  it.each<[string, Type<unknown>]>([['row', BidRow]])(
    'shows the amount in a %s, also without a link',
    async (_, view) => {
      mount(view);

      expect((await screen.findAllByText('Comet')).length).toBeGreaterThan(0);
      expect(screen.getAllByText('€120').length).toBeGreaterThan(0);
      expect(screen.queryByRole('link')).toBeNull();
    },
  );

  it('says where it stands', async () => {
    mount(BidLabel);

    expect(await screen.findByText('Highest bid')).toBeTruthy();
  });
});

function mount(view: Type<unknown>, link?: string) {
  const bid = bidMother.build({
    ...{ id: 'demo:1', listingName: 'Comet', status: 'leading' },

    amount: { amount: 120, currency: 'EUR' },
    placedAt: '2026-03-09T12:00:00Z',
  });
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideMarket({ market: 'orbit' })],
  });
  const bindings: Binding[] = [inputBinding('bid', () => bid)];
  if (link) bindings.push(inputBinding('link', () => link));
  TestBed.createComponent(view, { bindings });
}
