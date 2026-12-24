// @vitest-environment node
import type { ConversationMessage } from '@marketplace/entities/conversation/model';
import { conversationMother } from '@marketplace/entities/conversation/testing';
import type { Listing } from '@marketplace/entities/listing/model';
import { listingMother } from '@marketplace/entities/listing/testing';
import { buyerAnswer, sellerAnswer } from './answers';

const ADA = 'demo:ada';
const BEN = 'demo:ben';

describe('what made-up people answer', () => {
  it('greets once, and says how many there are', () => {
    const first = [message(ADA, 'Is it still available?')];

    expect(sellerAnswer(talk(first, first, { quantity: 4, per: 'once' }))).toBe(
      'Hi Ada! Yes, it is still here. I have 4 of them.',
    );
    const next = message(ADA, 'And can I collect it?');
    expect(
      sellerAnswer(talk([...first, message(BEN, 'Yes'), next], [next])),
    ).toMatch(/^You can come by in /);
  });

  it.each([
    ['offers', /Make me an offer/],
    ['fixed-price', /The price is fixed/],
    ['auction', /up to the bidders/],
  ] as const)(
    'knows how %s work when asked about the price',
    (saleMode, said) => {
      const asked = [message(ADA, 'Any discount?')];

      expect(sellerAnswer(talk(asked, asked, { saleMode }))).toMatch(said);
    },
  );

  it('doesn’t count what comes in sizes', () => {
    const first = [message(ADA, 'Is it still available?')];
    const attributes = { variants: ['Size=38 | 3', 'Size=39 | 1'] };

    expect(
      sellerAnswer(
        talk(first, first, { quantity: 4, per: 'once', attributes }),
      ),
    ).toBe('Hi Ada! Yes, it is still here.');
  });

  it('answers in the language it was asked in', () => {
    const asked = [message(ADA, 'Hallo, ist es noch verfügbar?')];

    expect(sellerAnswer(talk(asked, asked, { quantity: 1 }))).toBe(
      'Hallo Ada! Ja, es ist noch da.',
    );
  });

  it('asks back when it understands nothing, and not the same twice', () => {
    const [first, second] = [message(ADA, 'Purple?'), message(ADA, 'Seven?')];
    const one = sellerAnswer(talk([first], [first]));

    const other = sellerAnswer(
      talk([first, message(BEN, one), second], [second]),
    );

    expect(one).toContain('Good question');
    expect(other).not.toContain('Good question');
  });

  it('lets a buyer come to an end', () => {
    const asked = message(ADA, 'Is it still available?');
    const yes = message(BEN, 'Yes, it is');

    expect(buyerAnswer(talk([asked, yes], [yes]))).toContain('I will take it');
    expect(
      buyerAnswer(talk([asked, yes, asked, yes, asked, yes], [yes])),
    ).toBeUndefined();
  });

  const message = (authorId: string, text: string): ConversationMessage => ({
    id: text,
    authorId,
    authorName: authorId === ADA ? 'Ada Field' : 'Ben Moss',
    text,
    sentAt: '2026-03-09T12:00:00Z',
  });

  function talk(
    messages: readonly ConversationMessage[],
    asked: readonly ConversationMessage[],
    listing: Partial<Listing> = {},
  ) {
    return {
      conversation: conversationMother.build({
        startedById: ADA,
        withId: BEN,
        messages,
      }),
      asked,
      listing: listingMother.build({ quantity: 1, ...listing }),
      market: { name: 'Farwharf', language: 'en' },
    };
  }
});
