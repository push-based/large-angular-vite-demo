import type {
  Conversation,
  ConversationMessage,
} from '@marketplace/entities/conversation/model';
import type { Offer } from '@marketplace/entities/offer/model';
import type { EntityChange } from '@marketplace/server/entities';
import type { Item, OpenMarket } from '@marketplace/server/open-market';
import { buyerAnswer, sayAmount, sellerAnswer } from './answers';
import { listingOf, ownerOf } from './others-looking';
import { roundPrice } from './round-prices';
import type { Stage } from './stage';
import { understand } from './understand';
import { TO_OFFERS, fill } from './words';

/** From here on, a seller takes it. Below the second one, there is nothing to talk about. */
const GOOD_ENOUGH = 0.92;
const TOO_LITTLE = 0.6;
/** Somebody reads, thinks and types. */
const READS: readonly [number, number] = [1, 2.2];
const LETTERS_A_SECOND = 45;

/**
 * Whoever a visitor writes to, or makes an offer. They only answer for people
 * who aren't here: with a second browser, a real person can do it.
 */
export class PeopleAtHome {
  constructor(private readonly stage: Stage) {}

  /** Something new in a conversation. They answer all that was said since their last word. */
  async hearMessage({ market, item, before }: EntityChange): Promise<void> {
    const conversation = item as unknown as Conversation;
    const said = conversation.messages.at(-1);
    const then = (before?.['messages'] ?? []) as readonly unknown[];
    if (conversation.kind !== 'private' || !said) return;
    if (conversation.messages.length <= then.length || said.offerId) return;
    const person = await this.stage.standInFor(
      market,
      otherThan(said.authorId, conversation),
    );
    if (!person) return;
    this.stage.later(
      `answer in ${conversation.id} of ${market.configuration.market}`,
      this.stage.between(...READS),
      () => this.answer(market, conversation.id, person),
    );
  }

  /** A new offer, or what the seller asks for instead. */
  async hearOffer({ market, item, before }: EntityChange): Promise<void> {
    const offer = item as unknown as Offer;
    if (offer.status === before?.['status']) return;
    if (!before) {
      const owner = await this.stage.standInFor(
        market,
        await ownerOf(market, offer),
      );
      if (!owner) return;
      this.stage.later(
        `answer offer ${offer.id} of ${market.configuration.market}`,
        this.stage.between(4, 7),
        () => this.answerOffer(market, offer.id, owner),
      );
    } else if (offer.status === 'countered') {
      const buyer = await this.stage.standInFor(market, offer.buyerId);
      if (!buyer) return;
      this.stage.later(
        `answer counter-offer ${offer.id} of ${market.configuration.market}`,
        this.stage.between(6, 12),
        () => this.answerCounter(market, offer.id, buyer),
      );
    }
  }

  private async answer(
    market: OpenMarket,
    id: string,
    person: Item,
  ): Promise<void> {
    const [found] = await market.data.find('conversation', [id]);
    const conversation = found as unknown as Conversation | undefined;
    if (conversation?.status !== 'open') return;
    const last = conversation.messages.findLastIndex(
      ({ authorId }) => authorId === person.id,
    );
    const asked = conversation.messages.slice(last + 1);
    if (!asked.length) return;
    const { name, language } = market.configuration;
    const facts = {
      conversation,
      asked,
      listing: await listingOf(market, conversation.listingId),
      market: { name, language },
    };
    const text =
      person.id === conversation.startedById
        ? buyerAnswer(facts)
        : sellerAnswer(facts);
    // Whoever thinks about an answer has read it.
    if (conversation.unread) {
      await this.stage.change(
        market,
        'conversation',
        found as Item,
        { unread: 0 },
        person,
      );
    }
    if (!text) return;
    this.type(market, conversation, person, text);
  }

  /** The other side sees that something is coming, for as long as it takes to write it. */
  private type(
    market: OpenMarket,
    conversation: Conversation,
    person: Item,
    text: string,
    /** What they do in the same moment. With `false` there is nothing to say any more. */
    act: () => Promise<boolean> = async () => true,
  ): void {
    const listener = otherThan(person.id, conversation);
    this.stage.hub.send(
      listener,
      market.configuration.market,
      'message.typing',
      {
        conversationId: conversation.id,
        name: person['name'],
      },
    );
    this.stage.later(
      `answer in ${conversation.id} of ${market.configuration.market}`,
      Math.min(6, 1.5 + text.length / LETTERS_A_SECOND),
      async () => {
        if (await act()) await this.say(market, conversation.id, person, text);
      },
    );
  }

  private async say(
    market: OpenMarket,
    id: string,
    person: Item,
    text: string,
    offerId?: string,
  ): Promise<void> {
    const [found] = await market.data.find('conversation', [id]);
    if (!found) return;
    const { messages, unread } = found as unknown as Conversation;
    const message: ConversationMessage = {
      id: `${messages.length + 1}`,
      authorId: person.id,
      authorName: String(person['name']),
      text,
      sentAt: new Date().toISOString(),
      ...(offerId && { offerId }),
    };
    const isSecond = messages.at(-1)?.authorId === person.id;
    await this.stage.change(
      market,
      'conversation',
      found,
      {
        messages: [...messages, message],
        unread: isSecond ? unread + 1 : 1,
      },
      person,
    );
  }

  private async answerOffer(
    market: OpenMarket,
    id: string,
    owner: Item,
  ): Promise<void> {
    const [item] = await market.data.find('offer', [id]);
    const offer = item as unknown as Offer | undefined;
    if (!item || offer?.status !== 'open') return;
    const { amount, askingPrice } = offer;
    const share = askingPrice.amount ? amount.amount / askingPrice.amount : 1;
    const counterAmount = roundPrice({
      ...amount,
      amount:
        amount.amount +
        (askingPrice.amount - amount.amount) * this.stage.between(0.4, 0.65),
    });
    const status =
      share >= GOOD_ENOUGH || counterAmount.amount <= amount.amount
        ? 'accepted'
        : share >= TOO_LITTLE
          ? 'countered'
          : 'declined';
    const decide = async (): Promise<boolean> => {
      const [now] = await market.data.find('offer', [id]);
      if (now?.['status'] !== 'open') return false;
      await this.stage.change(
        market,
        'offer',
        now,
        { status, ...(status === 'countered' && { counterAmount }) },
        owner,
      );
      return true;
    };
    const talk = await this.conversationAbout(market, offer);
    if (!talk) return void (await decide());
    const { language } = understand(
      talk.messages.map(({ text }) => text).join(' '),
      market.configuration.language,
    );
    const value = sayAmount(
      status === 'countered' ? counterAmount : amount,
      language,
    );
    const text = fill(TO_OFFERS[status], language, { amount: value });
    this.type(market, talk, owner, text, decide);
  }

  private async answerCounter(
    market: OpenMarket,
    id: string,
    buyer: Item,
  ): Promise<void> {
    const [item] = await market.data.find('offer', [id]);
    const offer = item as unknown as Offer | undefined;
    if (!item || offer?.status !== 'countered') return;
    const { amount, counterAmount = amount } = offer;
    const most = amount.amount * this.stage.between(1.08, 1.3);
    const status = counterAmount.amount <= most ? 'accepted' : 'declined';
    await this.stage.change(market, 'offer', item, { status }, buyer);
  }

  /** The two may talk about this already. Then the answer belongs there as well. */
  private async conversationAbout(
    market: OpenMarket,
    { id, buyerId, listingId }: Offer,
  ): Promise<Conversation | undefined> {
    const all = (await market.data.all('conversation', {
      filters: { startedById: buyerId, listingId },
    })) as readonly unknown[] as readonly Conversation[];
    return all.find(({ messages }) =>
      messages.some(({ offerId }) => offerId === id),
    );
  }
}

function otherThan(
  id: string,
  { startedById, withId }: Pick<Conversation, 'startedById' | 'withId'>,
): string {
  return id === withId ? startedById : withId;
}
