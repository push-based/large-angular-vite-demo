import type { Offer } from './offer';
import {
  amountOnTheTable,
  belowAskingPrice,
  canOfferBecome,
  isOfferOpen,
  isOfferTooLate,
  nextOfferStatuses,
} from './offer-rules';

const offer: Offer = {
  id: 'demo:1',
  status: 'open',
  listingId: 'demo:1',
  listingName: 'Somebody',
  buyerId: 'demo:1',
  buyerName: 'Somebody',
  sellerId: 'demo:1',
  sellerName: 'Somebody',
  amount: { amount: 15, currency: 'EUR' },
  askingPrice: { amount: 20, currency: 'EUR' },
  madeAt: '2026-03-09T12:00:00Z',
  expiresAt: '2026-03-09T12:00:00Z',
};
const create = (changes: Partial<Offer> = {}): Offer => ({
  ...offer,
  ...changes,
});

describe('the rules of an offer', () => {
  it('goes from open only where it may', () => {
    const one = create({ status: 'open' });

    expect(nextOfferStatuses(one)).toEqual([
      'countered',
      'accepted',
      'declined',
      'withdrawn',
      'expired',
    ]);
    expect(canOfferBecome(one, 'countered')).toBe(true);
    expect(canOfferBecome(one, 'paid')).toBe(false);
  });

  it('knows when there is nothing left to do', () => {
    expect(isOfferOpen(create({ status: 'open' }))).toBe(true);
    expect(isOfferOpen(create({ status: 'paid' }))).toBe(false);
  });

  const euros = (amount: number) => ({ amount, currency: 'EUR' });

  it('counts the counter-offer once there is one', () => {
    const prices = { amount: euros(80), counterAmount: euros(90) };

    expect(amountOnTheTable(create({ ...prices, status: 'open' }))).toEqual(
      euros(80),
    );
    expect(
      amountOnTheTable(create({ ...prices, status: 'countered' })),
    ).toEqual(euros(90));
    // Agreeing on it doesn't bring the first one back.
    expect(amountOnTheTable(create({ ...prices, status: 'accepted' }))).toEqual(
      euros(90),
    );
  });

  it('says how far below the asking price it is', () => {
    expect(
      belowAskingPrice({ amount: euros(80), askingPrice: euros(100) }),
    ).toBe(20);
    expect(
      belowAskingPrice({ amount: euros(120), askingPrice: euros(100) }),
    ).toBe(0);
  });

  it('can only be late while it is open', () => {
    const later = new Date('2026-04-01T00:00:00Z');

    expect(isOfferTooLate(create({ status: 'open' }), later)).toBe(true);
    expect(isOfferTooLate(create({ status: 'paid' }), later)).toBe(false);
  });
});
