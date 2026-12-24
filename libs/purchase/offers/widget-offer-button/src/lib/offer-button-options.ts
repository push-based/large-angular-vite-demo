/** What a market can choose about this widget. */
export interface OfferButtonOptions {
  readonly title: string;
  readonly text: string;
  /** `quiet` where another button is the first choice. */
  readonly look: 'loud' | 'quiet';
  readonly whenEmpty: 'hide' | 'say';
}

export const OFFER_BUTTON_DEFAULTS: OfferButtonOptions = {
  title: 'Make an offer',
  text: 'The seller answers within two days. You only pay when they say yes.',
  look: 'loud',
  whenEmpty: 'say',
};

/** Fills the gaps. */
export function readOfferButtonOptions(
  options: Partial<OfferButtonOptions> = {},
): OfferButtonOptions {
  return { ...OFFER_BUTTON_DEFAULTS, ...options };
}
