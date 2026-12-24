import { toOptions } from '@marketplace/core/forms/util';
import { widgetSettings } from '@marketplace/core/widgets/util';
import { readSimilarListingsOptions } from './similar-listings-options';

/** What the studio asks about “Similar listings”. */
export const similarlistingsSettings = widgetSettings(
  readSimilarListingsOptions,
  [
    { name: 'title', label: 'Heading', type: 'text' },
    {
      name: 'count',
      label: 'How many at most',
      type: 'number',
      min: 1,
      max: 24,
    },
    {
      name: 'card',
      label: 'How much each one says',
      type: 'choice',
      options: toOptions(['full', 'simple']),
    },
    {
      name: 'whenEmpty',
      label: 'When there is nothing to show',
      type: 'choice',
      options: toOptions(['hide', 'say']),
    },
  ],
);
