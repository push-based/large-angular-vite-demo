import { TestBed } from '@angular/core/testing';
import { inputBinding, outputBinding } from '@angular/core';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import { provideMarket } from '@marketplace/core/configuration/testing';
import { Offer } from '@marketplace/entities/offer/model';
import { offerMother } from '@marketplace/entities/offer/testing';
import { OfferAnswer, OfferBubble } from './offer-bubble';

describe(OfferBubble, () => {
  it('lets the seller accept an offer', async () => {
    const { answers } = mountOffer({ status: 'open' }, SELLER);

    await userEvent.click(
      await screen.findByRole('button', { name: 'Accept' }),
    );

    expect(answers).toEqual([{ status: 'accepted' }]);
  });

  it('lets the seller ask for more, and starts halfway', async () => {
    const { answers } = mountOffer({ status: 'open' }, SELLER);

    await userEvent.click(
      await screen.findByRole('button', { name: 'Ask for more' }),
    );
    await userEvent.click(await screen.findByRole('button', { name: 'Send' }));

    expect(answers).toEqual([
      { status: 'countered', counterAmount: { amount: 90, currency: 'EUR' } },
    ]);
  });

  it('leaves the buyer waiting for an answer', async () => {
    mountOffer({ status: 'open' }, BUYER);

    await screen.findByText('Waiting for an answer');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('lets the buyer take what the seller asks for instead', async () => {
    const { answers } = mountOffer(
      { status: 'countered', counterAmount: { amount: 92, currency: 'EUR' } },
      BUYER,
    );
    await screen.findByText(/92/);

    await userEvent.click(screen.getByRole('button', { name: 'Accept' }));

    expect(answers).toEqual([{ status: 'accepted' }]);
    expect(screen.queryByRole('button', { name: 'Ask for more' })).toBeNull();
  });

  it('leads to paying once they agree', async () => {
    const { payments } = mountOffer({ status: 'accepted' }, BUYER);

    await userEvent.click(
      await screen.findByRole('button', { name: /Pay .*80/ }),
    );

    expect(payments).toHaveLength(1);
  });

  const BUYER = 'demo:1';
  const SELLER = 'demo:2';

  function mountOffer(changes: Partial<Offer>, ownId: string) {
    TestBed.configureTestingModule({
      providers: [provideMarket({ market: 'wheels' })],
    });
    const offer = offerMother.build({
      buyerId: BUYER,
      amount: { amount: 80, currency: 'EUR' },
      askingPrice: { amount: 100, currency: 'EUR' },
      counterAmount: undefined,
      ...changes,
    });
    const answers: OfferAnswer[] = [];
    const payments: unknown[] = [];
    TestBed.createComponent(OfferBubble, {
      bindings: [
        inputBinding('offer', () => offer),
        inputBinding('ownId', () => ownId),
        outputBinding<OfferAnswer>('answered', (one) => answers.push(one)),
        outputBinding('paid', (one) => payments.push(one)),
      ],
    });
    return { answers, payments };
  }
});
