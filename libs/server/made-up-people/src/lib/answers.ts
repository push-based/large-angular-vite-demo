import type {
  Conversation,
  ConversationMessage,
} from '@marketplace/entities/conversation/model';
import type { Listing } from '@marketplace/entities/listing/model';
import type { Money } from '@marketplace/toolkit/money';
import { type Language, type Topic, understand } from './understand';
import {
  BUYER_SAYS,
  HELLO,
  MORE_LEFT,
  OPEN_TO_OFFERS,
  SELLER_ASKS_BACK,
  SELLER_SAYS,
  UP_TO_THE_BIDS,
  fill,
} from './words';

export interface AnswerFacts {
  readonly conversation: Conversation;
  /** What was said since the last answer. */
  readonly asked: readonly ConversationMessage[];
  readonly listing?: Listing;
  readonly market: { readonly name: string; readonly language: string };
}

/** What a seller says to a question, in the language it was asked in. */
export function sellerAnswer(facts: AnswerFacts): string {
  const { conversation, asked, listing, market } = facts;
  const { language, topics } = understand(textOf(asked), market.language);
  const values = {
    name: asked[0]?.authorName.split(' ')[0] ?? '',
    market: market.name,
    city: listing?.location.city ?? '',
    count: listing?.quantity ?? 0,
  };
  const answers = topics
    // Whoever asks and says thanks wants the answer.
    .filter((topic, _, all) => topic !== 'thanks' || all.length === 1)
    .flatMap((topic) => aboutTopic(topic, listing))
    .map((said) => fill(said, language, values));
  if (!answers.length) {
    const before = conversation.messages.length - asked.length;
    const next = SELLER_ASKS_BACK[Math.ceil(before / 2)];
    answers.push(fill(next ?? SELLER_ASKS_BACK[2], language));
  }
  // Only the first time. Nobody greets in every sentence.
  const isFirst = asked.length === conversation.messages.length;
  if (isFirst) answers.unshift(fill(HELLO, language, values));
  return [...new Set(answers)].join(' ');
}

/** And a buyer to what the seller answers. Nothing once everything is said. */
export function buyerAnswer(facts: AnswerFacts): string | undefined {
  const { conversation, asked, market } = facts;
  const own = conversation.messages.filter(
    ({ authorId }) => authorId === conversation.startedById,
  );
  if (own.length > 2) return undefined;
  const { language, topics } = understand(textOf(asked), market.language);
  const said = topics.includes('no')
    ? BUYER_SAYS.no
    : topics.includes('yes') || topics.includes('available')
      ? BUYER_SAYS.yes
      : BUYER_SAYS.else;
  return fill(said, language);
}

function aboutTopic(topic: Topic, listing: Listing | undefined) {
  const { saleMode, quantity = 1, per, attributes } = listing ?? {};
  switch (topic) {
    case 'yes':
    case 'no':
      return [];
    case 'price':
      if (saleMode === 'auction') return [UP_TO_THE_BIDS];
      return [saleMode === 'offers' ? OPEN_TO_OFFERS : SELLER_SAYS.price];
    case 'origin':
      return [
        saleMode === 'auction' ? SELLER_SAYS.origin : SELLER_SAYS.shipping,
      ];
    case 'available':
      // Of a size or a colour there may be another number left.
      return per === 'once' && quantity > 1 && !attributes?.['variants']
        ? [SELLER_SAYS.available, MORE_LEFT]
        : [SELLER_SAYS.available];
    default:
      return [SELLER_SAYS[topic]];
  }
}

const textOf = (messages: readonly ConversationMessage[]) =>
  messages.map(({ text }) => text).join(' ');

export function sayAmount(
  { amount, currency }: Money,
  language: Language,
): string {
  return new Intl.NumberFormat(language, {
    style: 'currency',
    currency,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}
