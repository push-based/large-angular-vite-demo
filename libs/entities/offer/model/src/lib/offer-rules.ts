import type { Money } from '@marketplace/toolkit/money';
import type { Offer } from './offer';
import type { OfferStatus } from './offer-options';

/** What to call one, in a list or a page title. */
export function offerTitle(offer: Offer): string {
  return offer.listingName;
}

/** What may come after what. Whoever keeps it checks this again. */
const NEXT: Readonly<Record<OfferStatus, readonly OfferStatus[]>> = {
  open: ['countered', 'accepted', 'declined', 'withdrawn', 'expired'],
  countered: ['accepted', 'declined', 'withdrawn', 'expired'],
  accepted: ['paid', 'expired'],
  paid: [],
  declined: [],
  withdrawn: [],
  expired: [],
};

const OPEN: readonly OfferStatus[] = ['open', 'countered', 'accepted'];

export function nextOfferStatuses({
  status,
}: Pick<Offer, 'status'>): readonly OfferStatus[] {
  return NEXT[status];
}

/** Staying the same is always fine. */
export function canOfferBecome(
  { status }: Pick<Offer, 'status'>,
  next: OfferStatus,
): boolean {
  return status === next || NEXT[status].includes(next);
}

/** Whether somebody still has to do something, or something still happens by itself. */
export function isOfferOpen({ status }: Pick<Offer, 'status'>): boolean {
  return OPEN.includes(status);
}

/** What the seller asked for instead counts from then on. */
const COUNTERED: readonly OfferStatus[] = ['countered', 'accepted', 'paid'];

/** What it costs whoever takes it, or took it: the counter-offer, if there is one. */
export function amountOnTheTable({
  status,
  amount,
  counterAmount,
}: Offer): Money {
  return COUNTERED.includes(status) && counterAmount ? counterAmount : amount;
}

/** In percent. Zero when it is as much as asked, or more. */
export function belowAskingPrice({
  amount,
  askingPrice,
}: Pick<Offer, 'amount' | 'askingPrice'>): number {
  if (askingPrice.amount <= 0) return 0;
  return Math.max(
    0,
    Math.round((1 - amount.amount / askingPrice.amount) * 100),
  );
}

export function isOfferTooLate(offer: Offer, now = new Date()): boolean {
  return isOfferOpen(offer) && Date.parse(offer.expiresAt) < now.getTime();
}
