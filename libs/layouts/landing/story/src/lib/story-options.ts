import { defineOptions, oneOf } from '@marketplace/core/layout/util';

export const STORY_OPTIONS = defineOptions({
  start: oneOf(
    { below: 'Below the header', under: 'Up under a see-through header' },
    'Where the first part begins',
  ),
  rhythm: oneOf(
    { calm: 'A lot of room', close: 'Closer together' },
    'Room between the parts',
  ),
  extra: oneOf(
    { dark: 'Dark', tinted: 'Tinted', plain: 'Plain' },
    'Color behind the last part',
  ),
});
