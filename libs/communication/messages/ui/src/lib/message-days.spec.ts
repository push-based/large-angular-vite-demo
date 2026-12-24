import type { ConversationMessage } from '@marketplace/entities/conversation/model';
import { messageDays } from './message-days';

describe(messageDays, () => {
  it('names today and yesterday, and puts the oldest first', () => {
    const days = messageDays(
      [
        say('1', '2026-03-01T10:00'),
        say('2', '2026-03-08T10:00'),
        say('3', '2026-03-09T10:00'),
      ],
      'demo:1',
      NOW,
    );

    expect(days.map(({ day, name }) => [day, name])).toEqual([
      ['2026-03-01', 'before'],
      ['2026-03-08', 'yesterday'],
      ['2026-03-09', 'today'],
    ]);
  });

  it('knows whose they are, and which go on', () => {
    const [{ messages }] = messageDays(
      [
        say('1', '2026-03-09T10:00', 'demo:1'),
        say('2', '2026-03-09T10:01', 'demo:2'),
        say('3', '2026-03-09T10:02', 'demo:2'),
        say('4', '2026-03-09T11:30', 'demo:2'),
      ],
      'demo:1',
      NOW,
    );

    expect(messages.map(({ isOwn, goesOn }) => [isOwn, goesOn])).toEqual([
      [true, false],
      [false, false],
      [false, true],
      [false, false],
    ]);
  });

  const NOW = new Date('2026-03-09T12:00');

  function say(
    id: string,
    at: string,
    authorId = 'demo:2',
  ): ConversationMessage {
    return { id, authorId, authorName: 'Milo', text: 'Hello', sentAt: at };
  }
});
