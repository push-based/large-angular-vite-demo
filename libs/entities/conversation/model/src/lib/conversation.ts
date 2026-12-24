import type {
  ConversationKind,
  ConversationStatus,
} from './conversation-options';

export interface ConversationMessage {
  readonly id: string;
  readonly authorId: string;
  readonly authorName: string;
  readonly text: string;
  readonly sentAt: string;
  /** What this message offers, for both to answer right where they talk. */
  readonly offerId?: string;
}

/** One conversation, whichever source it comes from. */
export interface Conversation {
  /** With its source: `demo:12`. */
  readonly id: string;
  readonly status: ConversationStatus;
  readonly subject: string;
  readonly startedById: string;
  readonly startedByName: string;
  readonly withId: string;
  readonly withName: string;
  readonly listingId?: string;
  readonly listingName?: string;
  readonly kind: ConversationKind;
  readonly messages: readonly ConversationMessage[];
  /** For whoever didn't write the last message, see `unreadFor`. */
  readonly unread: number;
  readonly lastMessageAt: string;
}

/** What somebody fills in. Everything else is up to whoever keeps it. */
export type ConversationDraft = Omit<
  Conversation,
  | 'id'
  | 'startedByName'
  | 'withName'
  | 'listingName'
  | 'unread'
  | 'lastMessageAt'
  | 'status'
> & {
  /** Without it, a new one starts as `open`. */
  readonly status?: ConversationStatus;
  /** Zero, once whoever they were written to has seen them. */
  readonly unread?: number;
};
