/** What a market can choose about this widget. */
export interface BecauseYouLookedOptions {
  /** Which of the things they looked at: 1 is the last one, 2 the last of another kind. */
  readonly about: number;
  readonly count: number;
  /** `simple` is the picture, the name and the price. */
  readonly card: 'full' | 'simple';
}

export const BECAUSE_YOU_LOOKED_DEFAULTS: BecauseYouLookedOptions = {
  about: 1,
  count: 8,
  card: 'simple',
};

/** Fills the gaps, and keeps numbers within what makes sense. */
export function readBecauseYouLookedOptions(
  options: Partial<BecauseYouLookedOptions> = {},
): BecauseYouLookedOptions {
  const chosen = { ...BECAUSE_YOU_LOOKED_DEFAULTS, ...options };
  return {
    ...chosen,
    about: Math.min(5, Math.max(1, Math.round(chosen.about))),
    count: Math.min(24, Math.max(1, chosen.count)),
  };
}
