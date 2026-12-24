import type { Conversation, ConversationMessage } from './conversation';
import {
  CONVERSATION_KIND_OPTIONS,
  CONVERSATION_STATUSES,
} from './conversation-options';
import { listOf, moment, number, object, oneOf, text } from './readers';

const readConversationMessage = object<ConversationMessage>(
  {
    id: text,
    authorId: text,
    authorName: text,
    text: text,
    sentAt: moment,
  },
  { offerId: text },
);

const read = object<Conversation>(
  {
    id: text,
    status: oneOf(CONVERSATION_STATUSES),
    subject: text,
    startedById: text,
    startedByName: text,
    withId: text,
    withName: text,
    kind: oneOf(CONVERSATION_KIND_OPTIONS),
    messages: listOf(readConversationMessage),
    unread: number,
    lastMessageAt: moment,
  },
  {
    listingId: text,
    listingName: text,
  },
);

/**
 * Reads what arrived over the network. Without a part that is always there,
 * it is `undefined`, so nothing half-finished gets on a page.
 */
export function readConversation(value: unknown): Conversation | undefined {
  return read(value);
}
