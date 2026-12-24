import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import {
  ActionsFake,
  provideActionsFake,
} from '@marketplace/core/actions/testing';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import {
  ListingRepositoryFake,
  listingMother,
} from '@marketplace/entities/listing/testing';
import {
  OffersSeed,
  provideOffersFakes,
} from '@marketplace/purchase/offers/testing';
import { OfferButtonWidget } from '../offer-button-widget/offer-button-widget';

const listing = listingMother.build({
  id: 'demo:1',
  status: 'live',
  saleMode: 'offers',
});

describe(OfferButtonWidget, () => {
  it('hands over what the page is about', async () => {
    mountOfferButton();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Make an offer' }),
    );

    await expect
      .poll(() => TestBed.inject(ActionsFake).ran())
      .toEqual([{ name: 'offer.start', params: { listingId: 'demo:1' } }]);
  });

  it('isn’t there when nobody can do it', async () => {
    mountOfferButton();
    await screen.findByRole('button', { name: 'Make an offer' });

    TestBed.inject(ActionsFake).setUnavailable('offer.start');

    await expect.poll(() => screen.queryByRole('button')).toBeNull();
  });

  it('isn’t there where the price is fixed', async () => {
    mountOfferButton({
      seed: { listings: [{ ...listing, saleMode: 'fixed-price' }] },
    });
    const repository = TestBed.inject(ListingRepositoryFake);

    await expect.poll(() => repository.getListings()).toHaveLength(1);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('needs a page that is about one', async () => {
    mountOfferButton({ context: {} });

    expect(
      await screen.findByText('Open a listing to see this'),
    ).toBeInstanceOf(HTMLElement);
  });

  it('says what matters', async () => {
    mountOfferButton();

    expect(
      (await screen.findAllByRole('button', { name: 'Make an offer' })).length,
    ).toBeGreaterThan(0);
  });

  it('steps back where another button is the first choice', async () => {
    mountOfferButton({ options: { look: 'quiet' } });

    const button = await screen.findByRole('button', { name: 'Make an offer' });

    expect(button.dataset['variant']).toBe('secondary');
  });

  function mountOfferButton({
    seed = { listings: [listing] },
    ...placed
  }: Partial<PlacedWidget> & { readonly seed?: OffersSeed } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget({ context: { listingId: 'demo:1' }, ...placed }),
        provideOffersFakes(seed),
        provideRouter([{ path: '**', children: [] }]),
        provideActionsFake(),
      ],
    });
    TestBed.createComponent(OfferButtonWidget);
  }
});
