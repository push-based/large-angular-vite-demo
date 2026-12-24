import { Component, input, output } from '@angular/core';
import { MoneyPipe, TextPipe } from '@marketplace/core/localization/ui';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { Button } from '@marketplace/design-system/button';
import { Link } from '@marketplace/design-system/link';
import { BagItem } from '@marketplace/purchase/bag/data-access';
import { Money } from '@marketplace/toolkit/money';
import { BagSummaryLines } from '../bag-summary-lines/bag-summary-lines';
import { BagSummaryOptions } from '../bag-summary-options';

/** Everything in a box, for the side of a page. */
@Component({
  selector: 'purchase-bag-summary-panel',
  imports: [BagSummaryLines, Button, Link, MarketLink, MoneyPipe, TextPipe],
  template: `<purchase-bag-summary-lines
      [items]="items()"
      (changed)="changed.emit($event)"
    />
    <p class="total">
      <span>{{ 'Together' | text }}</span>
      <strong>{{ total() | money }}</strong>
    </p>
    @if (options().button; as button) {
      <a dsButton size="large" wide coreMarketLink="purchase/checkout">{{
        button | text
      }}</a>
    }
    <a dsLink coreMarketLink="purchase/bag">{{
      'See the whole bag' | text
    }}</a>`,
  styles: `
    :host {
      display: grid;
      gap: calc(var(--space) * 4);
      padding: calc(var(--space) * 5);
      border: 1px solid var(--color-border);
      border-radius: var(--radius);
      background: var(--color-surface);
    }
    .total {
      display: flex;
      justify-content: space-between;
      margin: 0;
      font-size: 1.125rem;
    }
  `,
})
export class BagSummaryPanel {
  readonly options = input.required<BagSummaryOptions>();
  readonly items = input.required<readonly BagItem[]>();
  readonly total = input.required<Money | undefined>();
  readonly changed = output<{
    readonly id: string;
    readonly quantity: number;
  }>();
}
