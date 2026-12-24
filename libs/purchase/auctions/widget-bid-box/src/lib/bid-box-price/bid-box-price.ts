import { Component, input } from '@angular/core';
import { MoneyPipe, TextPipe } from '@marketplace/core/localization/ui';
import { Money } from '@marketplace/toolkit/money';

/** What it stands at. A new bid pushes the old amount out of the way. */
@Component({
  selector: 'purchase-bid-box-price',
  imports: [MoneyPipe, TextPipe],
  template: `<span>{{ (count() ? 'Highest bid' : 'Starts at') | text }}</span>
    <span class="amount">
      @for (one of [current()]; track one.amount) {
        <strong animate.enter="comes" animate.leave="goes">{{
          one | money
        }}</strong>
      }
    </span>
    <small>{{ '{count} bids' | text: { count: count() } }}</small>`,
  styles: `
    :host {
      display: block;
    }
    span,
    small {
      color: var(--color-text-muted);
    }
    .amount {
      display: grid;
      overflow: clip;
      overflow-clip-margin: 4px;
    }
    strong {
      grid-area: 1 / 1;
      justify-self: start;
      color: var(--color-text);
      font: 700 2rem / 1.2 var(--font-heading);
      font-variant-numeric: tabular-nums;
    }
    .comes {
      animation:
        comes calc(var(--motion) * 2) var(--ease-out),
        glows calc(var(--motion) * 8) ease-out;
    }
    .goes {
      animation: goes calc(var(--motion) * 1.5) var(--ease-out) forwards;
    }
    @keyframes comes {
      from {
        opacity: 0;
        translate: 0 90%;
      }
    }
    @keyframes goes {
      to {
        opacity: 0;
        translate: 0 -90%;
      }
    }
    @keyframes glows {
      from,
      40% {
        color: var(--color-success);
      }
    }
  `,
})
export class BidBoxPrice {
  readonly current = input.required<Money>();
  readonly count = input.required<number>();
}
