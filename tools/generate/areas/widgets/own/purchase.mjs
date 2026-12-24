/** Where people buy, bid and see what it comes to: widgets with looks of their own. */
import { component, plain } from '../../code.mjs';
import { text } from '../../options.mjs';
import { about, injectStore, seedOf } from '../../families/about.mjs';
import { BOX, MUTED, PLAIN_LIST, WITH_HEADING } from '../../families/dress.mjs';
import {
  TIME_BOXES,
  timeBoxes,
  timeLeftMembers,
  timeLeftParts,
} from '../../families/time-left.mjs';

const HEADING = '<h2>{{ options.title | text }}</h2>';
const EUROS = (amount) => `{ amount: ${amount}, currency: 'EUR' }`;
const HOW_MANY = (value, max, changed) =>
  `<ds-number-input [value]="${value}" (valueChange)="${changed}" [min]="1" [max]="${max}" [label]="'How many' | text" [decreaseLabel]="'One less' | text" [increaseLabel]="'One more' | text" />`;

/** What it costs, and the button that people are on the page for. */
export function buyBox(at) {
  const base = about(at, 'listing', {
    with: `title: 'Road bike', status: 'live', saleMode: 'fixed-price', quantity: 3, price: ${EUROS(900)}`,
  });
  const [listing] = base.resources;
  const price = `<entity-price-label [price]="price()" />`;
  const button = (looks) =>
    `<button type="button" dsButton ${looks} (click)="pressed.emit()"><ds-icon [name]="way() === 'buy' ? 'bag' : 'message'" /> {{ (way() === 'buy' ? options().button : 'Write to the seller') | text }}</button>`;
  const PRICE = `  protected readonly price = computed(() => listingPrice(this.listing()));`;
  return {
    ...base,
    doc: 'What it costs, and the way to get it: into the bag, or in touch with the seller.',
    injects: `${base.injects}
  private readonly actions = inject(Actions);
  private readonly chosen = readFromPage(CHOSEN_VARIANT);
  protected readonly howMany = shareWithPage(CHOSEN_QUANTITY);`,
    resources: [
      {
        ...listing,
        call: 'this.store.listing(() => this.listingId)',
        isEmpty: '!way()',
        empty: 'This one is sold in another way',
      },
    ],
    options: [
      text('button', 'Text of the button', 'Put it in the bag'),
      text(
        'note',
        'What it says below',
        'You pay in the next step. We keep the money until it is with you.',
      ),
    ],
    before: `/** Auctions have a box of their own. */
const WAYS: Readonly<Partial<Record<ListingSaleMode, BuyBoxWay>>> = {
  'fixed-price': 'buy',
  offers: 'buy',
  rental: 'ask',
  booking: 'ask',
  contact: 'ask',
};
const ACTIONS = { buy: 'bag.add', ask: 'message.start' } as const;`,
    parts: [
      plain(
        'BuyBoxWay',
        `/** Whether something goes into the bag, or people talk first. */
export type BuyBoxWay = 'buy' | 'ask';`,
        { isPrivate: true },
      ),
    ],
    inputs: [
      {
        name: 'listing',
        type: 'Listing',
        value: 'priced() ?? listing.value()',
      },
      { name: 'way', type: 'BuyBoxWay | undefined', value: 'way()' },
      { name: 'isAvailable', type: 'boolean', value: 'isAvailable()' },
      { name: 'quantity', type: 'number', value: 'quantity()' },
    ],
    outputs: [
      { name: 'changed', type: 'number', call: 'howMany.set($event)' },
      { name: 'pressed', call: 'press()' },
    ],
    members: `  protected readonly variant = computed(() =>
    chosenVariant(this.listing.hasValue() ? this.listing.value() : undefined, this.chosen()),
  );
  /** With the price of the version somebody chose, and how many of it are left. */
  protected readonly version = computed(() => {
    const listing = this.listing.hasValue() ? this.listing.value() : undefined;
    return listing && asVariant(listing, this.variant());
  });
  /** Never more than there are: there may be fewer of another version. */
  protected readonly quantity = computed(() =>
    Math.max(1, Math.min(this.howMany() ?? 1, this.version()?.quantity ?? 1)),
  );
  /** With what each one costs for whoever takes that many. */
  protected readonly priced = computed(() => {
    const listing = this.listing.hasValue() ? this.listing.value() : undefined;
    return (
      listing &&
      asVariant(atQuantity(listing, this.quantity()), this.variant())
    );
  });
  protected readonly isAvailable = computed(() => {
    const listing = this.version();
    return listing !== undefined && isListingAvailable(listing) && this.variant()?.isAvailable !== false;
  });
  /** Undefined where this market has nobody to do it. */
  protected readonly way = computed((): BuyBoxWay | undefined => {
    const listing = this.listing.hasValue() ? this.listing.value() : undefined;
    const way = listing && WAYS[listing.saleMode];
    return way && this.actions.isAvailable(ACTIONS[way]) ? way : undefined;
  });

  protected press(): void {
    const listing = this.listing.value();
    const way = this.way();
    if (!listing || !way) return;
    const { id: listingId, sellerId } = listing;
    const variant = this.variant()?.id;
    const more: Record<string, string> =
      way === 'buy' ? { quantity: String(this.quantity()), ...(variant && { variant }) } : { sellerId };
    void this.actions.run({ name: ACTIONS[way], params: { listingId, ...more } });
  }`,
    designs: {
      stacked: {
        doc: 'A box with the price, how many, and a wide button.',
        template: `<div class="price">${price}</div>
@if (isAvailable()) {
  @if (way() === 'buy' && listing().quantity > 1) {
    <div class="many">
      ${HOW_MANY('quantity()', 'listing().quantity', 'changed.emit($event ?? 1)')}
      <span>{{ '{count} left' | text: { count: listing().quantity } }}</span>
    </div>
  }
  ${button('size="large" wide')}
  @if (way() === 'buy') {
    <p>{{ options().note | text }}</p>
  }
} @else {
  <p role="status">{{ 'Somebody was quicker, this one is gone' | text }}</p>
}`,
        styles: `:host { display: grid; gap: calc(var(--space) * 4); ${BOX} }
.price { font-size: 1.5rem; }
.many { display: flex; flex-wrap: wrap; align-items: center; gap: calc(var(--space) * 3); ${MUTED} }
p { margin: 0; ${MUTED} font-size: 0.875rem; text-wrap: pretty; }`,
        members: PRICE,
      },
      'sticky bar': {
        doc: 'One line with the name, the price and the button, for a bar that stays in sight.',
        template: `<div class="words">
  <strong>{{ listing() | listingTitle }}</strong>
  ${price}
</div>
@if (isAvailable()) {
  ${button('')}
} @else {
  <span role="status">{{ 'Somebody was quicker, this one is gone' | text }}</span>
}`,
        styles: `:host { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: calc(var(--space) * 2) calc(var(--space) * 5); }
.words { flex: 1 1 10rem; min-inline-size: 0; }
strong { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }`,
        members: PRICE,
      },
    },
    mount: { ...base.mount, providers: ['provideActionsFake()'] },
    skeleton: 'form',
    proof: { by: 'Role', text: `'button', { name: 'Put it in the bag' }` },
    tests: [
      `  it('puts as many in the bag as somebody wants', async () => {
    mountBuyBox({ design: 'stacked' });

    await userEvent.click(await screen.findByRole('button', { name: 'One more' }));
    await userEvent.click(screen.getByRole('button', { name: 'Put it in the bag' }));

    expect(TestBed.inject(ActionsFake).ran()).toEqual([
      { name: 'bag.add', params: { listingId: 'demo:1', quantity: '2' } },
    ]);
  });`,
      `  it('sells the version somebody chose elsewhere on the page', async () => {
    const attributes = { variants: ['Size=M | 3 | | 900', 'Size=L | 2 | | 950'] };
    mountBuyBox({ design: 'stacked', seed: { listings: [{ ...listing, attributes }] } });
    await screen.findByText('€900');

    TestBed.inject(PageState).set(CHOSEN_VARIANT, { Size: 'L' });
    expect(await screen.findByText('€950')).toBeInstanceOf(HTMLElement);
    await userEvent.click(screen.getByRole('button', { name: 'Put it in the bag' }));

    expect(TestBed.inject(ActionsFake).ran()).toEqual([
      { name: 'bag.add', params: { listingId: 'demo:1', quantity: '1', variant: 'l' } },
    ]);
  });`,
      `  it('gets people in touch where there is no price to pay right away', async () => {
    mountBuyBox({ seed: { listings: [{ ...listing, saleMode: 'contact', sellerId: 'demo:7' }] } });

    await userEvent.click(await screen.findByRole('button', { name: 'Write to the seller' }));

    expect(TestBed.inject(ActionsFake).ran()).toEqual([
      { name: 'message.start', params: { listingId: 'demo:1', sellerId: 'demo:7' } },
    ]);
  });`,
      `  it('says when somebody else was quicker', async () => {
    mountBuyBox({ seed: { listings: [{ ...listing, status: 'sold' }] } });

    expect(await screen.findByText('Somebody was quicker, this one is gone')).toBeInstanceOf(HTMLElement);
    expect(screen.queryByRole('button', { name: 'Put it in the bag' })).toBeNull();
  });`,
      `  it('leaves auctions to the box for bids', async () => {
    mountBuyBox({ seed: { listings: [{ ...listing, saleMode: 'auction' }] } });

    const words = await screen.findByText('This one is sold in another way');
    await expect.poll(() => words.closest('[hidden]')).toBeInstanceOf(HTMLElement);
  });`,
    ],
  };
}

/** What is in the bag, wherever somebody is. */
export function bagSummary(at) {
  const lines = `<${at.prefix}-bag-summary-lines [items]="items()" (changed)="changed.emit($event)" />`;
  const total = `<p class="total"><span>{{ 'Together' | text }}</span> <strong>{{ total() | money }}</strong></p>`;
  const pay = `<a dsButton size="large" wide coreMarketLink="purchase/checkout">{{ options().button | text }}</a>`;
  const bag = `<a dsLink coreMarketLink="purchase/bag">{{ 'See the whole bag' | text }}</a>`;
  const TOTAL = `.total { display: flex; justify-content: space-between; margin: 0; font-size: 1.125rem; }`;
  const change = '{ readonly id: string; readonly quantity: number }';
  return {
    // The template reads it.
    injects: injectStore(at).replace('private', 'protected'),
    resources: [
      {
        name: 'listings',
        call: 'this.store.listings()',
        failed: 'We couldn’t load your bag',
        isEmpty: '!items().length',
        empty: 'Your bag is empty',
      },
    ],
    doc: 'What is in the bag, what it comes to, and the way to pay.',
    options: [
      text('title', 'Heading', 'Your bag'),
      text('button', 'Text of the button', 'Go to checkout'),
    ],
    above: HEADING,
    headless: ['drawer'],
    styles: WITH_HEADING,
    inputs: [
      { name: 'items', type: 'readonly BagItem[]', value: 'items()' },
      { name: 'total', type: 'Money | undefined', value: 'total()' },
    ],
    outputs: [
      {
        name: 'changed',
        type: change,
        call: 'store.changeQuantity($event.id, $event.quantity)',
      },
    ],
    members: `  protected readonly items = computed(() =>
    this.listings.hasValue() ? bagItems(this.store.lines(), this.listings.value() ?? []) : [],
  );
  protected readonly total = computed(() => bagTotal(this.items()));`,
    parts: [
      component({
        name: 'BagSummaryLines',
        isPrivate: true,
        doc: 'Everything in the bag, with how many of each.',
        template: `<ul>
  @for (item of items(); track item.id) {
    <li>
      <ds-image ratio="1" [src]="item.listing.pictures[0]?.src" alt="" />
      <div>
        <a dsLink look="quiet" [coreMarketLink]="'listing/details/' + item.listingId">{{ item.listing | listingTitle }}</a>
        @if (item.version) {
          <span>{{ item.version }}</span>
        }
        <span>{{ item.listing.price | money }}</span>
        <div class="many">
          ${HOW_MANY('item.quantity', 'item.listing.quantity || 1', 'changed.emit({ id: item.id, quantity: $event ?? 1 })')}
          <button type="button" dsButton variant="ghost" iconOnly [attr.aria-label]="'Take {title} out' | text: { title: item.listing.title }" (click)="changed.emit({ id: item.id, quantity: 0 })"><ds-icon name="trash" /></button>
        </div>
      </div>
    </li>
  }
</ul>`,
        styles: `${PLAIN_LIST}
li { display: grid; grid-template-columns: 4rem 1fr; gap: calc(var(--space) * 3); padding-block: calc(var(--space) * 3); border-block-end: 1px solid var(--color-border); }
ds-image { overflow: hidden; border-radius: var(--radius); }
span { display: block; ${MUTED} }
.many { display: flex; flex-wrap: wrap; align-items: center; gap: calc(var(--space) * 2); margin-block-start: calc(var(--space) * 2); }`,
        members: `  readonly items = input.required<readonly BagItem[]>();
  readonly changed = output<${change}>();`,
      }),
    ],
    designs: {
      panel: {
        doc: 'Everything in a box, for the side of a page.',
        template: `${lines}
${total}
${pay}
${bag}`,
        styles: `:host { display: grid; gap: calc(var(--space) * 4); ${BOX} }
${TOTAL}`,
      },
      drawer: {
        doc: 'A button with the sum on it. The bag slides in from the side.',
        template: `<button type="button" dsButton variant="secondary" (click)="isOpen.set(true)">
  <ds-icon name="bag" /> {{ options().title | text }} <strong>{{ total() | money }}</strong>
</button>
<ds-drawer [(open)]="isOpen" [heading]="options().title | text" [closeLabel]="'Close' | text">
  ${lines}
  <div slot="actions" class="end">
    ${total}
    ${pay}
    ${bag}
  </div>
</ds-drawer>`,
        styles: `.end { display: grid; gap: calc(var(--space) * 3); inline-size: 100%; }
${TOTAL}`,
        members: '  protected readonly isOpen = signal(false);',
      },
    },
    usual: 'panel',
    mount: {
      seed: seedOf(at, '{ listings }'),
      repository: 'ListingRepositoryFake',
      fixtures: `const listings = [
  listingMother.build({ id: 'demo:1', title: 'Road bike', price: ${EUROS(900)}, quantity: 3 }),
  listingMother.build({ id: 'demo:2', title: 'Helmet', price: ${EUROS(80)}, quantity: 5 }),
];`,
      arrange: `const bag = TestBed.inject(BagStore);
    bag.add('demo:1');
    bag.add('demo:2', 2);`,
    },
    testing: [
      `${at.domain}/testing`,
      'entities/listing/testing',
      'entities/listing/data-access',
    ],
    skeleton: 'list',
    proof: undefined,
    tests: [
      `  it('adds up what is in it', async () => {
    mountBagSummary({ design: 'panel' });

    expect(await screen.findByText('€1,060')).toBeInstanceOf(HTMLElement);
  });`,
      `  it('adds up again when somebody takes something out', async () => {
    mountBagSummary({ design: 'panel' });

    await userEvent.click(await screen.findByRole('button', { name: 'Take Road bike out' }));

    expect(await screen.findByText('€160')).toBeInstanceOf(HTMLElement);
    expect(TestBed.inject(BagStore).lines()).toEqual([{ listingId: 'demo:2', quantity: 2 }]);
  });`,
      `  it('slides in when somebody opens it', async () => {
    mountBagSummary({ design: 'drawer' });

    await userEvent.click(await screen.findByRole('button', { name: /Your bag/ }));

    expect(await screen.findByRole('dialog', { name: 'Your bag' })).toBeInstanceOf(HTMLElement);
  });`,
    ],
  };
}

/** The place to bid. */
export function bidBox(at) {
  const base = about(at, 'listing', {
    with: `title: 'Wall clock', status: 'live', saleMode: 'auction', price: ${EUROS(200)}, bids: 2, endsAt: new Date(Date.now() + 86_400_000).toISOString()`,
  });
  const now = `<p class="now"><span>{{ (count() ? 'Highest bid' : 'Starts at') | text }}</span> <strong>{{ current() | money }}</strong> <small>{{ '{count} bids' | text: { count: count() } }}</small></p>`;
  const field = (submit) =>
    `<${at.prefix}-bid-box-form [least]="least()" [busy]="busy()" submitLabel="${submit}" (placed)="placed.emit($event)" />`;
  const NOW = `:host { display: grid; gap: calc(var(--space) * 4); ${BOX} }
p { margin: 0; }
.now span, .now small { ${MUTED} }
.now strong { display: block; font: 700 1.75rem / 1.2 var(--font-heading); font-variant-numeric: tabular-nums; }`;
  const inputs = [
    { name: 'current', type: 'Money', value: 'current()' },
    { name: 'least', type: 'Money', value: 'least()' },
    { name: 'count', type: 'number', value: 'count()' },
    { name: 'start', type: 'Money', value: 'listing.value().price' },
    { name: 'bids', type: 'readonly Bid[]', value: 'latest()' },
    { name: 'busy', type: 'boolean', value: 'bidding.isBusy()' },
  ];
  return {
    ...base,
    doc: 'Where the bidding stands, and a field to go higher.',
    injects: `${base.injects}
  private readonly actions = inject(Actions);
  private readonly session = inject(Session);`,
    resources: [
      {
        ...base.resources[0],
        isEmpty: "listing.value().saleMode !== 'auction'",
        empty: 'This one isn’t sold at an auction',
      },
    ],
    options: [text('title', 'Heading', 'Your bid')],
    above: HEADING,
    styles: WITH_HEADING,
    inputs,
    outputs: [{ name: 'placed', type: 'number', call: 'place($event)' }],
    parts: [
      component({
        name: 'BidBoxForm',
        isPrivate: true,
        doc: 'One field for the amount, which can’t be too low.',
        template: `<form (submit)="$event.preventDefault(); placed.emit(amount())">
  <label [attr.for]="id">{{ 'Your bid' | text }}</label>
  <ds-number-input [inputId]="id" [value]="amount()" (valueChange)="typed.set($event)" [min]="least().amount" [step]="step()" [invalid]="isTooLow()" [describedBy]="id + '-hint'" [decreaseLabel]="'Lower' | text" [increaseLabel]="'Higher' | text" />
  <p [id]="id + '-hint'">{{ 'At least {amount}' | text: { amount: least() | money } }}</p>
  <button type="submit" dsButton size="large" wide [disabled]="isTooLow()" [loading]="busy()">{{ submitLabel() | text }}</button>
</form>`,
        styles: `form { display: grid; gap: calc(var(--space) * 2); }
label { font-weight: 600; }
p { margin: 0 0 calc(var(--space) * 2); ${MUTED} font-size: 0.875rem; }`,
        members: `  readonly least = input.required<Money>();
  readonly submitLabel = input.required<string>();
  readonly busy = input(false);
  readonly placed = output<number>();

  protected readonly id = inject(UniqueIds).next('${at.prefix}-bid');
  /** Somebody else’s bid makes the lowest possible one go up. */
  protected readonly typed = linkedSignal<number | null>(() => this.least().amount);
  protected readonly amount = computed(() => this.typed() ?? 0);
  protected readonly isTooLow = computed(() => this.amount() < this.least().amount);
  protected readonly step = computed(() => (this.least().amount < 100 ? 1 : 10));`,
      }),
    ],
    members: `  private readonly bids = this.store.list(() =>
    this.listingId ? { filters: { listingId: this.listingId }, sort: '-amount', pageSize: 5 } : undefined,
  );
  protected readonly latest = computed(() => (this.bids.hasValue() ? (this.bids.value()?.items ?? []) : []));
  protected readonly count = computed(() =>
    Math.max(this.listing.value()?.bids ?? 0, this.bids.hasValue() ? (this.bids.value()?.total ?? 0) : 0),
  );
  /** The listing says what it stands at, unless somebody bid since then. */
  protected readonly current = computed((): Money => {
    const price = this.listing.value()?.price ?? { amount: 0, currency: 'EUR' };
    const highest = highestBid(this.latest())?.amount;
    return highest && highest.amount > price.amount ? highest : price;
  });
  protected readonly least = computed(() => (this.count() ? lowestNextBid(this.current()) : this.current()));
  protected readonly isRunning = computed(() => {
    const listing = this.listing.value();
    return listing !== undefined && isAuctionRunning(listing);
  });
  protected readonly bidding = new Attempt();
  protected readonly mine = signal<Money | undefined>(undefined);

  protected async place(amount: number): Promise<void> {
    const user = this.session.user();
    if (!user) return this.actions.run({ name: 'sign-in.start', params: {} });
    const bid = { amount, currency: this.current().currency };
    const isIn = await this.bidding.run(() =>
      this.store.bid({ listingId: this.listingId ?? '', bidderId: user.id, amount: bid }),
    );
    if (isIn) this.mine.set(bid);
  }`,
    wrapDesigns: (inside) => `@if (isRunning()) {
  ${inside}
  @if (mine(); as bid) {
    <ds-alert tone="success">{{ 'Your bid of {amount} is in' | text: { amount: bid | money } }}</ds-alert>
  } @else if (bidding.problem(); as problem) {
    <ds-alert tone="danger">{{ problem | text }}</ds-alert>
  }
} @else {
  <ds-alert>{{ 'This auction is over. It ended at {amount}' | text: { amount: current() | money } }}</ds-alert>
}`,
    designs: {
      simple: {
        doc: 'What it stands at, and one field.',
        template: `${now}
${field('Place your bid')}`,
        styles: NOW,
      },
      live: {
        doc: 'The latest bids, and buttons to be quick, for when many bid at once.',
        template: `${now}
<ol aria-live="polite" [attr.aria-label]="'Latest bids' | text">
  @for (bid of bids(); track bid.id) {
    <li><span>{{ bid.bidderName }}</span> <b>{{ bid.amount | money }}</b></li>
  }
</ol>
<div class="quick">
  @for (amount of quick(); track amount.amount) {
    <button type="button" dsButton [variant]="$first ? 'primary' : 'secondary'" [disabled]="busy()" (click)="placed.emit(amount.amount)">{{ amount | money }}</button>
  }
</div>`,
        styles: `${NOW}
${PLAIN_LIST}
li { display: flex; justify-content: space-between; gap: calc(var(--space) * 3); padding-block: calc(var(--space) * 2); border-block-end: 1px solid var(--color-border); }
li:first-child { color: var(--color-success); }
.quick { display: grid; grid-template-columns: repeat(auto-fit, minmax(6.5rem, 1fr)); gap: calc(var(--space) * 2); }`,
        members: `  /** The lowest one that counts, and two steps more. */
  protected readonly quick = computed(() => {
    const first = this.least();
    const second = lowestNextBid(first);
    return [first, second, lowestNextBid(second)];
  });`,
      },
      sealed: {
        doc: 'Nobody sees what others bid, for tenders and rare things.',
        template: `<p><ds-icon name="lock" /> {{ 'All bids stay secret until the end. Say what it is worth to you, you can only bid once.' | text }}</p>
<${at.prefix}-bid-box-form [least]="start()" [busy]="busy()" submitLabel="Hand in your bid" (placed)="placed.emit($event)" />`,
        styles: NOW,
      },
    },
    mount: {
      ...base.mount,
      providers: ['provideActionsFake()'],
      parameters: [["user = 'demo:9'", 'readonly user?: string | null']],
      arrange: `TestBed.inject(Session).use(user ? { id: user, name: 'Ada Field', permissions: [] } : undefined);`,
    },
    testing: [
      ...base.testing,
      'entities/bid/testing',
      'entities/bid/data-access',
      'core/session/util',
    ],
    skeleton: 'form',
    proof: undefined,
    tests: [
      `  it('asks for a little more than the highest bid', async () => {
    mountBidBox({ design: 'simple', seed: { listings: [listing], bids: [] } });

    expect((await screen.findByLabelText('Your bid') as HTMLInputElement).value).toBe('210');
    expect(screen.getByText('At least €210')).toBeInstanceOf(HTMLElement);
  });`,
      `  it('hands in the bid of whoever is signed in', async () => {
    mountBidBox({ design: 'simple', seed: { listings: [listing], bids: [] } });

    await userEvent.click(await screen.findByRole('button', { name: 'Place your bid' }));

    expect(await screen.findByText('Your bid of €210 is in')).toBeInstanceOf(HTMLElement);
    expect(TestBed.inject(BidRepositoryFake).getBids()).toMatchObject([
      { listingId: 'demo:1', bidderId: 'demo:9', amount: { amount: 210 } },
    ]);
  });`,
      `  it('asks who it is first', async () => {
    mountBidBox({ design: 'simple', user: null });

    await userEvent.click(await screen.findByRole('button', { name: 'Place your bid' }));

    await expect.poll(() => TestBed.inject(ActionsFake).ran()).toEqual([{ name: 'sign-in.start', params: {} }]);
  });`,
      `  it('has the next bids ready where it has to be quick', async () => {
    mountBidBox({ design: 'live', seed: { listings: [listing], bids: [] } });

    await userEvent.click(await screen.findByRole('button', { name: '€230' }));

    expect(await screen.findByText('Your bid of €230 is in')).toBeInstanceOf(HTMLElement);
  });`,
      `  it('says nothing about others while bids are secret', async () => {
    mountBidBox({ design: 'sealed' });

    expect(await screen.findByRole('button', { name: 'Hand in your bid' })).toBeInstanceOf(HTMLElement);
    expect(screen.queryByText('Highest bid')).toBeNull();
  });`,
      `  it('says what it went for once it is over', async () => {
    mountBidBox({
      seed: { listings: [{ ...listing, endsAt: '2020-01-01T00:00:00Z' }], bids: [] },
    });

    expect(await screen.findByText('This auction is over. It ended at €200')).toBeInstanceOf(HTMLElement);
  });`,
    ],
  };
}

/** How long people can still bid. */
export function auctionCountdown(at) {
  const base = about(at, 'listing', {
    with: `title: 'Wall clock', status: 'live', saleMode: 'auction', endsAt: new Date(Date.now() + 3 * 86_400_000 + 60_000).toISOString()`,
    isEmpty: '!listing.value().endsAt',
    empty: 'This one has no end',
    without: 'endsAt: undefined',
  });
  return {
    ...base,
    doc: 'How long people can still bid. It never starts again by itself.',
    options: [text('title', 'Heading', 'Time to bid')],
    above: HEADING,
    styles: `${WITH_HEADING}
p { margin: calc(var(--space) * 3) 0 0; ${MUTED} }`,
    inputs: [{ name: 'time', type: 'TimeLeft', value: 'time()' }],
    parts: timeLeftParts(),
    members: timeLeftMembers(
      'this.listing.hasValue() ? this.listing.value()?.endsAt : undefined',
    ),
    below: `@if (listing.value()?.endsAt; as end) {
  <p>{{ (time().milliseconds ? 'Ends on {day}' : 'Ended on {day}') | text: { day: end | date: 'long' } }}</p>
}`,
    designs: {
      one: {
        doc: 'Days, hours and minutes in boxes.',
        template: timeBoxes(),
        styles: TIME_BOXES,
      },
    },
    skeleton: 'bar',
    proof: undefined,
    tests: [
      `  it('says how long it lasts', async () => {
    mountCountdown();

    expect(await screen.findByRole('timer', { name: '3 days and 0 hours left' })).toBeInstanceOf(HTMLElement);
  });`,
      `  it('stops at nothing', async () => {
    mountCountdown({ seed: { listings: [{ ...listing, endsAt: '2020-01-05T00:00:00Z' }] } });

    expect(await screen.findByRole('timer', { name: '0 hours and 0 minutes left' })).toBeInstanceOf(HTMLElement);
    expect(screen.getByText(/^Ended on/)).toBeInstanceOf(HTMLElement);
  });`,
    ],
  };
}

/** What was ordered, and what it comes to. */
export function orderSummary(at) {
  const base = about(at, 'order', {
    with: `lines: [
    { listingId: 'demo:3', listingName: 'Desk lamp', quantity: 2, price: ${EUROS(45)} },
  ], subtotal: ${EUROS(90)}, delivery: ${EUROS(0)}, tax: ${EUROS(14)}, total: ${EUROS(90)}, addressName: '12 Harbour Street'`,
  });
  return {
    ...base,
    doc: 'What was ordered, where it goes, and what it comes to.',
    options: [text('title', 'Heading', 'Your order')],
    above: HEADING,
    styles: WITH_HEADING,
    designs: {
      one: {
        doc: 'A line for each thing, and the sum below.',
        template: `<ul>
  @for (line of order().lines; track line.listingId) {
    <li>
      <ds-image ratio="1" [src]="line.picture?.src" alt="" />
      <span>{{ line.listingName }} <small>{{ line.quantity | number }} × {{ line.price | money }}</small></span>
    </li>
  }
</ul>
<dl>
  <div><dt>{{ 'Delivery' | text }}</dt><dd>{{ order().delivery.amount ? (order().delivery | money) : ('Free' | text) }}</dd></div>
  <div><dt>{{ 'Of which tax' | text }}</dt><dd>{{ order().tax | money }}</dd></div>
  <div class="total"><dt>{{ 'Total' | text }}</dt><dd>{{ order().total | money }}</dd></div>
</dl>
<p><ds-icon name="truck" /> {{ order().addressName }}</p>`,
        styles: `:host { display: grid; gap: calc(var(--space) * 4); ${BOX} }
${PLAIN_LIST}
li { display: grid; grid-template-columns: 3.5rem 1fr; align-items: center; gap: calc(var(--space) * 3); padding-block: calc(var(--space) * 2); }
ds-image { overflow: hidden; border-radius: var(--radius); }
small { display: block; ${MUTED} }
dl, p { margin: 0; }
dl div { display: flex; justify-content: space-between; gap: calc(var(--space) * 3); padding-block: var(--space); }
dt { ${MUTED} }
dd { margin: 0; font-variant-numeric: tabular-nums; }
.total { border-block-start: 1px solid var(--color-border); font-size: 1.125rem; font-weight: 700; }`,
      },
    },
    skeleton: 'card',
    proof: "'Desk lamp'",
    tests: [
      `  it('says what it comes to, and where it goes', async () => {
    mountOrderSummary();
    const total = await screen.findByText('Total');

    expect(total.nextElementSibling?.textContent.trim()).toBe('€90');
    expect(screen.getByText('12 Harbour Street')).toBeInstanceOf(HTMLElement);
  });`,
      `  it('says so when delivery is free', async () => {
    mountOrderSummary();

    expect((await screen.findByText('Delivery')).nextElementSibling?.textContent.trim()).toBe('Free');
  });`,
    ],
  };
}
