/** `blocks/places`: where the stores of a market are, and when they are open. */
import { block, image, join, linked, load, words } from '../families/block.mjs';
import { plain } from '../code.mjs';
import { flag, text } from '../options.mjs';

const NEARBY = plain(
  'NearbyStore',
  `export interface NearbyStore {
  readonly store: Store;
  /** From where somebody looks, such as "2.4 km". Without it nobody said where they are. */
  readonly distance?: string;
}`,
  { isPrivate: true },
);

const ADDRESS = (one) =>
  `{{ ${one}.street }}, {{ ${one}.postalCode }} {{ ${one}.city }}`;

const storeLocator = block((at, { heading, openNow, openingHours }) => {
  const loaded = load(at, {
    store: {
      request: "{ filters: { status: 'open' }, sort: 'name', pageSize: 100 }",
      empty: 'There are no stores yet',
      with: "status: 'open'",
      count: 3,
    },
  });
  return {
    ...loaded,
    doc: 'All stores in a list and on a map, the closest first once somebody says where they are.',
    skeleton: 'list',
    options: [
      ...words({ title: 'Our stores', text: '' }),
      flag('asksPosition', 'Offer to use where somebody is', true),
    ],
    injects: join(
      loaded.injects,
      `  private readonly maps = inject(Maps);
  protected readonly position = inject(OwnPosition);
  private readonly texts = inject(Texts);`,
    ),
    mount: { ...loaded.mount, providers: ['provideApiClientFake()'] },
    testing: [...loaded.testing, 'core/maps/testing'],
    proof: {
      by: 'Role',
      text: "'button', { name: /Eastmere store.*Harbour Street/ }",
    },
    tests: [
      `  it('puts the closest first', async () => {
    mount${at.name}();
    TestBed.inject(ApiClientFake).onGet('maps/places', answerPlaces([createFoundPlace('Lindenau', storeMother.list(3)[2].coordinates)]));

    await userEvent.type(await screen.findByRole('searchbox', { name: 'Street, town or postal code' }), 'Lindenau{enter}');

    expect(await screen.findByText('Closest to Lindenau')).toBeInstanceOf(HTMLElement);
    expect(screen.getAllByRole('button', { name: /store.*Harbour|store.*Mill/ })[0].textContent).toContain('Lindenau store');
  });`,
      `  it('says so when it can’t find a place', async () => {
    mount${at.name}();
    TestBed.inject(ApiClientFake).onGet('maps/places', answerPlaces([]));

    await userEvent.type(await screen.findByRole('searchbox', { name: 'Street, town or postal code' }), 'Nowhere{enter}');

    expect(await screen.findByText('We couldn’t find “Nowhere”')).toBeInstanceOf(HTMLElement);
  });`,
      `  it('says more about a store once somebody chooses it', async () => {
    mount${at.name}();

    await userEvent.click(await screen.findByRole('button', { name: /Eastmere store.*Harbour Street/ }));

    expect(await screen.findByRole('link', { name: '+00 555 0151' })).toHaveProperty('href', 'tel:+005550151');
  });`,
      `  it('leaves only stores that do what somebody needs', async () => {
    const [first, second] = storeMother.list(2, { status: 'open' });
    mount${at.name}({ seed: { stores: [{ ...first, services: ['Repairs'] }, { ...second, services: [] }] } });

    await userEvent.click(await screen.findByRole('button', { name: 'Repairs' }));

    await expect.poll(() => screen.queryByRole('button', { name: new RegExp(second.name + '.*Mill') })).toBeNull();
    expect(screen.getByRole('button', { name: new RegExp(first.name + '.*Street') })).toBeInstanceOf(HTMLElement);
  });`,
    ],
    members: `  protected readonly from = signal<{ name: string; coordinates: Coordinates } | undefined>(undefined);
  protected readonly notFound = signal('');
  protected readonly service = signal('');
  private readonly units = unitSystemOf(new Intl.Locale(this.texts.language()).region ?? '');

  private readonly all = computed(() => (this.stores.hasValue() ? (this.stores.value()?.items ?? []) : []));
  protected readonly services = computed(() => [...new Set(this.all().flatMap(({ services }) => services))].sort());
  protected readonly nearby = computed((): readonly NearbyStore[] => {
    const from = this.from();
    const service = this.service();
    const fitting = this.all().filter(({ services }) => !service || services.includes(service));
    if (!from) return fitting.map((store) => ({ store }));
    return fitting
      .map((store) => ({ store, meters: distanceBetween(from.coordinates, store.coordinates) }))
      .sort((one, other) => one.meters - other.meters)
      .map(({ store, meters }) => ({ store, distance: this.distance(meters) }));
  });

  protected async look(words: string): Promise<void> {
    if (!words.trim()) return this.forget();
    const [place] = await this.maps.find(words.trim()).catch(() => []);
    if (place) this.from.set({ name: place.label, coordinates: place.coordinates });
    this.notFound.set(place ? '' : words.trim());
  }

  protected async lookHere(): Promise<void> {
    const coordinates = await this.position.ask();
    if (coordinates) this.from.set({ name: '', coordinates });
    this.notFound.set('');
  }

  private forget(): void {
    this.from.set(undefined);
    this.notFound.set('');
  }

  private distance(meters: number): string {
    const { value, unit } = toReadable({ value: meters, unit: 'm' }, this.units);
    return formatQuantity({ value: value < 10 ? Math.round(value * 10) / 10 : Math.round(value), unit }, this.texts.language());
  }`,
    inputs: [
      { name: 'stores', type: 'readonly NearbyStore[]', value: 'nearby()' },
      { name: 'services', type: 'readonly string[]', value: 'services()' },
      { name: 'service', type: 'string', value: 'service()' },
      {
        name: 'from',
        type: '{ name: string; coordinates: Coordinates } | undefined',
        value: 'from()',
      },
      { name: 'notFound', type: 'string', value: 'notFound()' },
      {
        name: 'isRefused',
        type: 'boolean',
        value: "position.state() === 'refused'",
      },
    ],
    outputs: [
      { name: 'looked', type: 'string', call: 'look($event)' },
      { name: 'lookedHere', type: 'void', call: 'lookHere()' },
      { name: 'serviceChosen', type: 'string', call: 'service.set($event)' },
    ],
    parts: [NEARBY],
    designs: {
      one: {
        template: `<div class="locator">
  <div class="ask">
    ${heading()}
    <form role="search" (submit)="$event.preventDefault(); looked.emit(words.value)">
      <ds-icon name="search" />
      <input #words type="search" name="near" enterkeyhint="search" autocomplete="postal-code" [placeholder]="'Street, town or postal code' | text" aria="Street, town or postal code" />
      <button type="submit" aria="Search"><ds-icon name="arrow-right" /></button>
    </form>
    @if (options().asksPosition) {
      <button dsButton variant="ghost" size="small" type="button" (click)="lookedHere.emit()"><ds-icon name="map-pin" /> [[Close to me]]</button>
    }
    <p role="status">
      @if (notFound()) {
        [[We couldn’t find “{place}”|place: notFound()]]
      } @else if (from(); as place) {
        @if (place.name) { [[Closest to {place}|place: place.name]] } @else { [[Closest to you]] }
      } @else if (isRefused()) {
        [[We don’t know where you are. Type a place instead.]]
      }
    </p>
    @if (services().length) {
      <ul class="services" aria="What you need there">
        @for (one of services(); track one) {
          <li><button type="button" [attr.aria-pressed]="one === service()" (click)="serviceChosen.emit(one === service() ? '' : one)">{{ one }}</button></li>
        }
      </ul>
    }
  </div>
  <core-map [label]="'Stores on a map' | text" [places]="places()" [shapes]="ground()" [view]="view()" [selected]="selected()" (selectedChange)="select($event)" (areaChange)="area.set($event)" />
  <ul class="stores" #list>
    @for (one of stores(); track one.store.id) {
      @let isOpen = one.store.id === selected();
      <li [class.chosen]="isOpen" [attr.data-store]="one.store.id">
        <button type="button" [attr.aria-expanded]="isOpen" (click)="select(isOpen ? undefined : one.store.id)">
          <span class="line"><b>{{ one.store.name }}</b>@if (one.distance) { <span>{{ one.distance }}</span> }</span>
          <span class="address">${ADDRESS('one.store')}</span>
          ${openNow('one.store')}
        </button>
        @if (isOpen) {
          <div class="more">
            @if (one.store.note) { <p>{{ one.store.note }}</p> }
            ${openingHours('one.store')}
            <a dsLink [href]="'tel:' + one.store.phone.replaceAll(' ', '')">{{ one.store.phone }}</a>
          </div>
        }
      </li>
    } @empty {
      <li class="none">[[No store does that]]</li>
    }
  </ul>
</div>`,
        members: `  private readonly maps = inject(Maps);
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');

  protected readonly selected = signal<string | undefined>(undefined);
  protected readonly area = signal<Bounds | undefined>(undefined);
  private readonly shapes = this.maps.shapes(this.area);
  protected readonly ground = computed(() => (this.shapes.hasValue() ? this.shapes.value() : []));
  protected readonly places = computed(() =>
    this.stores().map(({ store }) => ({ id: store.id, label: store.name, coordinates: store.coordinates })),
  );
  /** Around the place somebody looked for, as far as the closest stores. Otherwise all of them. */
  protected readonly view = computed(() => {
    const from = this.from();
    if (!from) return undefined;
    const closest = this.stores().slice(0, 3).map(({ store }) => store.coordinates);
    return viewOf([from.coordinates, ...closest], { width: 340, height: 280 });
  });

  protected select(id: string | undefined): void {
    this.selected.set(id);
    const row = [...this.list().nativeElement.children].find((one) => one.getAttribute('data-store') === id);
    row?.scrollIntoView?.({ block: 'nearest' });
  }`,
        styles: `.locator { display: grid; grid-template-columns: minmax(0, 1fr); gap: s(4); color: var(--color-text); font: 400 1rem / 1.45 var(--font-body); }
.ask { display: grid; justify-items: start; gap: s(3); }
form { display: flex; align-items: center; gap: s(2); inline-size: 100%; min-block-size: 3rem; padding-inline: s(3) s(1); border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-background); }
form:focus-within { outline: 2px solid var(--color-focus); outline-offset: -1px; }
input { flex: 1; min-inline-size: 0; block-size: 2.75rem; padding: 0; border: 0; outline: 0; appearance: none; background: transparent; color: inherit; font: inherit; }
input::placeholder { color: var(--color-text-muted); opacity: 1; }
form button { display: grid; place-items: center; inline-size: 2.5rem; block-size: 2.5rem; padding: 0; border: 0; border-radius: var(--radius); background: var(--color-primary); color: var(--color-on-primary); cursor: pointer; }
p { margin: 0; }
p[role='status']:empty { display: none; }
.services { display: flex; flex-wrap: wrap; gap: s(2); margin: 0; padding: 0; list-style: none; }
.services button { min-block-size: 2.25rem; padding: 0 s(3); border: 1px solid var(--color-border); border-radius: 99px; background: var(--color-background); color: inherit; font: inherit; font-size: 0.875rem; cursor: pointer; }
.services button[aria-pressed='true'] { border-color: var(--color-text); background: var(--color-text); color: var(--color-background); }
core-map { display: block; block-size: 16rem; overflow: hidden; border-radius: var(--radius); }
.stores { margin: 0; padding: 0; border-block-start: 1px solid var(--color-border); list-style: none; }
.stores li { border-block-end: 1px solid var(--color-border); }
.stores li > button { display: grid; gap: s(0.5); inline-size: 100%; padding: s(3); border: 0; border-inline-start: 3px solid transparent; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.chosen { background: var(--color-surface); }
.stores .chosen > button { border-color: var(--color-primary); }
.line { display: flex; justify-content: space-between; gap: s(3); }
.line span, .address { color: var(--color-text-muted); }
.address { font-size: 0.9375rem; }
.more { display: grid; justify-items: start; gap: s(3); padding: 0 s(3) s(4) calc(var(--space) * 3 + 3px); font-size: 0.9375rem; }
.none { padding: s(5) s(3); color: var(--color-text-muted); }
button:focus-visible { outline: 2px solid var(--color-focus); outline-offset: -2px; }
@media (hover: hover) { .stores li > button:hover { background: var(--color-surface); } .services button:hover { border-color: currentcolor; } }
@media (pointer: coarse) { .services button, form button { min-block-size: 44px; min-inline-size: 44px; } }
@container (width >= 52rem) {
  .locator { grid-template: auto minmax(0, 1fr) / minmax(19rem, 26rem) minmax(0, 1fr); gap: s(4) s(6); block-size: 42rem; }
  core-map { grid-area: 1 / 2 / 3 / 3; block-size: 100%; }
  .stores { overflow-y: auto; overscroll-behavior: contain; }
}`,
      },
    },
  };
});

const branchCard = block((at, { openNow, openingHours }) => {
  const loaded = load(at, {
    store: {
      request:
        "{ filters: { [this.options.store ? 'id' : 'status']: this.options.store || 'open' }, sort: 'name', pageSize: 1 }",
      empty: 'This store isn’t here anymore',
      with: "status: 'open'",
      count: 1,
    },
  });
  return {
    ...loaded,
    doc: 'One store: what it looks like, where it is, when it is open and what people can do there.',
    options: [
      text('store', 'Which store, by its id, or empty for the first', ''),
      text('label', 'Text of the button', 'All stores'),
      text('link', 'Where the button leads', ''),
    ],
    proof: 'storeMother.list(1)[0].name',
    tests: [
      `  it('shows the store a market chose', async () => {
    const [first, second] = storeMother.list(2, { status: 'open' });
    mount${at.name}({ options: { store: second.id }, seed: { stores: [first, second] } });

    expect(await screen.findByRole('heading', { name: second.name })).toBeInstanceOf(HTMLElement);
    expect(screen.queryByRole('heading', { name: first.name })).toBeNull();
  });`,
      `  it('can be called', async () => {
    mount${at.name}();

    expect(await screen.findByRole('link', { name: '+00 555 0151' })).toHaveProperty('href', 'tel:+005550151');
  });`,
    ],
    inputs: [
      { name: 'store', type: 'Store', value: 'stores.value().items[0]' },
    ],
    designs: {
      one: {
        template: `<article>
  <div class="picture">${image('store().picture', '100vw', '40vw')}</div>
  <div class="words">
    <h2>{{ store().name }}</h2>
    ${openNow('store()')}
    <address>
      {{ store().street }}<br />{{ store().postalCode }} {{ store().city }}<br />
      <a dsLink [href]="'tel:' + store().phone.replaceAll(' ', '')">{{ store().phone }}</a>
    </address>
    @if (store().note) { <p>{{ store().note }}</p> }
    @if (store().services.length) {
      <ul>
        @for (one of store().services; track one) {
          <li><ds-icon name="check" /> {{ one }}</li>
        }
      </ul>
    }
    @if (options().label && options().link) {
      <a dsButton variant="secondary" [coreMarketLink]="options().link">{{ options().label | text }}</a>
    }
  </div>
  <div class="hours">
    <h3>[[Opening hours]]</h3>
    ${openingHours('store()')}
  </div>
</article>`,
        styles: `article { display: grid; grid-template-columns: minmax(0, 1fr); overflow: hidden; border: 1px solid var(--color-border); border-radius: calc(var(--radius) * 1.5); background: var(--color-surface); color: var(--color-text); font: 400 1rem / 1.5 var(--font-body); }
.picture { position: relative; aspect-ratio: 16 / 10; background: var(--color-border); }
core-media-image { position: absolute; inset: 0; }
.words, .hours { display: grid; align-content: start; justify-items: start; gap: s(3); padding: s(5); }
.hours { border-block-start: 1px solid var(--color-border); }
h2, h3, p, address { margin: 0; }
h2 { font: 700 clamp(1.375rem, 1rem + 1.6cqi, 2rem) / 1.15 var(--font-heading); }
h3 { font: 600 1rem / 1.3 var(--font-heading); }
address { font-style: normal; }
p { color: var(--color-text-muted); }
ul { display: flex; flex-wrap: wrap; gap: s(1) s(4); margin: 0; padding: 0; list-style: none; font-size: 0.9375rem; }
li ds-icon { display: inline-block; color: var(--color-success); vertical-align: -0.2em; }
${linked()}
@container (width >= 44rem) {
  article { grid-template-columns: 1fr 1fr; }
  .picture { grid-column: 1 / -1; aspect-ratio: 3; }
  .hours { border-block-start: 0; border-inline-start: 1px solid var(--color-border); }
}
@container (width >= 68rem) {
  article { grid-template-columns: 1.2fr 1fr auto; }
  .picture { grid-column: auto; aspect-ratio: auto; min-block-size: 24rem; }
  .words, .hours { padding: s(8) s(7); }
}`,
      },
    },
  };
});

export const PLACES = {
  'store-locator': storeLocator,
  'branch-card': branchCard,
};
