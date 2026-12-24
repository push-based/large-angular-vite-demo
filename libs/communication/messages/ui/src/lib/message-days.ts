import type { ConversationMessage } from '@marketplace/entities/conversation/model';

export interface MessageOnPage extends ConversationMessage {
  readonly isOwn: boolean;
  /** Said right after another one of theirs, so the name isn't needed again. */
  readonly goesOn: boolean;
}

export interface MessageDay {
  /** Such as `2026-03-09`. */
  readonly day: string;
  readonly name: 'today' | 'yesterday' | 'before';
  readonly messages: readonly MessageOnPage[];
}

const MINUTES_APART = 5;

/** Day by day, oldest first, the way a conversation is read. */
export function messageDays(
  messages: readonly ConversationMessage[],
  ownId: string | undefined,
  now = new Date(),
): readonly MessageDay[] {
  const days = new Map<string, MessageOnPage[]>();
  messages.forEach((message, index) => {
    const day = dayOf(new Date(message.sentAt));
    const before = messages[index - 1];
    const goesOn =
      before?.authorId === message.authorId &&
      dayOf(new Date(before.sentAt)) === day &&
      Date.parse(message.sentAt) - Date.parse(before.sentAt) <
        MINUTES_APART * 60_000;
    const shown = { ...message, isOwn: message.authorId === ownId, goesOn };
    days.set(day, [...(days.get(day) ?? []), shown]);
  });
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  return [...days].map(([day, said]) => ({
    day,
    name:
      day === dayOf(now)
        ? 'today'
        : day === dayOf(yesterday)
          ? 'yesterday'
          : 'before',
    messages: said,
  }));
}

/** Where whoever reads it is, not in Greenwich. */
function dayOf(date: Date): string {
  const [month, day] = [date.getMonth() + 1, date.getDate()].map((part) =>
    String(part).padStart(2, '0'),
  );
  return `${date.getFullYear()}-${month}-${day}`;
}
