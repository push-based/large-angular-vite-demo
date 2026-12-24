import { Component, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import {
  ActionsFake,
  provideActionsFake,
} from '@marketplace/core/actions/testing';
import {
  MarketStore,
  PersonalStore,
  mergeConfiguration,
} from '@marketplace/core/configuration/util';
import { PageState } from '@marketplace/core/page-state/util';
import {
  RealtimeFake,
  provideRealtimeFake,
} from '@marketplace/core/realtime/testing';
import { provideBrowserStorageFake } from '@marketplace/core/storage/testing';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import { CHOSEN_VARIANT } from '@marketplace/entities/listing/model';
import {
  ListingRepositoryFake,
  listingMother,
} from '@marketplace/entities/listing/testing';
import { BagTarget } from '@marketplace/interactions/adding-to-the-bag';
import { SharedPicture } from '@marketplace/interactions/changing-page';
import { BagStore } from '@marketplace/purchase/bag/data-access';
import { BagSeed, provideBagFakes } from '@marketplace/purchase/bag/testing';
import { BuyBoxWidget } from '../buy-box-widget/buy-box-widget';

const listing = listingMother.build({
  id: 'demo:1',
  title: 'Road bike',
  status: 'live',
  saleMode: 'fixed-price',
  quantity: 3,
  price: { amount: 900, currency: 'EUR' },
});

describe(BuyBoxWidget, () => {
  it('puts as many in the bag as somebody wants', async () => {
    mountBuyBox({ design: 'stacked' });

    await userEvent.click(
      await screen.findByRole('button', { name: 'One more' }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Put it in the bag' }),
    );

    expect(TestBed.inject(ActionsFake).ran()).toEqual([
      { name: 'bag.add', params: { listingId: 'demo:1', quantity: '2' } },
    ]);
  });

  it('says so when somebody else was quicker', async () => {
    mountBuyBox({ design: 'stacked' });
    await screen.findByText('3 left');

    TestBed.inject(ListingRepositoryFake).setListings([
      { ...listing, quantity: 2 },
    ]);
    TestBed.inject(RealtimeFake).emit('changed', {
      kind: 'listing',
      id: 'demo:1',
    });

    expect(await screen.findByText('Somebody just bought one')).toBeInstanceOf(
      HTMLElement,
    );
    expect(screen.getByText('2 left')).toBeInstanceOf(HTMLElement);
  });

  it('shows the price of the person’s group', async () => {
    mountBuyBox({ design: 'stacked' });
    TestBed.inject(PersonalStore).use({
      market: {},
      groups: [
        {
          id: 'trade',
          label: 'Trade',
          values: { prices: { percentOff: 10, label: 'Trade price' } },
        },
      ],
      person: {},
    });

    expect(await screen.findByText('€810')).toBeInstanceOf(HTMLElement);
    expect(screen.getByText(/Trade price/)).toBeTruthy();
  });

  it('asks less for each where somebody takes more', async () => {
    const attributes = { 'price-steps': ['2 | 850'] };
    mountBuyBox({
      design: 'stacked',
      seed: { listings: [{ ...listing, attributes }] },
    });
    await screen.findByText('€900');

    await userEvent.click(screen.getByRole('button', { name: 'One more' }));

    expect(await screen.findByText('€850')).toBeInstanceOf(HTMLElement);
  });

  it('sells the version somebody chose elsewhere on the page', async () => {
    const attributes = {
      variants: ['Size=M | 3 | | 900', 'Size=L | 2 | | 950'],
    };
    mountBuyBox({
      design: 'stacked',
      seed: { listings: [{ ...listing, attributes }] },
    });
    await screen.findByText('€900');

    TestBed.inject(PageState).set(CHOSEN_VARIANT, { Size: 'L' });
    expect(await screen.findByText('€950')).toBeInstanceOf(HTMLElement);
    await userEvent.click(
      screen.getByRole('button', { name: 'Put it in the bag' }),
    );

    expect(TestBed.inject(ActionsFake).ran()).toEqual([
      {
        name: 'bag.add',
        params: { listingId: 'demo:1', quantity: '1', variant: 'l' },
      },
    ]);
  });

  it('gets people in touch where there is no price to pay right away', async () => {
    mountBuyBox({
      seed: {
        listings: [{ ...listing, saleMode: 'contact', sellerId: 'demo:7' }],
      },
    });

    await userEvent.click(
      await screen.findByRole('button', { name: 'Write to the seller' }),
    );

    expect(TestBed.inject(ActionsFake).ran()).toEqual([
      {
        name: 'message.start',
        params: { listingId: 'demo:1', sellerId: 'demo:7' },
      },
    ]);
  });

  it('says when somebody else was quicker', async () => {
    mountBuyBox({ seed: { listings: [{ ...listing, status: 'sold' }] } });

    expect(
      await screen.findByText('Somebody was quicker, this one is gone'),
    ).toBeInstanceOf(HTMLElement);
    expect(
      screen.queryByRole('button', { name: 'Put it in the bag' }),
    ).toBeNull();
  });

  it('leaves auctions to the box for bids', async () => {
    mountBuyBox({ seed: { listings: [{ ...listing, saleMode: 'auction' }] } });

    const words = await screen.findByText('This one is sold in another way');
    await expect
      .poll(() => words.closest('[hidden]'))
      .toBeInstanceOf(HTMLElement);
  });

  it('needs a page that is about one', async () => {
    mountBuyBox({ context: {} });

    expect(
      await screen.findByText('Open a listing to see this'),
    ).toBeInstanceOf(HTMLElement);
  });

  it('can be tried again when loading failed', async () => {
    const repository = mountBuyBox({ refusal: 503 });
    const again = await screen.findByRole('button', { name: 'Try again' });

    repository.refuse(undefined);
    await userEvent.click(again);

    await expect
      .poll(() => screen.queryByRole('button', { name: 'Try again' }))
      .toBeNull();
  });

  it.each(['stacked', 'sticky-bar', 'plain'])(
    'says what matters as “%s”',
    async (design) => {
      mountBuyBox({ design });

      expect(
        (await screen.findAllByRole('button', { name: 'Put it in the bag' }))
          .length,
      ).toBeGreaterThan(0);
    },
  );

  it('sends the picture to the bag, where the market wants that', async () => {
    const flown = stubFlying();
    mountBuyBox({ design: 'plain', page: Page });
    TestBed.inject(MarketStore).use(
      mergeConfiguration({
        interactions: { 'adding-to-the-bag': 'fly-to-the-bag' },
      }),
    );
    vi.spyOn(TestBed.inject(ActionsFake), 'run').mockImplementation(async () =>
      TestBed.inject(BagStore).add('demo:1'),
    );

    await userEvent.click(
      await screen.findByRole('button', { name: 'Put it in the bag' }),
    );

    await expect.poll(flown).toEqual(['Side of the bike']);
  });

  /** jsdom has no layout and no animations. */
  function stubFlying() {
    const flown: (string | null)[] = [];
    const { getBoundingClientRect, animate } = HTMLElement.prototype;
    HTMLElement.prototype.getBoundingClientRect = () =>
      ({ x: 10, y: 10, width: 50, height: 50 }) as DOMRect;
    HTMLElement.prototype.animate = function (this: HTMLElement) {
      flown.push(this.getAttribute('alt'));
      return { finished: Promise.resolve() } as unknown as Animation;
    };
    onTestFinished(() => {
      Object.assign(HTMLElement.prototype, { getBoundingClientRect, animate });
    });
    return () => flown;
  }

  function mountBuyBox({
    seed = { listings: [listing] },
    refusal,
    page = BuyBoxWidget,
    ...placed
  }: Partial<PlacedWidget> & {
    readonly page?: Type<unknown>;
    readonly seed?: BagSeed;
    readonly refusal?: number;
  } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget({ context: { listingId: 'demo:1' }, ...placed }),
        provideBagFakes(seed),
        provideRouter([{ path: '**', children: [] }]),
        provideBrowserStorageFake(),
        provideActionsFake(),
        provideRealtimeFake(),
      ],
    });
    const repository = TestBed.inject(ListingRepositoryFake);
    repository.refuse(refusal);
    TestBed.createComponent(page);
    return repository;
  }
});

/** With what the page and its header have around it. */
@Component({
  selector: 'purchase-page',
  imports: [BagTarget, BuyBoxWidget, SharedPicture],
  template: `<img interactionSharedPicture="demo:1" alt="Side of the bike" />
    <span interactionBagTarget>Bag</span>
    <purchase-buy-box-widget />`,
})
class Page {}
