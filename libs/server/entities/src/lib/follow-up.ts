import { Item } from '@marketplace/server/open-market';
import { wordsOfBlocks, countWords } from '@marketplace/core/editor/util';
import type { Article } from '@marketplace/entities/article/model';
import type { Bid } from '@marketplace/entities/bid/model';
import { Guide, canGuideBecome } from '@marketplace/entities/guide/model';
import { Offer, amountOnTheTable } from '@marketplace/entities/offer/model';
import { Order, canOrderBecome } from '@marketplace/entities/order/model';
import { Payment, canPaymentBecome } from '@marketplace/entities/payment/model';
import type { EntityChange } from './entity-routes';

const WORDS_A_MINUTE = 200;

/**
 * What happens by itself once an order, parcel or article moves on: money goes
 * back, fewer are left, a lot costs what was bid last, a label waits for the seller, a guide says what its article says. In a real market
 * the systems behind us do most of this, and this file goes away.
 *
 * @returns what changed because of it, so people hear about that as well
 */
export async function followUp(
  change: EntityChange,
): Promise<readonly EntityChange[]> {
  const { kind, item, before } = change;
  // Every word counts here, not only the status.
  if (kind === 'article') return afterArticle(change);
  if (kind === 'bid' && !before) return afterBid(change);
  if (kind === 'order' && !before) return afterSale(change);
  if (item['status'] === before?.['status']) return [];
  if (kind === 'order') return afterOrder(change);
  if (kind === 'shipment') return afterShipment(change);
  return [];
}

/** The listing says what it stands at, for every list and page that shows it. */
async function afterBid(
  change: EntityChange,
): Promise<readonly EntityChange[]> {
  const { data } = change.market;
  const bid = change.item as Item & Bid;
  const [before] = await data.find('listing', [bid.listingId]);
  const { amount = 0 } = (before?.['price'] ?? {}) as Partial<Bid['amount']>;
  if (!before || bid.amount.amount < amount) return [];
  const { length } = await data.all('bid', {
    filters: { listingId: before.id },
  });
  const item = await data.change('listing', before.id, {
    price: bid.amount,
    bids: Math.max(Number(before['bids'] ?? 0) + 1, length),
  });
  return [{ ...change, kind: 'listing', item, before }];
}

/**
 * Fewer are left. The last one stays: one can also mean that nobody counts
 * them, such as the seats of a course.
 */
async function afterSale(
  change: EntityChange,
): Promise<readonly EntityChange[]> {
  const { data } = change.market;
  const { lines = [] } = change.item as Item & Partial<Order>;
  const changes: EntityChange[] = [];
  for (const { listingId, quantity } of lines) {
    const [before] = await data.find('listing', [listingId]);
    const left = Number(before?.['quantity'] ?? 0);
    if (!before || left <= 1) continue;
    const item = await data.change('listing', listingId, {
      quantity: Math.max(1, left - quantity),
    });
    changes.push({ ...change, kind: 'listing', item, before });
  }
  return [...changes, ...(await payOffers(change))];
}

/** Whoever pays what both agreed on, doesn't have to do it again. */
async function payOffers(
  change: EntityChange,
): Promise<readonly EntityChange[]> {
  const { data } = change.market;
  const { buyerId, lines = [] } = change.item as Item & Partial<Order>;
  const found = await Promise.all(
    lines.map(async ({ listingId, price }) => {
      const filters = {
        listingId,
        buyerId: String(buyerId),
        status: 'accepted',
      };
      const offers = await data.all('offer', { filters });
      return offers.filter(
        (offer) =>
          amountOnTheTable(offer as Item & Offer).amount === price?.amount,
      );
    }),
  );
  const paid = await Promise.all(
    found.flat().map((offer) => move(change, 'offer', offer, 'paid')),
  );
  const isAgreed = found.length > 0 && found.every(({ length }) => length > 0);
  return isAgreed
    ? [...paid, await move(change, 'order', change.item, 'paid')]
    : paid;
}

async function afterOrder(
  change: EntityChange,
): Promise<readonly EntityChange[]> {
  const { status } = change.item;
  if (status === 'cancelled' || status === 'returned') return payBack(change);
  if (status === 'preparing') return makeLabel(change);
  return [];
}

/** What was paid goes back. What wasn't is no longer asked for. */
async function payBack(change: EntityChange): Promise<readonly EntityChange[]> {
  const { data } = change.market;
  const payments = await data.all('payment', {
    filters: { orderId: change.item.id },
  });
  return Promise.all(
    payments.flatMap((payment) => {
      const paid = payment as Item & Payment;
      const next = (['refunded', 'cancelled'] as const).find(
        (status) => paid.status !== status && canPaymentBecome(paid, status),
      );
      return next ? [move(change, 'payment', payment, next)] : [];
    }),
  );
}

/** A parcel to pack, for what somebody has to send. */
async function makeLabel(
  change: EntityChange,
): Promise<readonly EntityChange[]> {
  const { data } = change.market;
  const order = change.item as Item & Order;
  if (!['parcel', 'freight'].includes(order.deliveryMode)) return [];
  const known = await data.all('shipment', { filters: { orderId: order.id } });
  if (known.length) return [];
  const seller = await data.findOne('seller', order.sellerId);
  const item = await data.create('shipment', {
    trackingNumber: `HH${order.number.replace(/\D/g, '')}`,
    orderId: order.id,
    carrier: order.deliveryMode === 'freight' ? 'Heavy Haul' : 'Pellworth Post',
    direction: 'outbound',
    fromAddressId: seller['addressId'] ?? order.addressId,
    toAddressId: order.addressId,
    weight: 1,
    parcels: 1,
    events: [],
  });
  return [{ ...change, kind: 'shipment', item, before: undefined }];
}

/** An order goes the way of its parcel. */
async function afterShipment(
  change: EntityChange,
): Promise<readonly EntityChange[]> {
  const { status, orderId, direction } = change.item;
  const isBack = direction === 'return';
  const next =
    status === 'sent' && !isBack
      ? 'shipped'
      : status === 'delivered'
        ? isBack
          ? 'returned'
          : 'delivered'
        : undefined;
  if (!next) return [];
  const order = await change.market.data.findOne('order', String(orderId));
  const canMove =
    order['status'] !== next && canOrderBecome(order as Item & Order, next);
  return canMove ? [await move(change, 'order', order, next)] : [];
}

/** Visitors read guides. What an editor publishes has to arrive there. */
async function afterArticle(
  change: EntityChange,
): Promise<readonly EntityChange[]> {
  const article = change.item as Item & Article;
  const { data } = change.market;
  if (article.kind !== 'guide') return [];
  if (!article.guideId) {
    if (article.status !== 'published') return [];
    const made = await data.create('guide', {
      ...guideOf(article),
      kind: 'article',
      status: 'published',
    });
    // Tells the article where its guide is, which nobody has to hear about.
    await data.change('article', article.id, { guideId: made.id });
    return [{ ...change, kind: 'guide', item: made, before: undefined }];
  }
  const [guide] = await data.find('guide', [article.guideId]);
  if (!guide) return [];
  const status = article.status === 'published' ? 'published' : 'archived';
  const words = guideOf(article);
  const isSame =
    guide['status'] === status &&
    Object.entries(words).every(
      ([name, value]) => JSON.stringify(guide[name]) === JSON.stringify(value),
    );
  if (isSame || !canGuideBecome(guide as Item & Guide, status)) return [];
  const item = await data.change('guide', guide.id, { ...words, status });
  return [{ ...change, kind: 'guide', item, before: guide }];
}

function guideOf(article: Article): Partial<Guide> {
  const { title, summary, topic, picture, body, authorName } = article;
  const words = countWords(wordsOfBlocks(body));
  return {
    title,
    summary,
    topic,
    body,
    authorName,
    sections: [],
    minutes: Math.max(1, Math.round(words / WORDS_A_MINUTE)),
    ...(picture && { cover: picture }),
  };
}

async function move(
  change: EntityChange,
  kind: string,
  before: Item,
  status: string,
): Promise<EntityChange> {
  const item = await change.market.data.change(kind, before.id, { status });
  return { ...change, kind, item, before };
}
