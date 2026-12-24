import { NewNotification } from '@marketplace/core/notifications/util';
import { EntityChange } from '@marketplace/server/entities';
import { Item, MarketData, OpenMarket } from '@marketplace/server/open-market';
import { LiveHub } from './live-hub';
import { writeTo } from './write-to-people';

interface Told
  extends Pick<NewNotification, 'topic' | 'text' | 'tone' | 'values'> {
  /** A button. `about` is what the action calls the id of the thing. */
  readonly action?: {
    readonly label: string;
    readonly name: string;
    readonly about: string;
  };
}

/** The seller hears about these when somebody makes one. */
const NEW: Readonly<Record<string, Told>> = {
  offer: { topic: 'offer.received', text: 'You received an offer' },
  order: {
    topic: 'order.placed',
    text: 'You sold something',
    tone: 'success',
  },
  review: { topic: 'review.posted', text: 'Somebody wrote a review' },
  question: { topic: 'question.asked', text: 'Somebody has a question' },
  booking: { topic: 'booking.requested', text: 'Somebody wants to come by' },
  claim: {
    topic: 'claim.opened',
    text: 'A buyer reported a problem',
    tone: 'warning',
  },
};

/** For these reasons a claim is about sending something back. */
const RETURNS = ['changed-mind', 'damaged', 'not-as-described'];
const RETURN: Told = {
  topic: 'return.requested',
  text: 'A buyer wants to send something back',
};

/** And whoever made it hears what became of it, by its new status. */
const NEXT: Readonly<Record<string, Readonly<Record<string, Told>>>> = {
  offer: {
    accepted: {
      topic: 'offer.accepted',
      text: 'Your offer was accepted. Pay within two days to keep it.',
      tone: 'success',
      action: { label: 'Pay now', name: 'checkout.start', about: 'offerId' },
    },
    countered: {
      topic: 'offer.countered',
      text: 'You got a counter-offer',
    },
    declined: { topic: 'offer.declined', text: 'Your offer was declined' },
  },
  order: {
    shipped: { topic: 'order.shipped', text: 'Your order is on its way' },
    ready: { topic: 'order.ready', text: 'Your order is ready for pickup' },
    cancelled: {
      topic: 'order.cancelled',
      text: 'An order was cancelled',
      tone: 'warning',
    },
  },
  payment: {
    refunded: {
      topic: 'refund.sent',
      text: 'Your money is on its way back',
      tone: 'success',
    },
    'partly-refunded': {
      topic: 'refund.sent',
      text: 'Part of your money is on its way back',
      tone: 'success',
    },
  },
  claim: {
    decided: {
      topic: 'claim.resolved',
      text: 'There is an answer to your claim',
      tone: 'success',
    },
    'waiting-for-buyer': {
      topic: 'claim.answered',
      text: 'The seller has a question for you',
    },
  },
  question: {
    answered: {
      topic: 'question.answered',
      text: 'Your question was answered',
    },
  },
  booking: {
    confirmed: {
      topic: 'booking.confirmed',
      text: 'Your appointment is confirmed',
      tone: 'success',
    },
    declined: {
      topic: 'booking.declined',
      text: 'Your appointment was declined',
      tone: 'warning',
    },
  },
};

const MAKERS: Readonly<Record<string, string>> = {
  offer: 'buyerId',
  order: 'buyerId',
  payment: 'payerId',
  claim: 'openedById',
  question: 'askedById',
  booking: 'guestId',
};

/** Tells the other side about a change: at once, or by email if they aren't here. */
export async function tellPeople(
  hub: LiveHub,
  { market, kind, item, before, visitor }: EntityChange,
): Promise<void> {
  const { data } = market;
  const tell = async (personId: unknown, told: Told | undefined) => {
    // Nobody needs to hear what they did themselves.
    if (!told || typeof personId !== 'string') return;
    if (personId === visitor.user?.id) return;
    const { action, ...said } = told;
    const about = { about: item.id };
    const message = action
      ? {
          ...said,
          ...about,
          action: {
            label: action.label,
            name: action.name,
            params: { [action.about]: item.id },
          },
        }
      : { ...said, ...about };
    await tellPerson(hub, personId, message, market);
  };

  if (kind === 'conversation') {
    const said = newMessage(item, before);
    // Read, archived or blocked: nothing to hear.
    if (!said) return;
    const told: Told = {
      topic: 'message.received',
      text: '{name}: {text}',
      values: { name: String(said['authorName']), text: shorten(said['text']) },
      action: { label: 'Reply', name: 'message.open', about: 'conversationId' },
    };
    await Promise.all([
      tell(item['startedById'], told),
      tell(item['withId'], told),
    ]);
    return;
  }
  if (kind === 'bid' && !before) {
    const text = 'Somebody bid more than you';
    await tell(await previousBidder(data, item), {
      topic: 'auction.outbid',
      text,
      tone: 'warning',
    });
    return;
  }
  if (!before) {
    const isReturn =
      kind === 'claim' && RETURNS.includes(String(item['reason']));
    const told = isReturn ? RETURN : NEW[kind];
    if (told) await tell(await sellerBehind(data, item), told);
    return;
  }
  if (before['status'] === item['status']) return;
  const told = NEXT[kind]?.[String(item['status'])];
  if (!told) return;
  await tell(item[MAKERS[kind] ?? ''], told);
  if (item['status'] === 'cancelled')
    await tell(await sellerBehind(data, item), told);
}

const LONGEST = 90;

function newMessage(item: Item, before?: Item): Item | undefined {
  const [now, then] = [item, before].map((one) =>
    Array.isArray(one?.['messages']) ? (one['messages'] as Item[]) : [],
  );
  return now.length > then.length ? now.at(-1) : undefined;
}

function shorten(text: unknown): string {
  const all = String(text);
  return all.length > LONGEST ? `${all.slice(0, LONGEST - 1).trimEnd()}…` : all;
}

/** Who has to do something, by where a sale stands. Otherwise it is the seller. */
const BUYERS_TURN: readonly unknown[] = ['placed', 'ready'];

/** A sale stands still, and somebody has to do something about it. */
export async function remindAboutSale(
  hub: LiveHub,
  market: OpenMarket,
  order: Item,
): Promise<void> {
  const isBuyers = BUYERS_TURN.includes(order['status']);
  const personId = isBuyers
    ? order['buyerId']
    : await sellerBehind(market.data, order);
  if (typeof personId !== 'string') return;
  const message: NewNotification = {
    topic: 'order.placed',
    text: isBuyers
      ? 'Order {number} is waiting for you'
      : 'Order {number} is waiting for you to go on',
    values: { number: String(order['number']) },
    tone: 'warning',
  };
  await tellPerson(hub, personId, message, market);
}

/** At once, or by email if they aren't here. */
export async function tellPerson(
  hub: LiveHub,
  personId: string,
  message: NewNotification,
  market: OpenMarket,
): Promise<void> {
  const { market: name } = market.configuration;
  if (hub.countFor(personId, name)) hub.notify(personId, name, message);
  else await writeTo(personId, message, market);
}

/** The person who sells what this is about. */
export async function sellerBehind(
  data: MarketData,
  about: Item,
): Promise<unknown> {
  const item =
    typeof about['orderId'] === 'string'
      ? await data.findOne('order', about['orderId'])
      : about;
  const listingId = item['listingId'];
  const listings =
    item['sellerId'] || typeof listingId !== 'string'
      ? []
      : await data.find('listing', [listingId]);
  const sellerId = item['sellerId'] ?? listings[0]?.['sellerId'];
  if (typeof sellerId !== 'string') return undefined;
  const [seller] = await data.find('seller', [sellerId]);
  return seller?.['userId'];
}

async function previousBidder(data: MarketData, bid: Item): Promise<unknown> {
  const listingId = String(bid['listingId']);
  const bids = await data.all('bid', {
    filters: { listingId },
    sort: '-amount',
  });
  return bids.find(({ id }) => id !== bid.id)?.['bidderId'];
}
