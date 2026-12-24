import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import { provideBrowserStorageFake } from '@marketplace/core/storage/testing';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import {
  ListingRepositoryFake,
  listingMother,
} from '@marketplace/entities/listing/testing';
import { BagStore } from '@marketplace/purchase/bag/data-access';
import { BagSeed, provideBagFakes } from '@marketplace/purchase/bag/testing';
import { BagSummaryWidget } from '../bag-summary-widget/bag-summary-widget';

const listings = [
  listingMother.build({
    id: 'demo:1',
    title: 'Road bike',
    price: { amount: 900, currency: 'EUR' },
    quantity: 3,
  }),
  listingMother.build({
    id: 'demo:2',
    title: 'Helmet',
    price: { amount: 80, currency: 'EUR' },
    quantity: 5,
  }),
];

describe(BagSummaryWidget, () => {
  it('adds up what is in it', async () => {
    mountBagSummary({ design: 'panel' });

    expect(await screen.findByText('€1,060')).toBeInstanceOf(HTMLElement);
  });

  it('adds up again when somebody takes something out', async () => {
    mountBagSummary({ design: 'panel' });

    await userEvent.click(
      await screen.findByRole('button', { name: 'Take Road bike out' }),
    );

    expect(await screen.findByText('€160')).toBeInstanceOf(HTMLElement);
    expect(TestBed.inject(BagStore).lines()).toEqual([
      { listingId: 'demo:2', quantity: 2 },
    ]);
  });

  it('has no way to pay where people are paying already', async () => {
    mountBagSummary({ design: 'panel', options: { button: '' } });

    await screen.findByText('€1,060');
    expect(screen.queryByRole('link', { name: 'Go to checkout' })).toBeNull();
  });

  it('slides in when somebody opens it', async () => {
    mountBagSummary({ design: 'drawer' });

    await userEvent.click(
      await screen.findByRole('button', { name: /Your bag/ }),
    );

    expect(
      await screen.findByRole('dialog', { name: 'Your bag' }),
    ).toBeInstanceOf(HTMLElement);
  });

  it('can be tried again when loading failed', async () => {
    const repository = mountBagSummary({ refusal: 503 });
    const again = await screen.findByRole('button', { name: 'Try again' });

    repository.refuse(undefined);
    await userEvent.click(again);

    await expect
      .poll(() => screen.queryByRole('button', { name: 'Try again' }))
      .toBeNull();
  });

  function mountBagSummary({
    seed = { listings },
    refusal,
    ...placed
  }: Partial<PlacedWidget> & {
    readonly seed?: BagSeed;
    readonly refusal?: number;
  } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget(placed),
        provideBagFakes(seed),
        provideRouter([{ path: '**', children: [] }]),
        provideBrowserStorageFake(),
      ],
    });
    const repository = TestBed.inject(ListingRepositoryFake);
    repository.refuse(refusal);
    const bag = TestBed.inject(BagStore);
    bag.add('demo:1');
    bag.add('demo:2', 2);
    TestBed.createComponent(BagSummaryWidget);
    return repository;
  }
});
