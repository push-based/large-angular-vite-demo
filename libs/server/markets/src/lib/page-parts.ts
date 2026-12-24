import {
  Options,
  Section,
  WidgetPlacement,
} from '@marketplace/core/configuration/util';

/** Pages by the names the areas use. */
export const LANDING = 'discovery/landing/landing';
export const RESULTS = 'search/results/results';
export const DETAILS = 'listing/details/listing-details';
export const CHECKOUT = 'purchase/checkout/checkout';

/**
 * What the start page says about how a market works. One sentence can't fit
 * both concerts and tractors, so each market has its own among its `texts`.
 */
export const HOW_IT_WORKS =
  'Search or look around, ask what you want to know, then buy, book or bid. We keep your payment until all is well.';

export type Placed = string | WidgetPlacement;

/** One section: `section('even-grid', ['blocks/showcases/seller-grid'], { minWidth: 200 })`. */
export function section(
  arrange: string,
  widgets: readonly Placed[],
  options?: Options,
): Section {
  return {
    arrange,
    ...(options ? { options } : {}),
    widgets: widgets.map((one) =>
      typeof one === 'string' ? { widget: one } : one,
    ),
  };
}

/** Sections beside or below each other, or each behind its label. */
export const sections = (
  arrange: string,
  inside: readonly Section[],
  rest: Omit<Section, 'arrange' | 'widgets' | 'sections'> = {},
): Section => ({ arrange, widgets: [], sections: inside, ...rest });

export function widget(
  name: string,
  options?: Options,
  rest: Omit<WidgetPlacement, 'widget' | 'options'> = {},
): WidgetPlacement {
  return { widget: name, ...(options ? { options } : {}), ...rest };
}

/** A widget inside tabs or an accordion, with the name on its tab. */
export const labelled = (
  label: string,
  name: string,
  options?: Options,
): WidgetPlacement => widget(name, options, { label });

/**
 * Rows about whoever looks, from what they opened before. They are worked out in
 * the browser, and somebody new doesn't see them.
 */
export const PICKED_FOR_YOU: WidgetPlacement = {
  widget: 'discovery/recommendations/picked-for-you',
  design: 'carousel',
  options: { count: 12, whenNew: 'hide' },
};
export const BECAUSE_YOU_LOOKED: WidgetPlacement = {
  widget: 'discovery/recommendations/because-you-looked',
};
/** The questions people ask most, and a place to write to the seller. */
export const ASK_THE_SELLER: WidgetPlacement = {
  widget: 'communication/messages/contact-seller',
  design: 'chat',
};
export const SEEN_BEFORE: WidgetPlacement = {
  widget: 'discovery/recommendations/recently-viewed',
  design: 'carousel',
  options: { howMany: 'fixed', card: 'simple', count: 12 },
};

/**
 * A start page that opens with a market's own words above the search, in the
 * market's language. The rest of the page stays as the preset has it.
 */
export const greeting = (words: {
  readonly title: string;
  readonly text: string;
}) => ({
  slots: {
    hero: [section('stack', [widget('blocks/heroes/search-hero', words)])],
  },
});
