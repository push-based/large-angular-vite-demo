/** What a market can choose about this widget. */
export interface PickedForYouOptions {
  readonly title: string;
  /** For somebody who hasn't looked at anything yet. */
  readonly titleWhenNew: string;
  readonly count: number;
  /** `simple` is the picture, the name and the price. */
  readonly card: 'full' | 'simple';
  /** Whether somebody new sees what most people like. */
  readonly whenNew: 'popular' | 'hide';
}

export const PICKED_FOR_YOU_DEFAULTS: PickedForYouOptions = {
  title: 'Picked for you',
  titleWhenNew: 'Many people like these',
  count: 8,
  card: 'simple',
  whenNew: 'popular',
};

/** Fills the gaps, and keeps numbers within what makes sense. */
export function readPickedForYouOptions(
  options: Partial<PickedForYouOptions> = {},
): PickedForYouOptions {
  const chosen = { ...PICKED_FOR_YOU_DEFAULTS, ...options };
  return {
    ...chosen,
    count: Math.min(24, Math.max(1, chosen.count)),
  };
}
