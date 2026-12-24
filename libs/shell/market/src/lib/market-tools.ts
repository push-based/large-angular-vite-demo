import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { frameLayout } from '@marketplace/core/layout/data-access';
import { WidgetRegistry } from '@marketplace/core/widgets/util';

export const BAG = 'purchase/bag/bag-button';

/**
 * What stands in the header of every market, left out where its domain is
 * switched off. They are widgets like any other: the app only knows their names.
 */
export const HEADER_TOOLS = [
  { widget: 'communication/messages/unread-messages', design: 'compact' },
  { widget: BAG, design: 'compact' },
] as const;

/** The frame and its tools, loaded together before the first page is drawn. */
export const frameLayoutWithTools: ResolveFn<void> = async (...route) => {
  const widgets = inject(WidgetRegistry);
  await Promise.all([
    frameLayout(...route),
    widgets.preload(HEADER_TOOLS.map(({ widget }) => widget)),
  ]);
};
