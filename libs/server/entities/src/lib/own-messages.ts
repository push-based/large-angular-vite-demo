import { randomUUID } from 'node:crypto';
import { Body } from '@marketplace/server/http';
import { Visitor } from '@marketplace/server/session';

const LONGEST = 5000;

/**
 * Keeps what was said before, and signs what is new. Somebody who answers in a
 * conversation sends all of its messages, and could change the others.
 */
export function withOwnMessages(
  draft: Body,
  { user }: Visitor,
  before?: Body,
): Body {
  const sent = listOf(draft['messages']);
  if (!sent.length) return draft;
  const kept = listOf(before?.['messages']);
  const known = new Set(kept.map(({ id }) => id));
  const added = sent
    .filter(({ id, text }) => !known.has(id) && typeof text === 'string')
    .map(({ text, offerId }) => ({
      id: randomUUID(),
      authorId: user?.id,
      authorName: user?.name,
      text: String(text).slice(0, LONGEST),
      sentAt: new Date().toISOString(),
      // Whoever may not see the offer sees that there is one, and no more.
      ...(typeof offerId === 'string' && { offerId }),
    }));
  if (!added.length) return { ...draft, messages: kept };
  // The other one hasn't seen any of what was said since they wrote.
  const isSecond = kept.at(-1)?.['authorId'] === user?.id;
  const waiting = isSecond ? Number(before?.['unread'] ?? 0) : 0;
  return {
    ...draft,
    messages: [...kept, ...added],
    unread: waiting + added.length,
  };
}

function listOf(value: unknown): readonly Body[] {
  return Array.isArray(value) ? value : [];
}
