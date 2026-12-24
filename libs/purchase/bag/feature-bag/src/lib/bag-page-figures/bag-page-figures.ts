import { Component, computed, input } from '@angular/core';
import { MoneyPipe, TextPipe } from '@marketplace/core/localization/ui';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { Button } from '@marketplace/design-system/button';
import { Card } from '@marketplace/design-system/card';
import { BagItem, bagTotal } from '@marketplace/purchase/bag/data-access';

/** What it costs together, and the way to pay. */
@Component({
  selector: 'purchase-bag-page-figures',
  imports: [Button, Card, MarketLink, MoneyPipe, TextPipe],
  template: `<ds-card>
    <h2>{{ 'Your order' | text }}</h2>
    <dl>
      <dt>
        {{
          (count() === 1 ? 'One thing' : '{count} things')
            | text: { count: count() }
        }}
      </dt>
      <dd>{{ total() | money }}</dd>
    </dl>
    <p>{{ 'Delivery is worked out in the next step.' | text }}</p>
    <a dsButton wide size="large" coreMarketLink="purchase/checkout">{{
      'Go to checkout' | text
    }}</a>
  </ds-card>`,
  styles: `
    h2 {
      margin: 0 0 calc(var(--space) * 4);
      font-family: var(--font-heading);
      font-size: 1.25rem;
    }
    dl {
      display: flex;
      justify-content: space-between;
      margin: 0;
    }
    dd {
      margin: 0;
      font-weight: 700;
      font-size: 1.25rem;
    }
    p {
      color: var(--color-text-muted);
      font-size: 0.875rem;
    }
  `,
})
export class BagPageFigures {
  readonly items = input.required<readonly BagItem[]>();

  protected readonly total = computed(() => bagTotal(this.items()));
  protected readonly count = computed(() =>
    this.items().reduce((sum, { quantity }) => sum + quantity, 0),
  );
}
