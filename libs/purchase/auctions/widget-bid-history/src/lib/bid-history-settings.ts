import { toOptions } from '@marketplace/core/forms/util';
import { widgetSettings } from '@marketplace/core/widgets/util';
import { readBidHistoryOptions } from './bid-history-options';

/** What the studio asks about “Bid history”. */
export const bidhistorySettings = widgetSettings(readBidHistoryOptions, [
  { name: 'title', label: 'Heading', type: 'text' },
  { name: 'count', label: 'How many at most', type: 'number', min: 1, max: 24 },
  {
    name: 'show',
    label: 'Which ones first',
    type: 'choice',
    options: toOptions(['highest', 'latest']),
  },
  {
    name: 'whenEmpty',
    label: 'When there is nothing to show',
    type: 'choice',
    options: toOptions(['hide', 'say']),
  },
]);
