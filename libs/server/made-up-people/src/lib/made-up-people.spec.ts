// @vitest-environment node
import type { Conversation } from '@marketplace/entities/conversation/model';
import { listingMother } from '@marketplace/entities/listing/testing';
import type { Listing } from '@marketplace/entities/listing/model';
import { offerMother } from '@marketplace/entities/offer/testing';
import { sellerMother } from '@marketplace/entities/seller/testing';
import { LiveHub } from '@marketplace/server/live';
import type { Item, OpenMarket } from '@marketplace/server/open-market';
import type { Visitor } from '@marketplace/server/session';
import { createMarketServer } from '@marketplace/server/testing';
import { MadeUpPeople } from './made-up-people';

const VISITOR = 'demo:ada';
const SELLER = 'demo:ben';
const euros = (amount: number) => ({ amount, currency: 'EUR' });
const person = (id: string, email = `${id.slice(5)}@mail.invalid`) => ({
  id,
  name: id.slice(5),
  email,
});

describe(MadeUpPeople, () => {
  it('bids at an auction somebody looks at, up to a limit', async () => {
    const { people, all, pass } = await setup({ saleMode: 'auction' });

    people.seen('sneakers', 'demo:1');
    await pass(15);
    expect(await all('bid')).toMatchObject([
      { listingId: 'demo:1', bidderId: 'demo:cleo', amount: euros(100) },
    ]);

    await pass(600);
    const amounts = (await all('bid')).map(
      (bid) => (bid['amount'] as { amount: number }).amount,
    );
    expect(amounts.length).toBeGreaterThan(2);
    expect(amounts).toEqual(amounts.toSorted((a, b) => a - b));
    // Halfway between a quarter and seven tenths more than it stood at.
    expect(Math.max(...amounts)).toBeLessThanOrEqual(148);
  });

  it('leaves a market alone in which nobody is', async () => {
    const { people, all, pass, leave } = await setup({ saleMode: 'auction' });

    people.seen('sneakers', 'demo:1');
    leave();
    await pass(120);

    expect(await all('bid')).toEqual([]);
  });

  it('buys some of many, and leaves enough', async () => {
    const { people, all, pass } = await setup({
      saleMode: 'fixed-price',
      per: 'once',
      quantity: 8,
    });

    people.seen('sneakers', 'demo:1');
    await pass(600);

    expect(await all('order')).toHaveLength(2);
    expect((await all('order'))[0]).toMatchObject({
      buyerId: 'demo:cleo',
      sellerId: 'demo:kicks',
      lines: [{ listingId: 'demo:1', quantity: 1 }],
    });
  });

  it('answers a question, and shows before that somebody is typing', async () => {
    const { say, all, pass, heard } = await setup();

    await say('Is it still available?');
    await pass(2.5);
    expect(heard).toContain('message.typing');
    expect((await talk(all)).messages).toHaveLength(1);
    await pass(7);

    expect((await talk(all)).messages.at(-1)).toMatchObject({
      authorId: SELLER,
      text: expect.stringContaining('still here'),
    });
    expect((await talk(all)).unread).toBe(1);
  });

  it.each([
    ['who is here', { isSellerHere: true }],
    ['who is real', { sellerAddress: 'ben@shop.example' }],
  ])('never speaks for somebody %s', async (_, facts) => {
    const { say, all, pass } = await setup({}, facts);

    await say('Is it still available?');
    await pass(60);

    expect((await talk(all)).messages).toHaveLength(1);
  });

  it.each([
    [95, 'accepted', undefined],
    [75, 'countered', euros(90)],
    [40, 'declined', undefined],
  ])('answers an offer of %i for 100: %s', async (amount, status, counter) => {
    const { offer, all, pass } = await setup({ saleMode: 'offers' });

    await offer(amount);
    await pass(10);

    const [answered] = await all('offer');
    expect(answered).toMatchObject({ status });
    expect(answered['counterAmount']).toEqual(counter);
  });

  it('says it in the chat too, when the offer was made there', async () => {
    const { offer, say, all, pass } = await setup({ saleMode: 'offers' });

    const { id } = await offer(95);
    await say('I offer €95', id);
    await pass(20);

    expect((await talk(all)).messages.map(({ text }) => text)).toEqual([
      'I offer €95',
      'Deal! It is yours for €95. I keep it for you until you have paid.',
    ]);
  });

  it('answers an offer and says so in the same moment', async () => {
    const { offer, say, all, pass } = await setup({ saleMode: 'offers' });
    const { id } = await offer(75);
    await say('I offer €75', id);

    for (let second = 0; second < 20; second++) {
      await pass(1);
      const [{ status }] = await all('offer');
      expect((await talk(all)).messages).toHaveLength(
        status === 'countered' ? 2 : 1,
      );
    }

    expect(await all('offer')).toMatchObject([{ status: 'countered' }]);
  });

  it('sends customers to a seller who is signed in', async () => {
    const { all, pass } = await setup(
      { saleMode: 'offers', status: 'live' },
      { isSellerHere: true },
    );

    await pass(60);
    expect(await all('conversation')).toMatchObject([
      { startedById: 'demo:cleo', withId: SELLER, listingId: 'demo:1' },
    ]);

    await pass(1200);
    expect(await all('conversation')).toHaveLength(2);
    expect(await all('offer')).toHaveLength(2);
  });

  const talk = async (all: (kind: string) => Promise<readonly Item[]>) =>
    (await all('conversation'))[0] as unknown as Conversation;

  async function setup(
    listing: Partial<Listing> = {},
    {
      isSellerHere = false,
      sellerAddress = undefined as string | undefined,
    } = {},
  ) {
    let market: OpenMarket | undefined;
    await createMarketServer(
      async (_app, { markets }) => {
        market = markets.get('sneakers');
      },
      {
        items: {
          listing: [
            listingMother.build({
              id: 'demo:1',
              status: 'live',
              sellerId: 'demo:kicks',
              price: euros(100),
              endsAt: new Date(Date.now() + 86_400_000).toISOString(),
              ...listing,
            }),
          ],
          seller: [sellerMother.build({ id: 'demo:kicks', userId: SELLER })],
          user: [
            person(VISITOR),
            person(SELLER, sellerAddress),
            person('demo:abe'),
            person('demo:cleo'),
            person('demo:real', 'somebody@shop.example'),
          ],
          address: [],
          bid: [],
          order: [],
          offer: [],
          conversation: [],
        },
      },
    );
    if (!market) throw new Error('No market');
    const { data } = market;
    vi.useFakeTimers();
    onTestFinished(() => {
      vi.useRealTimers();
    });
    const hub = new LiveHub();
    const heard: string[] = [];
    const arrive = (personId: string) =>
      hub.add({
        personId,
        sessionId: personId,
        market: 'sneakers',
        send: (topic) => heard.push(topic),
        close: () => undefined,
      });
    const leave = arrive(VISITOR);
    if (isSellerHere) arrive(SELLER);
    const people = new MadeUpPeople({
      markets: new Map([['sneakers', market]]),
      hub,
      onChange: (change) => people.hear(change),
      report: (error) => {
        throw error;
      },
      played: [VISITOR, SELLER],
      random: () => 0.5,
    });
    onTestFinished(people.start());
    const visitor: Visitor = {};
    const make = async (kind: string, draft: object) => {
      const item = await data.create(kind, { ...draft });
      people.hear({ market: market as OpenMarket, kind, item, visitor });
      return item;
    };
    return {
      people,
      heard,
      leave,
      all: (kind: string) => data.all(kind),
      pass: (seconds: number) => vi.advanceTimersByTimeAsync(seconds * 1000),
      say: (text: string, offerId?: string) =>
        make('conversation', {
          kind: 'private',
          status: 'open',
          startedById: VISITOR,
          withId: SELLER,
          listingId: 'demo:1',
          unread: 1,
          messages: [
            {
              id: '1',
              authorId: VISITOR,
              authorName: 'Ada Field',
              text,
              sentAt: new Date().toISOString(),
              ...(offerId && { offerId }),
            },
          ],
        }),
      offer: (amount: number) =>
        make('offer', {
          ...offerMother.build(),
          id: undefined,
          counterAmount: undefined,
          status: 'open',
          listingId: 'demo:1',
          sellerId: 'demo:kicks',
          buyerId: VISITOR,
          amount: euros(amount),
          askingPrice: euros(100),
        }),
    };
  }
});
