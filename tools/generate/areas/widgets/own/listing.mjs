/** Widgets around one listing whose designs have names of their own. */
import { plain, spec } from '../../code.mjs';
import { number, text } from '../../options.mjs';
import { about, aboutSeller, several } from '../../families/about.mjs';
import { collection } from '../../families/collection.mjs';
import { BOX, MUTED, PLAIN_LIST, WITH_HEADING } from '../../families/dress.mjs';

const HEADING = '<h2>{{ options.title | text }}</h2>';

/** What the seller wrote. */
export function description(at) {
  return {
    ...about(at, 'listing', {
      with: `description: ['Bought in spring and looked after ever since.', 'It comes with everything it had when it was new.'].join('\\n\\n')`,
      without: 'description: undefined',
      isEmpty: '!listing.value().description',
      empty: 'The seller hasn’t written anything about it',
    }),
    doc: 'What the seller wrote about it, in their own words.',
    options: [
      text('title', 'Heading', 'About this one'),
      number('lines', 'Lines to show before “Read on”', 5, 2, 20),
    ],
    above: HEADING,
    styles: WITH_HEADING,
    inputs: [
      {
        name: 'description',
        type: 'string',
        value: "listing.value().description ?? ''",
      },
    ],
    designs: {
      one: {
        doc: 'The first lines, and the rest when somebody wants to read on.',
        template: `<div class="text" [class.open]="isOpen()" [style.--lines]="options().lines">
  @for (paragraph of paragraphs(); track $index) {
    <p>{{ paragraph }}</p>
  }
</div>
<button type="button" dsButton variant="ghost" size="small" [attr.aria-expanded]="isOpen()" (click)="isOpen.set(!isOpen())">
  {{ (isOpen() ? 'Show less' : 'Read on') | text }}
</button>`,
        styles: `p { max-inline-size: 65ch; margin: 0 0 calc(var(--space) * 3); line-height: 1.6; text-wrap: pretty; overflow-wrap: anywhere; }
.text:not(.open) { overflow: hidden; max-block-size: calc(var(--lines) * 1.6em); mask-image: linear-gradient(black 60%, transparent); }`,
        members: `  protected readonly paragraphs = computed(() => this.description().split(/\\n+/).filter(Boolean));
  protected readonly isOpen = signal(false);`,
      },
    },
    proof: "'It comes with everything it had when it was new.'",
    tests: [
      `  it('shows the rest when somebody wants to read on', async () => {
    mountDescription();
    const more = await screen.findByRole('button', { name: 'Read on' });

    await userEvent.click(more);

    await expect.poll(() => more.getAttribute('aria-expanded')).toBe('true');
    expect(more.textContent).toContain('Show less');
  });`,
    ],
  };
}

const NAMES = `/** What people call the ways to send something. */
const NAMES = {
  email: 'Email',
  sms: 'Text message',
  whatsapp: 'WhatsApp',
  telegram: 'Telegram',
  facebook: 'Facebook',
} as const;`;

/** The ways to tell somebody else about it. */
export function shareMenu(at) {
  return {
    ...about(at, 'listing'),
    doc: 'Tells somebody else about this listing.',
    options: [text('text', 'What goes with the link', 'Have a look at this:')],
    inputs: [{ name: 'shared', type: 'Shared', value: 'shared()' }],
    injects: `${about(at, 'listing').injects}
  private readonly document = inject(DOCUMENT);
  private readonly texts = inject(Texts);`,
    from: { DOCUMENT: '@angular/core' },
    members: `  protected readonly shared = computed((): Shared => ({
    title: this.listing.value()?.title ?? '',
    text: this.texts.text(this.options.text),
    url: this.document.location.href,
  }));`,
    designs: {
      one: {
        doc: 'A menu that opens below the button.',
        template: `<div class="around">
  <button type="button" dsButton variant="secondary" [interactionSharing]="shared()" choice="own-menu" #sharing="interactionSharing" (shared)="isCopied.set($event === 'copied')">
    <ds-icon name="share" /> {{ 'Share' | text }}
  </button>
  @if (sharing.isMenuOpen()) {
    <ul>
      <li><button type="button" (click)="sharing.copy()"><ds-icon name="copy" /> {{ 'Copy the link' | text }}</button></li>
      @for (target of sharing.targets(); track target.name) {
        <li><a [href]="target.url" target="_blank" rel="noopener" (click)="sharing.close()">{{ names[target.name] | text }}</a></li>
      }
    </ul>
  }
  <span class="copied" role="status">{{ (isCopied() ? 'Link copied' : '') | text }}</span>
</div>`,
        styles: `${PLAIN_LIST}
.around { position: relative; inline-size: fit-content; }
ul { position: absolute; inset-block-start: calc(100% + var(--space)); z-index: 3; min-inline-size: 14rem; padding: var(--space); border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface); box-shadow: var(--shadow); }
li > * { display: flex; align-items: center; gap: calc(var(--space) * 2); inline-size: 100%; min-block-size: 44px; padding-inline: calc(var(--space) * 3); border: 0; border-radius: var(--radius); background: none; color: inherit; font: inherit; text-decoration: none; cursor: pointer; }
@media (hover: hover) { li > :hover { background: var(--color-background); } }`,
        before: NAMES,
        members: `  protected readonly names = NAMES;
  protected readonly isCopied = signal(false);`,
      },
    },
    skeleton: 'bar',
    proof: { by: 'Role', text: "'button', { name: 'Share' }" },
    tests: [
      `  it('hands the listing over to where somebody sends it', async () => {
    mountShareMenu({ options: { text: 'Is this for you?' } });

    await userEvent.click(await screen.findByRole('button', { name: 'Share' }));

    const email = await screen.findByRole('link', { name: 'Email' });
    expect(email.getAttribute('href')).toContain(\`subject=\${encodeURIComponent(listing.title)}\`);
    expect(email.getAttribute('href')).toContain('Is%20this%20for%20you%3F');
  });`,
      `  it('says that the link was copied', async () => {
    const user = userEvent.setup();
    mountShareMenu();
    await user.click(await screen.findByRole('button', { name: 'Share' }));

    await user.click(await screen.findByRole('button', { name: 'Copy the link' }));

    expect(await screen.findByText('Link copied')).toBeInstanceOf(HTMLElement);
  });`,
    ],
  };
}

const stars = (value, size = '') =>
  `<ds-rating${size} [value]="${value}" [label]="'{rating} out of 5 stars' | text: { rating: ${value} }" />`;

/** What all reviews say together. */
export function ratingSummary(at) {
  const COUNT = `{{ '{count} reviews' | text: { count: summary().total } }}`;
  const base = several(at, 'review', {
    request: `{ filters: { ...(this.listingId && { listingId: this.listingId }), status: 'published' }, pageSize: 100 }`,
    empty: 'Nobody has reviewed this yet',
    seed: `{ reviews: [
    reviewMother.build({ id: 'demo:1', status: 'published', rating: 5, text: 'Great quality, and well packed.' }),
    reviewMother.build({ id: 'demo:2', status: 'published', rating: 4, text: 'Good quality for the price.' }),
    reviewMother.build({ id: 'demo:3', status: 'published', rating: 2, text: 'The parcel took three weeks.' }),
  ] }`,
  });
  return {
    ...base,
    doc: 'How good buyers find it, all of them together.',
    injects: `${base.injects}
  private readonly listingId = this.widget.context['listingId'];`,
    options: [text('title', 'Heading', 'What buyers say')],
    above: HEADING,
    styles: WITH_HEADING,
    inputs: [
      { name: 'summary', type: 'RatingSummaryOfReviews', value: 'summary()' },
    ],
    members: `  protected readonly summary = computed(() =>
    summarizeRatings(this.reviews.hasValue() ? (this.reviews.value()?.items ?? []) : []),
  );
`,
    parts: [
      plain(
        'RatingSummaryOfReviews',
        `/** All reviews in a few numbers. */
export interface RatingSummaryOfReviews {
  /** With one digit, such as 4.3. */
  readonly average: number;
  readonly total: number;
  /** From five stars down to one. */
  readonly rows: readonly { readonly stars: number; readonly count: number }[];
}

export function summarizeRatings(reviews: readonly Pick<Review, 'rating'>[]): RatingSummaryOfReviews {
  const sum = reviews.reduce((sum, { rating }) => sum + rating, 0);
  return {
    average: reviews.length ? Math.round((sum / reviews.length) * 10) / 10 : 0,
    total: reviews.length,
    rows: [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: reviews.filter(({ rating }) => Math.round(rating) === stars).length,
    })),
  };
}

`,
        { isPrivate: true },
      ),
      spec(
        'RatingSummaryOfReviews',
        `const reviews = [
  { rating: 5 },
  { rating: 4 },
  { rating: 4 },
];

describe(summarizeRatings, () => {
  it('is the average with one digit', () => {
    expect(summarizeRatings(reviews)).toMatchObject({ average: 4.3, total: 3 });
  });

  it('counts how many gave how many stars', () => {
    expect(summarizeRatings(reviews).rows.map(({ count }) => count)).toEqual([1, 2, 0, 0, 0]);
  });
});
`,
      ),
    ],
    designs: {
      stars: {
        doc: 'The average, in stars and in words.',
        template: `<p>
  <strong>{{ summary().average | number }}</strong>
  ${stars('summary().average')}
  <a dsLink look="quiet" coreMarketLink="listing/reviews">${COUNT}</a>
</p>`,
        styles: `p { display: flex; flex-wrap: wrap; align-items: center; gap: calc(var(--space) * 3); margin: 0; }
strong { font: 700 2.5rem / 1 var(--font-heading); }`,
      },
      breakdown: {
        doc: 'How many gave how many stars.',
        template: `<div class="both">
  <p><strong>{{ summary().average | number }}</strong> ${stars('summary().average')} <span>${COUNT}</span></p>
  <ul>
    @for (row of summary().rows; track row.stars) {
      <li>
        <span>{{ '{count} stars' | text: { count: row.stars } }}</span>
        <ds-progress [label]="'{count} stars' | text: { count: row.stars }" [value]="row.count" [max]="summary().total" />
        <span>{{ row.count | number }}</span>
      </li>
    }
  </ul>
</div>`,
        styles: `${PLAIN_LIST}
.both { display: grid; gap: calc(var(--space) * 5); }
@container (width >= 34rem) { .both { grid-template-columns: auto 1fr; } }
p { display: grid; justify-items: start; align-content: center; gap: var(--space); margin: 0; }
strong { font: 700 3rem / 1 var(--font-heading); }
p span { ${MUTED} }
ul { display: grid; gap: calc(var(--space) * 2); }
li { display: grid; grid-template-columns: minmax(3rem, auto) 1fr minmax(2.5rem, auto); align-items: center; gap: calc(var(--space) * 3); font-variant-numeric: tabular-nums; }`,
      },
    },
    skeleton: 'bar',
    proof: "'3 reviews'",
    tests: [
      `  it('counts how many gave how many stars', async () => {
    mountRatingSummary({ design: 'breakdown' });

    const rows = await screen.findAllByRole('listitem');
    expect(rows.map((row) => row.lastElementChild?.textContent)).toEqual(['1', '1', '0', '1', '0']);
  });`,
      `  it('says the average with one digit', async () => {
    mountRatingSummary({ design: 'stars' });

    expect(await screen.findByText('3.7')).toBeInstanceOf(HTMLElement);
  });`,
    ],
  };
}

/** Reviews one by one. */
export const reviewList = collection({
  entity: 'review',
  doc: 'What buyers write about it.',
  title: 'Reviews',
  empty: 'Nobody has reviewed this yet',
  of: 'listing',
  filters: "status: 'published'",
  with: "status: 'published', writtenAt: '2026-02-01T10:00:00Z'",
  sort: '-writtenAt',
  count: 6,
  all: { path: 'listing/reviews', label: 'Read all reviews' },
  arrangements: { 'with photos': 'list' },
  designs: {
    'with photos': {
      doc: 'What buyers photographed, large beside what they write.',
      template: `<ul>
  @for (item of reviews(); track item.id) {
    <li>
      @if (item.pictures[0]; as picture) {
        <core-media-image ratio="1" [picture]="picture" [sizes]="{ phone: '100vw', desktop: '16rem' }" />
      }
      <div>
        <h3>{{ item | reviewTitle }}</h3>
        ${stars('item.rating')}
        <p>{{ item.text }}</p>
        <small>{{ item.authorName }}</small>
      </div>
    </li>
  }
</ul>`,
      styles: `${PLAIN_LIST}
ul { display: grid; gap: calc(var(--space) * 6); }
li { display: grid; gap: calc(var(--space) * 4); }
@container (width >= 32rem) { li { grid-template-columns: 14rem 1fr; align-items: center; } }
core-media-image { overflow: hidden; border-radius: var(--radius); }
h3 { margin: 0 0 var(--space); font: 600 1.125rem var(--font-heading); }
p { margin: calc(var(--space) * 2) 0; }
small { ${MUTED} }`,
    },
  },
});

/** Who is behind a listing. */
export function sellerCard(at) {
  const base = aboutSeller(at, {
    with: "status: 'active', name: 'Harbour & Pine', rating: 4.8",
  });
  const avatar = `<ds-avatar size="large" [name]="seller() | sellerTitle" [image]="seller().logo?.src ?? ''" />`;
  const name = `<a dsLink [coreMarketLink]="'listing/sellers/' + seller().id">{{ seller() | sellerTitle }}</a>`;
  const rating = `<span class="rating">${stars('seller().rating')} {{ '{count} reviews' | text: { count: seller().reviews } }}</span>`;
  const write = (looks) => `@if (canWrite()) {
    <button type="button" dsButton ${looks} (click)="asked.emit()">{{ 'Write a message' | text }}</button>
  }`;
  const NAME = `a { font: 600 1.125rem var(--font-heading); }
.rating { display: flex; flex-wrap: wrap; align-items: center; gap: calc(var(--space) * 2); ${MUTED} font-size: 0.875rem; }`;
  return {
    ...base,
    doc: 'Who sells it, what others think of them, and a way to write to them.',
    injects: `${base.injects}
  private readonly actions = inject(Actions);`,
    options: [],
    inputs: [
      ...base.inputs,
      { name: 'canWrite', type: 'boolean', value: 'canWrite()' },
    ],
    outputs: [{ name: 'asked', call: 'write()' }],
    members: `  protected readonly canWrite = computed(() => this.actions.isAvailable('message.start'));

  protected write(): void {
    const params = { sellerId: this.sellerId() ?? '', listingId: this.widget.context['listingId'] ?? '' };
    void this.actions.run({ name: 'message.start', params });
  }`,
    designs: {
      detailed: {
        doc: 'Everything that makes somebody trustworthy, in a box.',
        template: `<article>
  <div class="head">
    ${avatar}
    <div>${name} ${rating}</div>
    @if (seller().verified) {
      <ds-badge tone="success"><ds-icon name="shield" [size]="14" /> {{ 'Checked by us' | text }}</ds-badge>
    }
  </div>
  @if (seller().about; as about) {
    <p>{{ about }}</p>
  }
  <dl>
    <div><dt>{{ 'Sales' | text }}</dt><dd>{{ seller().sales | number }}</dd></div>
    <div><dt>{{ 'Here since' | text }}</dt><dd>{{ seller().joinedAt | date }}</dd></div>
    <div><dt>{{ 'Where' | text }}</dt><dd>{{ seller().city }}</dd></div>
  </dl>
  <p class="answers"><ds-icon name="clock" [size]="16" /> {{ 'Usually answers within {hours} hours' | text: { hours: seller().answersWithin } }}</p>
  ${write('wide variant="secondary"')}
</article>`,
        styles: `article { display: grid; gap: calc(var(--space) * 4); ${BOX} }
.head { display: flex; flex-wrap: wrap; align-items: center; gap: calc(var(--space) * 3); }
.head > div { flex: 1 1 9rem; }
p { margin: 0; text-wrap: pretty; }
.answers { ${MUTED} }
dl { display: flex; flex-wrap: wrap; gap: calc(var(--space) * 2) calc(var(--space) * 6); margin: 0; }
dt { ${MUTED} font-size: 0.8125rem; }
dd { margin: 0; font-weight: 600; }
${NAME}`,
      },
      banner: {
        doc: 'Their own picture across the whole width, with the name on top.',
        template: `<article>
  @if (seller().cover; as cover) {
    <ds-image [src]="cover.src" alt="" />
  }
  <div class="words">
    ${avatar}
    <div>${name} ${rating}</div>
    ${write('')}
  </div>
</article>`,
        styles: `article { overflow: hidden; border-radius: var(--radius); background: var(--color-surface); box-shadow: var(--shadow); }
ds-image { display: block; block-size: 9rem; }
.words { display: flex; flex-wrap: wrap; align-items: center; gap: calc(var(--space) * 4); padding: calc(var(--space) * 5); }
.words > div { flex: 1 1 10rem; }
ds-image + .words ds-avatar { margin-block-start: calc(var(--space) * -12); }
${NAME}`,
      },
    },
    mount: {
      ...base.mount,
      providers: ['provideActionsFake()'],
    },
    skeleton: 'row',
    proof: "'Harbour & Pine'",
    tests: [
      `  it('starts a message about this listing', async () => {
    mountSellerCard();

    await userEvent.click(await screen.findByRole('button', { name: 'Write a message' }));

    expect(TestBed.inject(ActionsFake).ran()).toEqual([
      { name: 'message.start', params: { sellerId: 'demo:1', listingId: 'demo:2' } },
    ]);
  });`,
      `  it('leads to everything about them', async () => {
    mountSellerCard({ design: 'detailed' });

    const link = await screen.findByRole('link', { name: 'Harbour & Pine' });
    await expect.poll(() => link.getAttribute('href')).toBe('/wheels/listing/sellers/demo:1');
  });`,
    ],
  };
}

const VARIANTS = [
  'Colour=Moss #6b7d4f; Size=M | 4 | 1',
  'Colour=Moss #6b7d4f; Size=L | 0 | 1',
  'Colour=Sand #d8c3a5; Size=M | 2 | 2',
  'Colour=Sand #d8c3a5; Size=L | 7 | 2',
  'Colour=Ink #26313f; Size=M | 3 | 3',
];

/** Sizes, colours and versions of one thing. */
export function variantPicker(at) {
  const base = about(at, 'listing', {
    with: `attributes: { variants: ${JSON.stringify(VARIANTS)} }`,
    without: 'attributes: {}',
    isEmpty: '!variants().length',
    empty: 'There is only one version of this',
  });
  const around = (
    inside,
  ) => `<div [interactionPickingVariant]="variants()" #picker="interactionPickingVariant" [picked]="picked()" (pickedChange)="chosen.emit($event)">
  ${inside}
</div>`;
  const each = (
    inside,
  ) => `@for (option of picker.options(); track option.name) {
    <div class="option" role="group" [attr.aria-label]="option.name | text">
      <p>{{ option.name | text }}: <strong>{{ picked()[option.name] | text }}</strong></p>
      <div class="values">
        @for (value of option.values; track value.value) {
          ${inside}
        }
      </div>
    </div>
  }`;
  const VALUES = `.option { margin-block-end: calc(var(--space) * 4); }
p { margin: 0 0 calc(var(--space) * 2); }
.values { display: flex; flex-wrap: wrap; gap: calc(var(--space) * 2); }`;
  const SOLD_OUT = `[data-state='sold-out'] { opacity: 0.55; text-decoration: line-through; }`;
  const pill = `<button class="pill" [interactionVariantOption]="option.name" [value]="value.value">{{ value.value | text }}</button>`;
  const PILL = `.pill { min-inline-size: 44px; min-block-size: 44px; padding-inline: calc(var(--space) * 4); border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface); color: inherit; font: inherit; cursor: pointer; }
.pill[aria-pressed='true'] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }
${SOLD_OUT}`;
  return {
    ...base,
    doc: 'Sizes, colours and versions. The pictures, the price and the bag follow what somebody picks, and so does a shared link.',
    injects: `${base.injects}
  protected readonly chosen = shareWithPage(CHOSEN_VARIANT);`,
    options: [text('title', 'Heading', 'Choose yours')],
    above: HEADING,
    styles: `${WITH_HEADING}
.left { margin: calc(var(--space) * 2) 0 0; ${MUTED} }`,
    inputs: [
      {
        name: 'variants',
        type: 'readonly ListingVariant[]',
        value: 'variants()',
      },
      { name: 'picked', type: 'Picked', value: 'picked()' },
      {
        name: 'pictures',
        type: 'readonly Picture[]',
        value: 'listing.value().pictures',
      },
    ],
    outputs: [{ name: 'chosen', type: 'Picked', call: 'chosen.set($event)' }],
    members: `  protected readonly variants = computed(() => {
    const listing = this.listing.hasValue() ? this.listing.value() : undefined;
    return listing ? listingVariants(listing) : [];
  });
  /** The same one the other widgets of the page show, also before anybody chose. */
  protected readonly variant = computed(() =>
    chosenVariant(this.listing.hasValue() ? this.listing.value() : undefined, this.chosen()),
  );
  protected readonly picked = computed((): Picked => this.variant()?.options ?? {});`,
    wrapDesigns: (inside) => `${inside}
<p class="left" role="status">
  @if (variant(); as one) {
    {{ (one.isAvailable ? '{count} left' : 'Sold out') | text: { count: one.left } }}
  } @else {
    {{ 'Choose the rest too' | text }}
  }
</p>`,
    designs: {
      swatches: {
        doc: 'Round colours to press, and buttons for everything without a colour.',
        template: around(
          each(`@if (colors()[value.value]; as color) {
            <button class="swatch" [interactionVariantOption]="option.name" [value]="value.value" [attr.aria-label]="value.value | text" [style.background]="color"></button>
          } @else {
            ${pill}
          }`),
        ),
        styles: `${VALUES}
${PILL}
.swatch { inline-size: 44px; block-size: 44px; border: 3px solid var(--color-surface); border-radius: 50%; box-shadow: 0 0 0 1px var(--color-border); cursor: pointer; }
.swatch[aria-pressed='true'] { box-shadow: 0 0 0 2px var(--color-primary); }`,
        members: `  protected readonly colors = computed((): Readonly<Record<string, string>> =>
    Object.assign({}, ...this.variants().map(({ colors }) => colors)),
  );`,
      },
      images: {
        doc: 'What the first option changes as pictures, everything else as buttons.',
        template: around(
          each(`@if (pictureOf(option.name, value.value); as picture) {
            <button class="picture" [interactionVariantOption]="option.name" [value]="value.value">
              <core-media-image ratio="1" [picture]="picture" [sizes]="{ phone: '25vw', desktop: '6rem' }" />
              <span>{{ value.value | text }}</span>
            </button>
          } @else {
            ${pill}
          }`),
        ),
        styles: `${VALUES}
${PILL}
.picture { inline-size: 5.5rem; padding: 0; overflow: hidden; border: 2px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface); color: inherit; font: 0.8125rem var(--font-body); cursor: pointer; }
.picture[aria-pressed='true'] { border-color: var(--color-primary); }
.picture span { display: block; padding: var(--space); }`,
        members: `  /** Only the first option has pictures: a size looks like every other. */
  protected pictureOf(name: string, value: string): Picture | undefined {
    const variants = this.variants();
    const [first] = Object.keys(variants[0].options);
    const image = variants.find(({ options }) => options[name] === value)?.image;
    return name === first && image !== undefined ? this.pictures()[image] : undefined;
  }`,
      },
      matrix: {
        doc: 'A table of everything that goes together, to see at once what is left.',
        template: `<ds-table-container [label]="options().title | text">
  <table dsTable compact>
    <thead>
      <tr>
        <th scope="col">{{ rows().name | text }}</th>
        @for (column of columns().values; track column) {
          <th scope="col">{{ column | text }}</th>
        }
      </tr>
    </thead>
    <tbody>
      @for (row of rows().values; track row) {
        <tr>
          <th scope="row">{{ row | text }}</th>
          @for (column of columns().values; track column) {
            <td>
              @if (find(row, column); as one) {
                <button type="button" [attr.aria-pressed]="isPicked(one)" [attr.aria-label]="row + ' ' + column" (click)="chosen.emit(one.options)">{{ one.left | number }}</button>
              } @else {
                –
              }
            </td>
          }
        </tr>
      }
    </tbody>
  </table>
</ds-table-container>`,
        styles: `th[scope='row'] { text-align: start; }
button { min-inline-size: 44px; min-block-size: 44px; border: 1px solid var(--color-border); border-radius: var(--radius); background: none; color: inherit; font: inherit; cursor: pointer; }
[aria-pressed='true'] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }`,
        members: `  protected readonly rows = computed(() => this.optionAt(0));
  protected readonly columns = computed(() => this.optionAt(1));

  protected find(row: string, column: string): ListingVariant | undefined {
    const [first, second] = [this.rows().name, this.columns().name];
    return this.variants().find(({ options }) => options[first] === row && (!second || options[second] === column));
  }

  protected isPicked({ options }: ListingVariant): boolean {
    return Object.entries(options).every(([name, value]) => this.picked()[name] === value);
  }

  private optionAt(index: number) {
    const name = Object.keys(this.variants()[0].options)[index] ?? '';
    const values = new Set(this.variants().map(({ options }) => options[name] ?? ''));
    return { name, values: [...values] };
  }`,
      },
      buttons: {
        doc: 'Every value as a button, the quickest way for few of them.',
        template: around(each(pill)),
        styles: `${VALUES}
${PILL}`,
      },
    },
    skeleton: 'form',
    proof: "'4 left'",
    tests: [
      `  it('tells the rest of the page what somebody picks', async () => {
    mountVariantPicker({ design: 'buttons' });

    await userEvent.click(await screen.findByRole('button', { name: 'Ink' }));

    expect(await screen.findByText('3 left')).toBeInstanceOf(HTMLElement);
    expect(TestBed.inject(PageState).get(CHOSEN_VARIANT)).toEqual({ Colour: 'Ink', Size: 'M' });
  });`,
      `  it('says what is sold out, and lets people look at it', async () => {
    mountVariantPicker({ design: 'matrix' });

    await userEvent.click(await screen.findByRole('button', { name: 'Moss L' }));

    expect(await screen.findByText('Sold out')).toBeInstanceOf(HTMLElement);
  });`,
    ],
  };
}

variantPicker.attributes = [
  {
    name: 'variants',
    label: 'Versions',
    type: 'tags',
    example: VARIANTS,
    help: 'One per line: Colour=Moss #6b7d4f; Size=M | how many are left | number of its picture | its price, when it has one of its own',
  },
];
