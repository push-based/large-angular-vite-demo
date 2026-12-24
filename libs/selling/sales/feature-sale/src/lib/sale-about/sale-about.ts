import { Component, computed, inject, input } from '@angular/core';
import { Actions } from '@marketplace/core/actions/util';
import {
  ChoicePipe,
  DatePipe,
  TextPipe,
} from '@marketplace/core/localization/ui';
import { Button } from '@marketplace/design-system/button';
import {
  ORDER_DELIVERY_MODE_OPTIONS,
  Order,
} from '@marketplace/entities/order/model';

/** Who bought it, where it goes, and what they asked for. */
@Component({
  selector: 'selling-sale-about',
  imports: [Button, ChoicePipe, DatePipe, TextPipe],
  template: `<h2>{{ 'Buyer' | text }}</h2>
    <dl>
      <div>
        <dt>{{ 'Name' | text }}</dt>
        <dd>{{ order().buyerName }}</dd>
      </div>
      <div>
        <dt>{{ 'Placed' | text }}</dt>
        <dd>{{ order().placedAt | date }}</dd>
      </div>
      <div>
        <dt>{{ 'Delivery' | text }}</dt>
        <dd>
          {{ order().deliveryMode | choice: modes }}
          @if (order().deliveryMode !== 'digital') {
            <small>{{ order().addressName }}</small>
          }
        </dd>
      </div>
    </dl>
    @if (order().note; as note) {
      <blockquote>
        <p>{{ note }}</p>
        <footer>{{ 'A wish of your buyer' | text }}</footer>
      </blockquote>
    }
    @if (canAsk()) {
      <button dsButton variant="secondary" type="button" (click)="ask()">
        {{ 'Write to {buyer}' | text: { buyer: order().buyerName } }}
      </button>
    }`,
  styles: `
    :host {
      display: grid;
      justify-items: start;
      gap: calc(var(--space) * 3);
    }
    h2,
    dl,
    dd,
    blockquote,
    p {
      margin: 0;
    }
    h2 {
      font: 600 1.25rem / 1.3 var(--font-heading);
    }
    dl {
      display: grid;
      gap: calc(var(--space) * 2);
    }
    dt,
    small,
    footer {
      color: var(--color-text-muted);
      font-size: 0.875rem;
    }
    small {
      display: block;
    }
    blockquote {
      padding-inline-start: calc(var(--space) * 4);
      border-inline-start: 3px solid var(--color-primary);
    }
  `,
})
export class SaleAbout {
  private readonly actions = inject(Actions);

  readonly order = input.required<Order>();

  protected readonly modes = ORDER_DELIVERY_MODE_OPTIONS;
  protected readonly canAsk = computed(() =>
    this.actions.isAvailable('message.start'),
  );

  protected ask(): void {
    const { id: orderId, buyerId: userId, lines } = this.order();
    const [first] = lines;
    void this.actions.run({
      name: 'message.start',
      params: { orderId, userId, ...(first && { listingId: first.listingId }) },
    });
  }
}
