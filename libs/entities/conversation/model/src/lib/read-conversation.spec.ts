import { readConversation } from './read-conversation';
import { conversationWords, selectConversations } from './select-conversations';
import type { Conversation } from './conversation';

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

describe(readConversation, () => {
  it('reads what we send, and nothing else', () => {
    expect(readConversation({ ...conversation, surprise: true })).toEqual(
      conversation,
    );
  });

  it('refuses it without subject', () => {
    expect(
      readConversation({ ...conversation, subject: undefined }),
    ).toBeUndefined();
    expect(
      readConversation({ ...conversation, status: 'made-up' }),
    ).toBeUndefined();
    expect(readConversation('a text')).toBeUndefined();
  });
});

describe(selectConversations, () => {
  it('finds by words and exact values, in pages', () => {
    const others = [2, 3, 4].map((id) => ({
      ...conversation,
      id: `demo:${id}`,
    }));
    const all = [conversation, ...others];

    expect(conversationWords(conversation)).toContain('Is it still available?');
    expect(
      selectConversations(all, { text: 'is', sort: '-id', pageSize: 3 }),
    ).toMatchObject({
      items: [{ id: 'demo:4' }, { id: 'demo:3' }, { id: 'demo:2' }],
      total: 4,
    });
    expect(
      selectConversations(all, { filters: { id: 'demo:3' } }).items,
    ).toEqual([others[1]]);
    expect(selectConversations(all, { text: 'zebra crossing' }).total).toBe(0);
  });
});
