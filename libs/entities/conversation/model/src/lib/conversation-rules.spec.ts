import type { Conversation } from './conversation';
import {
  canConversationBecome,
  isConversationOpen,
  lastMessageOf,
  nextConversationStatuses,
  otherPersonIn,
  unreadFor,
} from './conversation-rules';

const conversation: Conversation = {
  id: 'demo:1',
  status: 'open',
  subject: 'Is it still available?',
  startedById: 'demo:1',
  startedByName: 'Somebody',
  withId: 'demo:1',
  withName: 'Somebody',
  kind: 'private',
  messages: [
    {
      id: '1',
      authorId: 'demo:1',
      authorName: 'Somebody',
      text: 'Hello! Is it still available?',
      sentAt: '2026-03-09T12:00:00Z',
    },
  ],
  unread: 0,
  lastMessageAt: '2026-03-09T12:00:00Z',
};
const create = (changes: Partial<Conversation> = {}): Conversation => ({
  ...conversation,
  ...changes,
});

describe('the rules of a conversation', () => {
  it('goes from open only where it may', () => {
    const one = create({ status: 'open' });

    expect(nextConversationStatuses(one)).toEqual(['archived', 'blocked']);
    expect(canConversationBecome(one, 'archived')).toBe(true);
  });

  it('knows when there is nothing left to do', () => {
    expect(isConversationOpen(create({ status: 'open' }))).toBe(true);
    expect(isConversationOpen(create({ status: 'archived' }))).toBe(false);
  });

  it('shows the one on the other side', () => {
    const conversation = create({
      startedById: 'demo:1',
      startedByName: 'Ada',
      withId: 'demo:2',
      withName: 'Milo',
    });

    expect(otherPersonIn(conversation, 'demo:1').name).toBe('Milo');
    expect(otherPersonIn(conversation, 'demo:2').name).toBe('Ada');
  });

  it('counts what is new only for whoever didn’t write it', () => {
    const conversation = create({ unread: 2 });

    expect(unreadFor('demo:1', conversation)).toBe(0);
    expect(unreadFor('demo:2', conversation)).toBe(2);
  });

  it('knows what was said last', () => {
    expect(lastMessageOf(create())?.text).toBe('Hello! Is it still available?');
    expect(lastMessageOf({ messages: [] })).toBeUndefined();
  });
});
