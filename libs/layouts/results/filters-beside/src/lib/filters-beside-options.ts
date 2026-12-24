import { defineOptions, oneOf, yesNo } from '@marketplace/core/layout/util';

export const FILTERS_BESIDE_OPTIONS = defineOptions({
  side: oneOf(['start', 'end'], 'Side of the filters'),
  summary: oneOf(
    { below: 'Below each other', beside: 'Beside each other' },
    'Heading and order on large screens',
  ),
  filtersOpen: yesNo(true, 'Start with the filters open on large screens'),
});
