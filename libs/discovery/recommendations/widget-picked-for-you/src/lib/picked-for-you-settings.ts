import { toOptions } from '@marketplace/core/forms/util';
import { widgetSettings } from '@marketplace/core/widgets/util';
import { readPickedForYouOptions } from './picked-for-you-options';

/** What the studio asks about “Picked for you”. */
export const pickedForYouSettings = widgetSettings(readPickedForYouOptions, [
  { name: 'title', label: 'Heading', type: 'text' },
  { name: 'titleWhenNew', label: 'Heading for new visitors', type: 'text' },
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
    name: 'whenNew',
    label: 'What new visitors see',
    type: 'choice',
    options: toOptions(['popular', 'hide']),
  },
]);
