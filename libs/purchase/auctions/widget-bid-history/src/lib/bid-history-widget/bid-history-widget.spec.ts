import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import {
  BidRepositoryFake,
  bidMother,
} from '@marketplace/entities/bid/testing';
import {
  AuctionsSeed,
  provideAuctionsFakes,
} from '@marketplace/purchase/auctions/testing';
import { BidHistoryWidget } from '../bid-history-widget/bid-history-widget';

describe(BidHistoryWidget, () => {
  it('shows no more than the market wants', async () => {
    mountBidHistory({ options: { count: 2 } });

    // The list has an order of its own, so any two of them may be the ones shown.
    const names = [...new Set(bidMother.list(4).map((one) => one.listingName))];
    const shown = () =>
      names.filter((name) => screen.queryAllByText(name).length).length;
    await expect.poll(shown).toBeGreaterThan(0);
    expect(shown()).toBeLessThanOrEqual(2);
  });

  it('leaves the heading to a tab around it', async () => {
    mountBidHistory({ label: 'In a tab' });

    await screen.findAllByText(bidMother.list(1)[0].listingName);
    expect(screen.queryByRole('heading', { name: 'Bids so far' })).toBeNull();
  });

  it('disappears when there is nothing to show', async () => {
    mountBidHistory({ seed: { bids: [] }, options: { whenEmpty: 'hide' } });

    const words = await screen.findByText(
      'Nobody has bid yet. The first one leads',
    );
    await expect
      .poll(() => words.closest('[hidden]'))
      .toBeInstanceOf(HTMLElement);
  });

  it('says so instead where that helps', async () => {
    mountBidHistory({ seed: { bids: [] } });

    const words = await screen.findByText(
      'Nobody has bid yet. The first one leads',
    );
    expect(words.closest('[hidden]')).toBeNull();
  });

  it('can be tried again when loading failed', async () => {
    const repository = mountBidHistory({ refusal: 503 });
    const again = await screen.findByRole('button', { name: 'Try again' });

    repository.refuse(undefined);
    await userEvent.click(again);

    await expect
      .poll(() => screen.queryByRole('button', { name: 'Try again' }))
      .toBeNull();
  });

  it.each(['rows', 'carousel'])('says what matters as “%s”', async (design) => {
    mountBidHistory({ design });

    expect(
      (await screen.findAllByText(bidMother.list(1)[0].listingName)).length,
    ).toBeGreaterThan(0);
  });

  it('leads to the lot, with the latest bid first', async () => {
    const bids = [
      bidMother.build({ id: 'demo:1', placedAt: '2026-03-01T10:00:00Z' }),
      bidMother.build({
        id: 'demo:2',
        placedAt: '2026-03-01T11:00:00Z',
        listingId: 'demo:7',
        listingName: 'The old mill',
      }),
    ];
    mountBidHistory({ seed: { bids }, options: { show: 'latest' } });

    await screen.findByRole('link', { name: 'The old mill' });
    const [first] = screen.getAllByRole('link');
    expect(first.getAttribute('href')).toContain('listing/details/demo:7');
  });

  function mountBidHistory({
    seed = {
      bids: bidMother.list(4, {
        listingId: 'demo:1',
        amount: { amount: 700, currency: 'EUR' },
      }),
    },
    refusal,
    ...placed
  }: Partial<PlacedWidget> & {
    readonly seed?: AuctionsSeed;
    readonly refusal?: number;
  } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget(placed),
        provideAuctionsFakes(seed),
        provideRouter([{ path: '**', children: [] }]),
      ],
    });
    const repository = TestBed.inject(BidRepositoryFake);
    repository.refuse(refusal);
    TestBed.createComponent(BidHistoryWidget);
    return repository;
  }
});
