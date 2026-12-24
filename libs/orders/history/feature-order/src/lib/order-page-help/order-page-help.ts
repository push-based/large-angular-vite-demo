import { Component, computed, inject, input } from '@angular/core';
import { Actions } from '@marketplace/core/actions/util';
import { TextPipe } from '@marketplace/core/localization/ui';
import { Modules } from '@marketplace/core/modules/util';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { Icon, IconName } from '@marketplace/design-system/icon';
import { List, ListItem, ListItemLink } from '@marketplace/design-system/list';
import {
  Order,
  canCancelOrder,
  canReturnOrder,
} from '@marketplace/entities/order/model';

interface Help {
  readonly module: string;
  readonly path: string;
  readonly label: string;
  readonly icon: IconName;
  readonly fits: (order: Order) => boolean;
}

const HELP: readonly Help[] = [
  {
    module: 'orders/cancellations',
    path: 'orders/cancellations',
    label: 'Cancel this order',
    icon: 'close',
    fits: canCancelOrder,
  },
  {
    module: 'orders/returns',
    path: 'orders/returns',
    label: 'Send something back',
    icon: 'returns',
    fits: (order) => canReturnOrder(order),
  },
  {
    module: 'orders/claims',
    path: 'orders/claims/open-a-claim',
    label: 'It is missing, broken or not what was promised',
    icon: 'warning',
    fits: ({ status }) => status === 'shipped' || status === 'delivered',
  },
  {
    module: 'orders/handover',
    path: 'orders/handover',
    label: 'Go through it together when you pick it up',
    icon: 'check',
    fits: ({ status, deliveryMode }) =>
      status === 'ready' && deliveryMode === 'pickup',
  },
  {
    module: 'orders/warranties',
    path: 'orders/warranties',
    label: 'See how long it is covered',
    icon: 'shield',
    fits: ({ status }) => status === 'delivered',
  },
  {
    module: 'orders/invoices',
    path: 'orders/invoices',
    label: 'Find the invoice',
    icon: 'receipt',
    fits: ({ status }) => status !== 'placed' && status !== 'cancelled',
  },
];

/** What somebody may need with this order now. What doesn’t fit isn’t there. */
@Component({
  selector: 'orders-order-page-help',
  imports: [Icon, List, ListItem, ListItemLink, MarketLink, TextPipe],
  template: `@if (help().length || canAsk()) {
    <h2>{{ 'Do you need anything?' | text }}</h2>
    <ds-list>
      @if (canAsk()) {
        <ds-list-item>
          <ds-icon slot="start" name="message" />
          <button dsListItemLink type="button" (click)="ask()">
            {{ 'Write to {seller}' | text: { seller: order().sellerName } }}
          </button>
        </ds-list-item>
      }
      @for (one of help(); track one.path) {
        <ds-list-item>
          <ds-icon slot="start" [name]="one.icon" />
          <a
            dsListItemLink
            [coreMarketLink]="one.path"
            [marketLinkParams]="{ orderId: order().id }"
            >{{ one.label | text }}</a
          >
        </ds-list-item>
      }
    </ds-list>
  }`,
  styles: `
    h2 {
      margin: 0 0 calc(var(--space) * 2);
      font: 600 1.25rem / 1.3 var(--font-heading);
    }
  `,
})
export class OrderPageHelp {
  private readonly actions = inject(Actions);
  private readonly modules = inject(Modules);

  readonly order = input.required<Order>();

  protected readonly help = computed(() =>
    HELP.filter(
      ({ module, fits }) => this.modules.isOn(module) && fits(this.order()),
    ),
  );
  protected readonly canAsk = computed(() =>
    this.actions.isAvailable('message.start'),
  );

  protected ask(): void {
    const { id: orderId, sellerId, lines } = this.order();
    const [first] = lines;
    void this.actions.run({
      name: 'message.start',
      params: {
        orderId,
        sellerId,
        ...(first && { listingId: first.listingId }),
      },
    });
  }
}
