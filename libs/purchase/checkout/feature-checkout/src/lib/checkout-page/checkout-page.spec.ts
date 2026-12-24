import { inputBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import {
  ApiClientFake,
  provideApiClientFake,
} from '@marketplace/core/api/testing';
import { fillInForm } from '@marketplace/core/forms/testing';
import { Offer } from '@marketplace/entities/offer/model';
import { offerMother } from '@marketplace/entities/offer/testing';
import { OrderRepositoryFake } from '@marketplace/entities/order/testing';
import { provideCheckoutFakes } from '@marketplace/purchase/checkout/testing';
import { CheckoutPage } from '../checkout-page/checkout-page';

describe(CheckoutPage, () => {
  it('goes through the steps, looks back and sends it', async () => {
    const api = openPage();
    await fillInEverything();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Pay now' }),
    );

    expect(
      await screen.findByText(
        'Thank you. Your order is in, and the seller knows.',
      ),
    ).toBeInstanceOf(HTMLElement);
    expect(api.writes).toMatchObject([
      { body: { kind: 'purchase/checkout/checkout', about: 'demo:4' } },
    ]);
  });

  it('orders what two people agreed on, for that price', async () => {
    openPage({
      id: 'demo:7',
      status: 'accepted',
      listingName: 'Comet 3',
      amount: { amount: 80, currency: 'EUR' },
      counterAmount: { amount: 92, currency: 'EUR' },
      askingPrice: { amount: 100, currency: 'EUR' },
    });
    await screen.findByText('Comet 3');
    expect(screen.getByText(/92/)).toBeInstanceOf(HTMLElement);

    await fillInEverything();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Pay now' }),
    );

    expect(
      await screen.findByRole('link', { name: 'See your order' }),
    ).toBeInstanceOf(HTMLElement);
    expect(TestBed.inject(OrderRepositoryFake).getOrders()[0]).toMatchObject({
      lines: [{ listingName: 'Comet 3', quantity: 1, price: { amount: 92 } }],
    });
  });

  it('asks for what is missing', async () => {
    const api = openPage();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Continue' }),
    );

    expect((await screen.findAllByText('Fill this in')).length).toBeGreaterThan(
      0,
    );
    expect(api.writes).toEqual([]);
  });

  it('goes back from the review to a step', async () => {
    openPage();
    await fillInEverything();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Change Address' }),
    );

    await expect
      .poll(() => screen.queryByRole('button', { name: 'Change Address' }))
      .toBeNull();
    expect(screen.getByRole('heading', { name: 'Address' })).toBeInstanceOf(
      HTMLElement,
    );
  });

  it('keeps the answers when sending fails', async () => {
    const api = openPage();
    api.fail('POST', 'markets/wheels/requests', 503);
    await fillInEverything();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Pay now' }),
    );

    expect(
      await screen.findByText(
        'That didn’t work. Your answers are still here, so try it again.',
      ),
    ).toBeInstanceOf(HTMLElement);
  });

  async function fillInEverything() {
    await screen.findByRole('heading', { name: 'Address' });
    await fillInForm({
      'Full name': 'Harbour',
      'Street and number': 'Harbour',
      'Postal code': 'Harbour',
      City: 'Harbour',
    });
    await goOn();
    await screen.findByRole('heading', { name: 'Delivery' });
    await fillInForm({ 'How should it come?': 'Parcel' });
    await goOn();
    await screen.findByRole('heading', { name: 'Payment' });
    await fillInForm({
      'How do you want to pay?': 'Card',
      'I agree to the terms': true,
    });
    await goOn();
  }

  const goOn = async () =>
    userEvent.click(await screen.findByRole('button', { name: 'Continue' }));

  function openPage(offer?: Partial<Offer>) {
    TestBed.configureTestingModule({
      providers: [
        provideCheckoutFakes(offer && { offers: [offerMother.build(offer)] }),
        provideApiClientFake(),
        provideRouter([]),
      ],
    });
    const api = TestBed.inject(ApiClientFake);
    TestBed.createComponent(CheckoutPage, {
      bindings: [
        offer
          ? inputBinding('offerId', () => offer.id)
          : inputBinding('orderId', () => 'demo:4'),
      ],
    });
    return api;
  }
});
