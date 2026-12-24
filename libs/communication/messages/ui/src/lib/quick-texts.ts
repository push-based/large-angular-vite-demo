import type { Listing } from '@marketplace/entities/listing/model';

/** What people ask before they buy, by how it is sold. In English, for the `text` pipe. */
export function quickQuestions(
  listing: Pick<Listing, 'saleMode'> | undefined,
): readonly string[] {
  switch (listing?.saleMode) {
    case 'auction':
      return [
        'Can you tell me more about its condition?',
        'Where does it come from?',
        'Can I see it before the sale ends?',
      ];
    case 'rental':
    case 'booking':
    case 'contact':
      return [
        'Is it still available?',
        'When can I come and see it?',
        'Is the price negotiable?',
      ];
    case 'offers':
      return [
        'Is it still available?',
        'Is the price negotiable?',
        'How long does delivery take?',
      ];
    default:
      return [
        'Is it still available?',
        'How long does delivery take?',
        'Can I send it back if it doesn’t fit?',
      ];
  }
}

/** And what sellers often answer. */
export const QUICK_ANSWERS: readonly string[] = [
  'Yes, it is still there',
  'I can send it tomorrow',
  'You can pick it up today',
];
