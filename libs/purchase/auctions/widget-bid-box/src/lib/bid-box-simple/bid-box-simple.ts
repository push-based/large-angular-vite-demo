import { Component, input, output } from '@angular/core';
import { Bid } from '@marketplace/entities/bid/model';
import { Money } from '@marketplace/toolkit/money';
import { BidBoxForm } from '../bid-box-form/bid-box-form';
import { BidBoxPrice } from '../bid-box-price/bid-box-price';

/** What it stands at, and one field. */
@Component({
  selector: 'purchase-bid-box-simple',
  imports: [BidBoxForm, BidBoxPrice],
  template: `<purchase-bid-box-price [current]="current()" [count]="count()" />
    <purchase-bid-box-form
      [least]="least()"
      [busy]="busy()"
      submitLabel="Place your bid"
      (placed)="placed.emit($event)"
    />`,
  styles: `
    :host {
      display: grid;
      gap: calc(var(--space) * 4);
      padding: calc(var(--space) * 5);
      border: 1px solid var(--color-border);
      border-radius: var(--radius);
      background: var(--color-surface);
    }
  `,
})
export class BidBoxSimple {
  readonly current = input.required<Money>();
  readonly least = input.required<Money>();
  readonly count = input.required<number>();
  readonly bids = input.required<readonly Bid[]>();
  readonly busy = input.required<boolean>();
  readonly placed = output<number>();
}
