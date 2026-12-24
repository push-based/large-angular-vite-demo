/** Something there is to say about it. */
export interface ProductHeroPoint {
  readonly title: string;
  readonly text: string;
}

/** What a market can choose about this widget. */
export interface ProductHeroOptions {
  readonly show: 'most-wanted' | 'newest';
  readonly label: string;
  /** On a stage: what the page says, instead of the name of a thing. */
  readonly title: string;
  readonly text: string;
  /** What comes up one after the other while it turns. */
  readonly points: readonly ProductHeroPoint[];
  readonly whenEmpty: 'hide' | 'say';
}

export const PRODUCT_HERO_DEFAULTS: ProductHeroOptions = {
  show: 'most-wanted',
  label: 'Have a closer look',
  title: '',
  text: '',
  points: [],
  whenEmpty: 'hide',
};

/** Fills the gaps. */
export function readProductHeroOptions(
  options: Partial<ProductHeroOptions> = {},
): ProductHeroOptions {
  return { ...PRODUCT_HERO_DEFAULTS, ...options };
}
