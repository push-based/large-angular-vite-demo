import type { Conversation, ConversationMessage } from './conversation';
import type { ConversationStatus } from './conversation-options';

/** What to call one, in a list or a page title. */
export function conversationTitle(conversation: Conversation): string {
  return conversation.subject;
}

/** What may come after what. Whoever keeps it checks this again. */
const NEXT: Readonly<
  Record<ConversationStatus, readonly ConversationStatus[]>
> = {
  open: ['archived', 'blocked'],
  archived: ['open'],
  blocked: ['open'],
};

const OPEN: readonly ConversationStatus[] = ['open'];

export function nextConversationStatuses({
  status,
}: Pick<Conversation, 'status'>): readonly ConversationStatus[] {
  return NEXT[status];
}

/** Staying the same is always fine. */
export function canConversationBecome(
  { status }: Pick<Conversation, 'status'>,
  next: ConversationStatus,
): boolean {
  return status === next || NEXT[status].includes(next);
}

/** Whether somebody still has to do something, or something still happens by itself. */
export function isConversationOpen({
  status,
}: Pick<Conversation, 'status'>): boolean {
  return OPEN.includes(status);
}

export function lastMessageOf({
  messages,
}: Pick<Conversation, 'messages'>): ConversationMessage | undefined {
  return messages.at(-1);
}

/** Who somebody is talking to. */
export function otherPersonIn(
  { startedById, startedByName, withId, withName }: Conversation,
  ownId: string | undefined,
): { readonly id: string; readonly name: string } {
  return ownId === withId
    ? { id: startedById, name: startedByName }
    : { id: withId, name: withName };
}

/** How many of them somebody hasn't seen yet. Never their own. */
export function unreadFor(
  personId: string | undefined,
  conversation: Pick<Conversation, 'messages' | 'unread'>,
): number {
  return lastMessageOf(conversation)?.authorId === personId
    ? 0
    : conversation.unread;
}
