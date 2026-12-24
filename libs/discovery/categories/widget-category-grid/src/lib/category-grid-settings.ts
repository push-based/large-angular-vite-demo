import { toOptions } from '@marketplace/core/forms/util';
import { widgetSettings } from '@marketplace/core/widgets/util';
import { readCategoryGridOptions } from './category-grid-options';

/** What the studio asks about “Category grid”. */
export const categorygridSettings = widgetSettings(readCategoryGridOptions, [
  { name: 'title', label: 'Heading', type: 'text' },
  { name: 'count', label: 'How many at most', type: 'number', min: 1, max: 24 },
  {
    name: 'level',
    label: 'Which categories',
    type: 'choice',
    options: toOptions(['all', 'top']),
  },
  {
    name: 'whenEmpty',
    label: 'When there is nothing to show',
    type: 'choice',
    options: toOptions(['hide', 'say']),
  },
]);
