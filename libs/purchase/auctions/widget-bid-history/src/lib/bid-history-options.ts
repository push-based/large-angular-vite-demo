/** What a market can choose about this widget. */
export interface BidHistoryOptions {
  readonly title: string;
  readonly count: number;
  /** The highest first, or what just came in. */
  readonly show: 'highest' | 'latest';
  readonly whenEmpty: 'hide' | 'say';
}

export const BID_HISTORY_DEFAULTS: BidHistoryOptions = {
  title: 'Bids so far',
  count: 8,
  show: 'highest',
  whenEmpty: 'say',
};

/** Fills the gaps, and keeps numbers within what makes sense. */
export function readBidHistoryOptions(
  options: Partial<BidHistoryOptions> = {},
): BidHistoryOptions {
  const chosen = { ...BID_HISTORY_DEFAULTS, ...options };
  return {
    ...chosen,
    count: Math.min(24, Math.max(1, chosen.count)),
  };
}
