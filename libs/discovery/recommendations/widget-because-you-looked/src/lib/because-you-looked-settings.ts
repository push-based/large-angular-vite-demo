import { toOptions } from '@marketplace/core/forms/util';
import { widgetSettings } from '@marketplace/core/widgets/util';
import { readBecauseYouLookedOptions } from './because-you-looked-options';

/** What the studio asks about “Because you looked”. */
export const becauseYouLookedSettings = widgetSettings(
  readBecauseYouLookedOptions,
  [
    {
      name: 'about',
      label: 'Which thing they looked at, 1 is the last',
      type: 'number',
      min: 1,
      max: 5,
    },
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
  ],
);
