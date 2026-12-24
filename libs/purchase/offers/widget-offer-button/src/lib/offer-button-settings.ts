import { toOptions } from '@marketplace/core/forms/util';
import { widgetSettings } from '@marketplace/core/widgets/util';
import { readOfferButtonOptions } from './offer-button-options';

/** What the studio asks about “Offer button”. */
export const offerbuttonSettings = widgetSettings(readOfferButtonOptions, [
  { name: 'title', label: 'Heading', type: 'text' },
  { name: 'text', label: 'Why one would', type: 'text' },
  {
    name: 'look',
    label: 'Look of the button',
    type: 'choice',
    options: toOptions(['loud', 'quiet']),
  },
  {
    name: 'whenEmpty',
    label: 'When there is nothing to show',
    type: 'choice',
    options: toOptions(['hide', 'say']),
  },
]);
