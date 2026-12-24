import { defineOptions, oneOf, yesNo } from '@marketplace/core/layout/util';

export const HEADER_AND_FOOTER_OPTIONS = defineOptions({
  width: oneOf(['narrow', 'wide', 'full'], 'Page width', 'wide'),
  navigation: oneOf(['beside', 'below'], 'Menu on large screens'),
  header: oneOf(
    { solid: 'A bar of its own', clear: 'See-through, over the page' },
    'Look of the header',
  ),
  footer: oneOf({ light: 'Light', dark: 'Dark' }, 'Color of the footer'),
  stickyHeader: yesNo(true, 'Keep the header in view'),
});
