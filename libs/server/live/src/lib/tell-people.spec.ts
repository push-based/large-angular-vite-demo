// @vitest-environment node
import { listingMother } from '@marketplace/entities/listing/testing';
import { sellerMother } from '@marketplace/entities/seller/testing';
import { EntityChange } from '@marketplace/server/entities';
import { Item, MarketData } from '@marketplace/server/open-market';
import { LiveHub } from './live-hub';
import { tellPeople } from './tell-people';

const ADA = 'demo:ada';
const BEN = 'demo:ben';

describe(tellPeople, () => {
  it('tells the seller of a listing about an offer', async () => {
    const told = await tellAbout({
      kind: 'offer',
      item: { id: 'demo:1', listingId: 'demo:shoe', buyerId: ADA },
      by: ADA,
    });

    expect(told).toEqual([[BEN, 'offer.received']]);
  });

  it('tells the buyer what became of it', async () => {
    const offer = { id: 'demo:1', listingId: 'demo:shoe', buyerId: ADA };

    const told = await tellAbout({
      kind: 'offer',
      before: { ...offer, status: 'open' },
      item: { ...offer, status: 'accepted' },
      by: BEN,
    });

    expect(told).toEqual([[ADA, 'offer.accepted']]);
  });

  it('tells nobody when the status is still the same', async () => {
    const order = { id: 'demo:1', buyerId: ADA, status: 'shipped' };

    expect(
      await tellAbout({
        kind: 'order',
        before: order,
        item: { ...order, note: 'Ring twice' },
        by: BEN,
      }),
    ).toEqual([]);
  });

  it.each([
    [ADA, BEN],
    [BEN, ADA],
  ])(
    'tells the other side when %s cancels an order',
    async (whoever, other) => {
      const order = { id: 'demo:1', buyerId: ADA, sellerId: 'demo:kicks' };

      const told = await tellAbout({
        kind: 'order',
        before: { ...order, status: 'paid' },
        item: { ...order, status: 'cancelled' },
        by: whoever,
      });

      expect(told).toEqual([[other, 'order.cancelled']]);
    },
  );

  it('tells the other one about a new message, and not that it was read', async () => {
    const said = { id: '1', authorName: 'Ada', text: 'Is it still there?' };
    const conversation = { id: 'demo:1', startedById: ADA, withId: BEN };

    const about = { kind: 'conversation', by: ADA } as const;
    const item = { ...conversation, messages: [said] };

    expect(
      await tellAbout({
        ...about,
        before: { ...conversation, messages: [] },
        item,
      }),
    ).toEqual([[BEN, 'message.received']]);
    expect(
      await tellAbout({ ...about, before: item, item: { ...item, unread: 0 } }),
    ).toEqual([]);
  });

  it('tells the seller behind an order what comes back', async () => {
    const told = await tellAbout({
      kind: 'claim',
      item: { id: 'demo:1', orderId: 'demo:7', reason: 'damaged' },
      by: ADA,
    });

    expect(told).toEqual([[BEN, 'return.requested']]);
  });

  it('tells the buyer once their money is on its way back', async () => {
    const payment = { id: 'demo:1', orderId: 'demo:7', payerId: ADA };

    const told = await tellAbout({
      kind: 'payment',
      before: { ...payment, status: 'paid' },
      item: { ...payment, status: 'refunded' },
      by: BEN,
    });

    expect(told).toEqual([[ADA, 'refund.sent']]);
  });

  it('tells whoever had the highest bid until now', async () => {
    const told = await tellAbout({
      kind: 'bid',
      item: { id: 'demo:new', listingId: 'demo:shoe', bidderId: BEN },
      by: BEN,
    });

    expect(told).toEqual([[ADA, 'auction.outbid']]);
  });

  /** Who hears what: `[person, topic]`. */
  async function tellAbout(change: {
    kind: string;
    item: Item;
    before?: Item;
    by: string;
  }): Promise<[string, string][]> {
    const told: [string, string][] = [];
    const hub = {
      countFor: () => 1,
      notify: (person: string, _: string, { topic }: { topic: string }) =>
        told.push([person, topic]),
    } as unknown as LiveHub;
    const kinds: Readonly<Record<string, unknown[]>> = {
      listing: [
        listingMother.build({ id: 'demo:shoe', sellerId: 'demo:kicks' }),
      ],
      seller: [sellerMother.build({ id: 'demo:kicks', userId: BEN })],
      // Highest first, the new one among them.
      bid: [
        { id: 'demo:new', bidderId: BEN },
        { id: 'demo:old', bidderId: ADA },
      ],
    };
    const data = {
      find: async (kind: string) => kinds[kind],
      findOne: async () => ({ id: 'demo:7', sellerId: 'demo:kicks' }),
      all: async (kind: string) => kinds[kind],
    } as unknown as MarketData;

    await tellPeople(hub, {
      market: { data, configuration: { market: 'sneakers' } },
      kind: change.kind,
      item: change.item,
      before: change.before,
      visitor: { user: { id: change.by } },
    } as unknown as EntityChange);
    return told;
  }
});
