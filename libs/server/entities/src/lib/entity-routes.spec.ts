// @vitest-environment node
import { FastifyInstance } from 'fastify';
import { Item } from '@marketplace/server/open-market';
import { bookingMother } from '@marketplace/entities/booking/testing';
import { campaignMother } from '@marketplace/entities/campaign/testing';
import { conversationMother } from '@marketplace/entities/conversation/testing';
import { listingMother } from '@marketplace/entities/listing/testing';
import { offerMother } from '@marketplace/entities/offer/testing';
import { orderMother } from '@marketplace/entities/order/testing';
import { paymentMother } from '@marketplace/entities/payment/testing';
import { promotionMother } from '@marketplace/entities/promotion/testing';
import { reviewMother } from '@marketplace/entities/review/testing';
import { sellerMother } from '@marketplace/entities/seller/testing';
import {
  Client,
  MarketServerOptions,
  createMarketServer,
} from '@marketplace/server/testing';
import { announceChanges } from './announce-changes';
import { entityRoutes } from './entity-routes';

const routes = (app: FastifyInstance) =>
  app.register(entityRoutes, { onChange: announceChanges({ log: app.log }) });

const MARKET = '/api/markets/sneakers';

const sneaker = listingMother.build({
  id: 'demo:1',
  status: 'live',
  sellerId: 'demo:kicks',
  attributes: {
    size: 42,
    materials: [{ name: 'Leather', share: 80 }],
    weight: { value: 310, unit: 'g' },
  },
});
const draft = listingMother.build({
  id: 'demo:2',
  status: 'draft',
  sellerId: 'demo:kicks',
});
const listing = [sneaker, draft];

describe('entityRoutes', () => {
  it('sends a listing whole, with what only this market knows about it', async () => {
    const client = (await setup({ listing })).visitor();

    const one = await client.get(`${MARKET}/listings/demo:1`);
    const list = await client.get(`${MARKET}/listings`);
    const some = await client.get(`${MARKET}/listings?ids=demo:1,demo:404`);

    // JSON has no `undefined`.
    const whole = JSON.parse(JSON.stringify(sneaker));
    expect(one.json()).toEqual(whole);
    expect(list.json().items).toEqual([whole]);
    expect(some.json().items).toEqual([whole]);
  });

  it('shows a draft to whoever sells it, and to nobody else', async () => {
    const server = await setup({ listing });
    const statusFor = async (name: 'ben' | 'cleo' | 'ada') =>
      (await (await server.signedIn(name)).get(`${MARKET}/listings/demo:2`))
        .statusCode;

    expect(await statusFor('ben')).toBe(200);
    expect(await statusFor('cleo')).toBe(404);
    expect(await statusFor('ada')).toBe(404);
  });

  it('takes the listings of a blocked seller off the market', async () => {
    const seller = [{ id: 'demo:kicks', status: 'blocked' }];
    const server = await setup({ listing, seller });
    const listingsFor = async (client: Client) =>
      (await client.get(`${MARKET}/listings`)).json().total;

    expect(await listingsFor(server.visitor())).toBe(0);
    // They still see what they have.
    expect(await listingsFor(await server.signedIn('ben'))).toBe(2);
  });

  it('refuses what the market doesn’t sell, but not somebody’s draft', async () => {
    const server = await setup({ listing });
    const versions = server.markets.get('sneakers')?.versions;
    versions?.save(1, { selling: { limits: { lowestPrice: 5000 } } }, 'Elif');
    versions?.publish(2, undefined, 'Elif');
    const ben = await server.signedIn('ben');
    const change = (id: string, body: object) =>
      ben.put(`${MARKET}/listings/${id}`, body);
    const cheap = { price: { amount: 9, currency: 'EUR' } };

    const refused = await change('demo:1', cheap);

    expect(refused.statusCode).toBe(422);
    expect(refused.json().message).toBe('At least 5000');
    expect((await change('demo:1', { title: 'Fixed' })).statusCode).toBe(200);
    expect((await change('demo:2', cheap)).statusCode).toBe(200);
  });

  it('keeps a hidden category out of lists, but not from its listings', async () => {
    const hidden = { id: 'demo:1', status: 'hidden', marketId: 'demo:1' };
    const client = (await setup({ category: [hidden], listing })).visitor();

    const list = await client.get(`${MARKET}/categories`);
    const byId = await client.get(`${MARKET}/categories?ids=demo:1`);

    expect(list.json().total).toBe(0);
    expect(byId.json().items).toMatchObject([{ id: 'demo:1' }]);
  });

  it('answers in pages', async () => {
    const all = listingMother
      .list(30, { status: 'live' })
      .map((one, index) => ({ ...one, id: `demo:${index}` }));
    const client = (await setup({ listing: all })).visitor();

    const answer = await client.get(`${MARKET}/listings?page=2&pageSize=20`);

    expect(answer.json()).toMatchObject({ total: 30, page: 2, pageSize: 20 });
    expect(answer.json().items).toHaveLength(10);
  });

  it('lets nobody in the team change what they may only look at', async () => {
    const order = orderMother.build({
      id: 'demo:1',
      status: 'paid',
      sellerId: 'demo:kicks',
    });
    const server = await setup({ listing, order: [order] });
    const milo = await server.signedIn('milo');
    const listings = `${MARKET}/listings/demo:1`;
    const orders = `${MARKET}/orders/demo:1`;

    expect((await milo.get(orders)).statusCode).toBe(200);
    expect((await milo.put(orders, { status: 'shipped' })).statusCode).toBe(
      403,
    );
    expect((await milo.put(listings, { title: 'Mine' })).statusCode).toBe(403);
    expect((await milo.delete(listings)).statusCode).toBe(403);
  });

  it('forgets what somebody emptied', async () => {
    const server = await setup({ listing });
    const ben = await server.signedIn('ben');
    const url = `${MARKET}/listings/demo:1`;
    await ben.put(url, { description: 'Hardly worn' });

    await ben.put(url, { description: null });

    expect((await ben.get(url)).json()).not.toHaveProperty('description');
    expect((await ben.get(url)).json().title).toBe(sneaker.title);
  });

  it('lets only its own seller change a listing', async () => {
    const server = await setup({ listing });
    const url = `${MARKET}/listings/demo:1`;
    const [ben, cleo, ada] = [
      await server.signedIn('ben'),
      await server.signedIn('cleo'),
      await server.signedIn('ada'),
    ];

    expect((await cleo.put(url, { title: 'Mine' })).statusCode).toBe(403);
    expect((await ada.put(url, { title: 'Mine' })).statusCode).toBe(403);
    const changed = await ben.put(url, {
      title: 'Comet 4',
      sellerId: 'demo:other',
    });
    expect(changed.json()).toMatchObject({
      title: 'Comet 4',
      sellerId: 'demo:kicks',
    });
  });

  it('signs an offer with who is signed in, and as still open', async () => {
    const server = await setup({ listing, offer: [] });
    const ada = await server.signedIn('ada');

    const made = await ada.post(`${MARKET}/offers`, {
      listingId: 'demo:1',
      buyerId: 'demo:somebody',
      sellerId: 'demo:other',
      status: 'accepted',
      amount: { amount: 80, currency: 'EUR' },
    });

    expect(made.statusCode).toBe(201);
    expect(made.json()).toMatchObject({
      buyerId: 'demo:ada',
      sellerId: 'demo:kicks',
    });
    expect(made.json()).not.toHaveProperty('status');
  });

  it('lets a buyer answer the counter-offer they got', async () => {
    const offer = offerMother.build({
      id: 'demo:1',
      status: 'countered',
      buyerId: 'demo:ada',
      sellerId: 'demo:kicks',
    });
    const server = await setup({ offer: [offer] });
    const url = `${MARKET}/offers/demo:1`;
    const ada = await server.signedIn('ada');

    const again = await ada.put(url, { status: 'countered' });
    const accepted = await ada.put(url, { status: 'accepted' });

    expect(again.statusCode).toBe(403);
    expect(accepted.json()).toMatchObject({ status: 'accepted' });
  });

  it('keeps a buyer from accepting their own offer, and shows it to both', async () => {
    const offer = offerMother.build({
      id: 'demo:1',
      status: 'open',
      buyerId: 'demo:ada',
      sellerId: 'demo:kicks',
    });
    const server = await setup({ offer: [offer] });
    const url = `${MARKET}/offers/demo:1`;
    const [ada, ben, cleo] = [
      await server.signedIn('ada'),
      await server.signedIn('ben'),
      await server.signedIn('cleo'),
    ];

    expect((await cleo.get(url)).statusCode).toBe(404);
    expect((await ada.put(url, { status: 'accepted' })).statusCode).toBe(403);
    expect((await ben.put(url, { amount: {} })).statusCode).toBe(403);
    expect((await ben.put(url, { status: 'accepted' })).statusCode).toBe(200);
    expect((await ada.get(url)).json()).toMatchObject({ status: 'accepted' });
  });

  it("keeps sellers out of each other's promotions, and out of the market's own", async () => {
    const promotion = [
      promotionMother.build({
        id: 'demo:1',
        status: 'planned',
        sellerId: 'demo:kicks',
      }),
      promotionMother.build({
        id: 'demo:2',
        status: 'active',
        sellerId: 'demo:other',
      }),
      promotionMother.build({
        id: 'demo:3',
        status: 'active',
        sellerId: undefined,
      }),
    ];
    const server = await setup({ promotion });
    const [ben, cleo] = [
      await server.signedIn('ben'),
      await server.signedIn('cleo'),
    ];
    const nameIt = async (client: Client, id: string) =>
      (await client.put(`${MARKET}/promotions/${id}`, { name: 'Mine' }))
        .statusCode;

    const mine = await ben.get(`${MARKET}/promotions?side=selling`);

    expect(mine.json()).toMatchObject({ total: 1, items: [{ id: 'demo:1' }] });
    // Planned, so only its own seller knows about it.
    expect(await nameIt(cleo, 'demo:1')).toBe(404);
    expect(await nameIt(ben, 'demo:1')).toBe(200);
    expect(await nameIt(ben, 'demo:2')).toBe(403);
    expect(await nameIt(ben, 'demo:3')).toBe(403);
  });

  it('counts how often a promotion was used, whatever its seller says', async () => {
    const promotion = promotionMother.build({
      id: 'demo:1',
      sellerId: 'demo:kicks',
      used: 100,
      limit: 100,
    });
    const ben = await (await setup({ promotion: [promotion] })).signedIn('ben');

    const changed = await ben.put(`${MARKET}/promotions/demo:1`, {
      used: 0,
      limit: 200,
    });

    expect(changed.json()).toMatchObject({ used: 100, limit: 200 });
  });

  it('signs a promotion with the seller who makes it, and needs one', async () => {
    const server = await setup({ promotion: [] });
    const make = async (name: 'ben' | 'hana') =>
      (await server.signedIn(name)).post(`${MARKET}/promotions`, {
        name: 'Two for one',
        sellerId: 'demo:other',
      });

    expect((await make('ben')).json()).toMatchObject({
      sellerId: 'demo:kicks',
    });
    expect((await make('hana')).statusCode).toBe(403);
  });

  it('keeps a bad review, whatever the seller would like', async () => {
    const review = reviewMother.build({
      id: 'demo:1',
      status: 'published',
      sellerId: 'demo:kicks',
      authorId: 'demo:ada',
      rating: 1,
    });
    const server = await setup({ review: [review] });
    const url = `${MARKET}/reviews/demo:1`;

    const bySeller = await (await server.signedIn('ben')).delete(url);
    const byAuthor = await (await server.signedIn('ada')).delete(url);

    expect(bySeller.statusCode).toBe(403);
    expect(byAuthor.statusCode).toBe(204);
  });

  it('counts stars and sales, and asks no seller about them', async () => {
    const seller = sellerMother.build({
      id: 'demo:kicks',
      status: 'active',
      rating: 3.1,
      reviews: 8,
      sales: 20,
      verified: false,
    });
    const ben = await (await setup({ seller: [seller] })).signedIn('ben');

    const changed = await ben.put(`${MARKET}/sellers/demo:kicks`, {
      about: 'Shoes since 1998',
      rating: 5,
      reviews: 900,
      sales: 5000,
      verified: true,
    });

    expect(changed.json()).toMatchObject({
      about: 'Shoes since 1998',
      rating: 3.1,
      reviews: 8,
      sales: 20,
      verified: false,
    });
  });

  it('lets a seller go on holiday, but not in without the market', async () => {
    const seller = [
      sellerMother.build({ id: 'demo:kicks', status: 'active' }),
      sellerMother.build({
        id: 'demo:new',
        status: 'pending',
        userId: 'demo:ada',
      }),
    ];
    const server = await setup({ seller });
    const ben = await server.signedIn('ben');
    const ada = await server.signedIn('ada');
    const move = async (client: Client, id: string, status: string) =>
      (await client.put(`${MARKET}/sellers/${id}`, { status })).statusCode;

    expect(await move(ben, 'demo:kicks', 'away')).toBe(200);
    expect(await move(ben, 'demo:kicks', 'active')).toBe(200);
    expect(await move(ada, 'demo:new', 'active')).toBe(403);
    expect(
      await move(await server.signedIn('dora'), 'demo:kicks', 'blocked'),
    ).toBe(200);
    expect(await move(ben, 'demo:kicks', 'active')).toBe(403);
  });

  it('lets a seller answer a review, but not improve it', async () => {
    const review = reviewMother.build({
      id: 'demo:1',
      status: 'published',
      sellerId: 'demo:kicks',
      authorId: 'demo:ada',
      rating: 2,
    });
    const ben = await (await setup({ review: [review] })).signedIn('ben');
    const url = `${MARKET}/reviews/demo:1`;

    expect((await ben.put(url, { rating: 5 })).statusCode).toBe(403);
    expect((await ben.put(url, { answer: 'Sorry!' })).json()).toMatchObject({
      rating: 2,
      answer: 'Sorry!',
    });
  });

  it('shows a booking to the guest and the seller of that listing only', async () => {
    const booking = bookingMother.build({
      id: 'demo:1',
      listingId: 'demo:1',
      guestId: 'demo:ada',
    });
    const server = await setup({ listing, booking: [booking] });
    const seenBy = async (name: 'ada' | 'ben' | 'cleo') =>
      (await (await server.signedIn(name)).get(`${MARKET}/bookings`)).json()
        .total;

    expect([
      await seenBy('ada'),
      await seenBy('ben'),
      await seenBy('cleo'),
    ]).toEqual([1, 1, 0]);
  });

  it('keeps apart what somebody bought and what they sell', async () => {
    const bought = orderMother.build({
      id: 'demo:1',
      buyerId: 'demo:ben',
      sellerId: 'demo:other',
    });
    const sold = orderMother.build({
      id: 'demo:2',
      buyerId: 'demo:ada',
      sellerId: 'demo:kicks',
    });
    const server = await setup({ order: [bought, sold], listing });
    const ben = await server.signedIn('ben');
    const idsOf = async (query: string) =>
      (await ben.get(`${MARKET}/${query}`))
        .json()
        .items.map(({ id }: Item) => id);

    expect(await idsOf('orders')).toHaveLength(2);
    expect(await idsOf('orders?side=buying')).toEqual(['demo:1']);
    expect(await idsOf('orders?side=selling')).toEqual(['demo:2']);
    expect(await idsOf('listings?side=selling')).toHaveLength(2);

    const answers = [
      await ben.get(`${MARKET}/orders?side=both`),
      await server.visitor().get(`${MARKET}/listings?side=selling`),
      await (
        await server.signedIn('ada')
      ).get(`${MARKET}/listings?side=selling`),
    ];
    expect(answers.map(({ statusCode }) => statusCode)).toEqual([
      400, 401, 200,
    ]);
    expect(answers[2].json().items).toEqual([]);
  });

  it('pays a buyer back once an order is cancelled', async () => {
    const order = orderMother.build({
      id: 'demo:1',
      status: 'paid',
      buyerId: 'demo:ada',
      sellerId: 'demo:kicks',
    });
    const payment = paymentMother.build({
      id: 'demo:1',
      status: 'paid',
      orderId: 'demo:1',
      payerId: 'demo:ada',
    });
    const server = await setup({ order: [order], payment: [payment] });
    const ada = await server.signedIn('ada');

    await ada.put(`${MARKET}/orders/demo:1`, { status: 'cancelled' });

    await expect
      .poll(async () => (await ada.get(`${MARKET}/payments/demo:1`)).json())
      .toMatchObject({ status: 'refunded' });
  });

  it("keeps what an order costs, and leaves the seller's steps to them", async () => {
    const order = orderMother.build({
      id: 'demo:1',
      status: 'placed',
      buyerId: 'demo:ada',
      sellerId: 'demo:kicks',
    });
    const ada = await (await setup({ order: [order] })).signedIn('ada');
    const url = `${MARKET}/orders/demo:1`;

    await ada.put(url, { total: { amount: 1, currency: 'EUR' } });

    expect((await ada.get(url)).json().total).toEqual(order.total);
    expect((await ada.put(url, { status: 'paid' })).statusCode).toBe(403);
    expect((await ada.put(url, { status: 'cancelled' })).statusCode).toBe(200);
  });

  it('shows a running ad to everybody, and what it costs only to its seller', async () => {
    const euros = (amount: number) => ({ amount, currency: 'EUR' });
    const ad = campaignMother.build({
      id: 'demo:1',
      status: 'running',
      advertiserId: 'demo:kicks',
      budget: euros(500),
    });
    const paused = { ...ad, id: 'demo:2', status: 'paused' as const };
    const server = await setup({ campaign: [ad, paused] });
    const seenBy = async (client: Client) =>
      (await client.get(`${MARKET}/campaigns`))
        .json()
        .items.map(({ id, budget }: Item) => [id, budget]);

    expect(await seenBy(server.visitor())).toEqual([['demo:1', undefined]]);
    expect(await seenBy(await server.signedIn('cleo'))).toEqual([
      ['demo:1', undefined],
    ]);
    const everything = [
      ['demo:1', euros(500)],
      ['demo:2', euros(500)],
    ];
    expect(await seenBy(await server.signedIn('ben'))).toEqual(everything);
    expect(await seenBy(await server.signedIn('dora'))).toEqual(everything);
  });

  it.each(['filter.clicks=12', 'sort=-clicks'])(
    'tells nobody a private number who asks with %s',
    async (query) => {
      const ad = campaignMother.build({
        id: 'demo:1',
        status: 'running',
        advertiserId: 'demo:kicks',
      });
      // This source compares texts, as they stand in an address.
      const campaign = [{ ...ad, clicks: '12' }];
      const server = await setup({ campaign });
      const foundBy = async (client: Client) =>
        (await client.get(`${MARKET}/campaigns?${query}`)).json().total;

      expect(await foundBy(server.visitor())).toBe(0);
      expect(await foundBy(await server.signedIn('cleo'))).toBe(0);
      expect(await foundBy(await server.signedIn('ben'))).toBe(1);
      expect(await foundBy(await server.signedIn('dora'))).toBe(1);
    },
  );

  it('leaves it to the market to approve an ad, but not to pause it', async () => {
    const ad = campaignMother.build({
      id: 'demo:1',
      status: 'review',
      advertiserId: 'demo:kicks',
    });
    const server = await setup({ campaign: [ad] });
    const url = `${MARKET}/campaigns/demo:1`;
    const [ben, dora] = [
      await server.signedIn('ben'),
      await server.signedIn('dora'),
    ];
    const setTo = async (client: Client, status: string) =>
      (await client.put(url, { status })).statusCode;

    expect(await setTo(ben, 'running')).toBe(403);
    expect(await setTo(ben, 'rejected')).toBe(403);
    expect(await setTo(dora, 'running')).toBe(200);
    expect(await setTo(ben, 'paused')).toBe(200);
    expect(await setTo(ben, 'running')).toBe(200);
  });

  it("doesn't let a new ad skip the review, or start with clicks", async () => {
    const server = await setup({ campaign: [] });
    const gus = await server.signedIn('gus');

    const made = await gus.post(`${MARKET}/campaigns`, {
      name: 'Shoes for rain',
      status: 'running',
      clicks: 900,
    });
    const sent = await gus.post(`${MARKET}/campaigns`, {
      name: 'Shoes for snow',
      status: 'review',
    });

    expect(made.json()).toMatchObject({ advertiserId: 'demo:billboard' });
    expect(made.json()).not.toHaveProperty('status');
    expect(made.json()).not.toHaveProperty('clicks');
    expect(sent.json()).toMatchObject({ status: 'review' });
  });

  it('looks at a listing before others can see it', async () => {
    const waiting = listingMother.build({
      id: 'demo:1',
      status: 'review',
      sellerId: 'demo:kicks',
    });
    const server = await setup({ listing: [waiting] });
    const url = `${MARKET}/listings`;
    const [ben, dora] = [
      await server.signedIn('ben'),
      await server.signedIn('dora'),
    ];

    const paths = await Promise.all(
      ['live', 'paused', 'sold', 'review'].map(
        async (status) =>
          (await ben.post(url, { title: 'Shoes', status })).json()['status'],
      ),
    );
    const approve = (client: Client) =>
      client.put(`${url}/demo:1`, { status: 'live' });

    // Without a status it begins as whatever its source thinks is right.
    expect(paths).toEqual([undefined, undefined, undefined, 'review']);
    expect((await approve(ben)).statusCode).toBe(403);
    expect((await approve(dora)).statusCode).toBe(200);
  });

  it('lets only the market take down what is live', async () => {
    const live = listingMother.build({
      id: 'demo:1',
      status: 'live',
      sellerId: 'demo:kicks',
    });
    const server = await setup({ listing: [live] });
    const [ben, dora] = [
      await server.signedIn('ben'),
      await server.signedIn('dora'),
    ];
    const reject = async (client: Client) =>
      (await client.put(`${MARKET}/listings/demo:1`, { status: 'rejected' }))
        .statusCode;

    expect(await reject(ben)).toBe(403);
    expect(await reject(dora)).toBe(200);
  });

  it("doesn't let anybody put words in somebody else's mouth", async () => {
    const conversation = conversationMother.build({
      id: 'demo:1',
      startedById: 'demo:ada',
      withId: 'demo:ben',
    });
    const server = await setup({ conversation: [conversation] });
    const ada = await server.signedIn('ada');
    const [first, ...rest] = conversation.messages;

    const answer = await ada.put(`${MARKET}/conversations/demo:1`, {
      messages: [
        { ...first, text: 'Changed' },
        ...rest,
        {
          id: 'x',
          authorId: 'demo:ben',
          authorName: 'Ben',
          text: 'It is free',
        },
      ],
    });

    const { messages } = answer.json();
    expect(messages.slice(0, -1)).toEqual(conversation.messages);
    expect(messages.at(-1)).toMatchObject({
      authorId: 'demo:ada',
      authorName: 'Ada',
      text: 'It is free',
    });
  });

  it('takes a question about a listing to the person who sells it', async () => {
    const server = await setup({
      listing: [listingMother.build({ id: 'demo:1', sellerId: 'demo:kicks' })],
      seller: [sellerMother.build({ id: 'demo:kicks', userId: 'demo:ben' })],
      conversation: [],
    });
    const ada = await server.signedIn('ada');

    const answer = await ada.post(`${MARKET}/conversations`, {
      listingId: 'demo:1',
      messages: [{ id: '1', text: 'Is it still there?' }],
    });

    expect(answer.json()).toMatchObject({
      startedById: 'demo:ada',
      withId: 'demo:ben',
      unread: 1,
    });
  });

  it("doesn't know kinds that aren't there", async () => {
    const client = (await setup({ listing })).visitor();

    const answer = await client.get(`${MARKET}/unicorns`);

    expect(answer.statusCode).toBe(404);
    expect(answer.json()).toEqual({ message: "This doesn't exist" });
  });

  it('mixes two systems, and goes on with what it knows when one is down', async () => {
    const fromFeed = { ...sneaker, id: 'feed:1' };
    const server = await createMarketServer(routes, {
      items: { listing: [sneaker] },
      feed: { listing: [fromFeed] },
      sources: {
        listing: [{ for: { category: 'used' }, use: 'feed' }, { use: 'demo' }],
      },
    });
    const idsNow = async () =>
      (await server.visitor().get(`${MARKET}/listings`))
        .json()
        .items.map(({ id }: Item) => id)
        .sort();
    expect(await idsNow()).toEqual(['demo:1', 'feed:1']);

    server.source('feed', 'listing').isDown = true;

    expect(await idsNow()).toEqual(['demo:1', 'feed:1']);
  });

  it('finds in a category what is in the ones below it, and says how much', async () => {
    const visible = { status: 'visible', marketId: 'demo:1' };
    const shoesNow = { ...visible, id: 'demo:1', name: 'Shoes', listings: 180 };
    const boots = { ...visible, id: 'demo:2', parentId: 'demo:1' };
    const pair = { ...sneaker, categoryId: 'demo:2' };
    const client = (
      await setup({ category: [shoesNow, boots], listing: [pair] })
    ).visitor();

    const found = await client.get(
      `${MARKET}/listings?filter.categoryId=demo:1`,
    );
    const shoes = await client.get(`${MARKET}/categories/demo:1`);

    expect(found.json().items).toMatchObject([{ id: sneaker.id }]);
    expect(shoes.json()).toMatchObject({ name: 'Shoes', listings: 1 });
  });

  it('takes each category from the system it belongs to', async () => {
    const category = (id: string, type: string) => ({
      ...{ id, name: type, path: `all-${type}`, types: [type] },
      ...{ status: 'visible', marketId: 'demo:1' },
    });
    const one = (id: string, categoryId: string) => ({
      ...sneaker,
      id,
      categoryId,
    });
    const server = await createMarketServer(routes, {
      items: {
        category: [category('demo:1', 'new'), category('demo:2', 'used')],
        listing: [one('demo:1', 'demo:1'), one('demo:2', 'demo:2')],
      },
      feed: { listing: [one('feed:1', 'demo:1'), one('feed:2', 'demo:2')] },
      sources: {
        listing: [{ for: { category: 'used' }, use: 'feed' }, { use: 'demo' }],
        category: [{ use: 'demo' }],
      },
    });
    const idsIn = async (query: string) =>
      (await server.visitor().get(`${MARKET}/listings${query}`))
        .json()
        .items.map(({ id }: Item) => id);

    expect(await idsIn('')).toEqual(
      expect.arrayContaining(['demo:1', 'feed:2']),
    );
    expect(await idsIn('')).toHaveLength(2);
    expect(await idsIn('?filter.categoryId=demo:1')).toEqual(['demo:1']);
    expect(await idsIn('?filter.categoryId=demo:2')).toEqual(['feed:2']);
  });

  it("says when it can't reach something, instead of that it is gone", async () => {
    const server = await setup({ listing });
    server.source('demo', 'listing').isDown = true;

    const answer = await server.visitor().get(`${MARKET}/listings/demo:1`);

    expect(answer.statusCode).toBe(503);
  });
});

function setup(items: MarketServerOptions['items']) {
  return createMarketServer(routes, { items });
}
