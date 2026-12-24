import { Component, inject, input, signal } from '@angular/core';
import { LoadFailure } from '@marketplace/core/errors/ui';
import { injectFormFlow } from '@marketplace/core/forms/data-access';
import { FormFlowView, FormSuccess } from '@marketplace/core/forms/ui';
import { PageHeading, PageLayout, Slot } from '@marketplace/core/layout/ui';
import { MoneyPipe, TextPipe } from '@marketplace/core/localization/ui';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { describePage } from '@marketplace/core/seo/data-access';
import { Button } from '@marketplace/design-system/button';
import { Image } from '@marketplace/design-system/image';
import { amountOnTheTable } from '@marketplace/entities/offer/model';
import { CheckoutStore } from '@marketplace/purchase/checkout/data-access';
import { STEPS } from '../checkout-steps';

/** A few short steps, and it is yours. */
@Component({
  selector: 'purchase-checkout-page',
  imports: [
    Button,
    FormFlowView,
    FormSuccess,
    Image,
    LoadFailure,
    MarketLink,
    MoneyPipe,
    PageHeading,
    PageLayout,
    Slot,
    TextPipe,
  ],
  templateUrl: './checkout-page.html',
  styles: `
    .agreed {
      display: grid;
      grid-template-columns: 4.5rem minmax(0, 1fr) auto;
      align-items: center;
      gap: calc(var(--space) * 4);
      margin-block: calc(var(--space) * 4);
      padding: calc(var(--space) * 3);
      border: 1px solid var(--color-success);
      border-radius: var(--radius);
      background: var(--color-surface);
    }
    ds-image {
      overflow: hidden;
      border-radius: calc(var(--radius) * 0.7);
    }
    p {
      display: grid;
      margin: 0;
    }
    p span,
    s {
      color: var(--color-text-muted);
      font-size: 0.875rem;
    }
    .price {
      text-align: end;
    }
    .price strong {
      font: 700 1.375rem / 1.2 var(--font-heading);
    }
  `,
})
export class CheckoutPage {
  private readonly store = inject(CheckoutStore);

  /** What it is about, from the address: `?orderId=demo:4`. */
  readonly orderId = input<string>();
  /** Or what two people agreed on: `?offerId=demo:7`. */
  readonly offerId = input<string>();

  protected readonly flow = injectFormFlow('purchase/checkout/checkout', STEPS);

  protected readonly offer = this.store.offer(
    () => this.offerId() || undefined,
  );
  protected readonly listing = this.store.listing(() =>
    this.offer.hasValue() ? this.offer.value()?.listingId : undefined,
  );
  protected readonly orderedId = signal<string | undefined>(undefined);
  protected readonly amount = amountOnTheTable;

  constructor() {
    describePage(() => ({
      title: 'Checkout',
      description: 'A few short steps, and it is yours.',
    }));
  }

  protected send(): Promise<boolean> {
    return this.flow.send(async () => {
      const offer = this.offer.hasValue() ? this.offer.value() : undefined;
      if (offer) this.orderedId.set((await this.store.payOffer(offer)).id);
      const about = this.orderedId() ?? this.orderId();
      await this.store.send('checkout', this.flow.answers(), about);
    });
  }
}
