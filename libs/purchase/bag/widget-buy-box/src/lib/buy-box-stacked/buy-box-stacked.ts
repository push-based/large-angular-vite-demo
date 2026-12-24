import {
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { TextPipe } from '@marketplace/core/localization/ui';
import { Button } from '@marketplace/design-system/button';
import { Icon } from '@marketplace/design-system/icon';
import { NumberInput } from '@marketplace/design-system/number-input';
import { Listing, listingPrice } from '@marketplace/entities/listing/model';
import { ListingTitlePipe } from '@marketplace/entities/listing/ui';
import { PriceLabel } from '@marketplace/entities/price/ui';
import { Adding } from '@marketplace/interactions/adding-to-the-bag';
import { BuyBoxOptions } from '../buy-box-options';
import { BuyBoxWay } from '../buy-box-way';

const NEWS_LASTS = 7000;

/**
 * A box with the price, how many, and a wide button. Or plain: only the last
 * two, for a page that says the rest right above. In a bar at the bottom of the
 * window that becomes one line, with the name and the price again.
 */
@Component({
  selector: 'purchase-buy-box-stacked',
  imports: [
    Adding,
    Button,
    Icon,
    ListingTitlePipe,
    NumberInput,
    PriceLabel,
    TextPipe,
  ],
  templateUrl: './buy-box-stacked.html',
  styles: `
    :host {
      display: grid;
      gap: calc(var(--space) * 4);
      padding: calc(var(--space) * 5);
      border: 1px solid var(--color-border);
      border-radius: var(--radius);
      background: var(--color-surface);
    }
    :host(.plain) {
      display: var(--bar-row, grid);
      align-items: center;
      padding: 0;
      border: 0;
      background: none;
    }
    .words {
      display: var(--bar-only, none);
      flex: 1;
      min-inline-size: 0;
    }
    .words strong {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    :host(.plain) .go {
      flex: none;
      inline-size: auto;
    }
    .price {
      font-size: 1.5rem;
    }
    .many {
      display: var(--bar-rest, flex);
      flex-wrap: wrap;
      align-items: center;
      gap: calc(var(--space) * 3);
      color: var(--color-text-muted);
    }
    .note {
      display: var(--bar-rest, block);
    }
    .left {
      display: inline-grid;
      overflow: clip;
      font-variant-numeric: tabular-nums;
    }
    .left > span {
      grid-area: 1 / 1;
    }
    .few {
      color: var(--color-warning);
      font-weight: 600;
    }
    .sold {
      display: var(--bar-rest, flex);
      align-items: center;
      gap: calc(var(--space) * 1.5);
      color: var(--color-warning);
    }
    .comes {
      animation: comes calc(var(--motion) * 2) var(--ease-out);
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
    p {
      margin: 0;
      color: var(--color-text-muted);
      font-size: 0.875rem;
      text-wrap: pretty;
    }
  `,
  host: { '[class.plain]': 'plain()' },
})
export class BuyBoxStacked {
  readonly options = input.required<BuyBoxOptions>();
  readonly listing = input.required<Listing>();
  /** Of all versions together: choosing another one doesn't sell anything. */
  readonly inStock = input(0);
  readonly way = input.required<BuyBoxWay | undefined>();
  readonly isAvailable = input.required<boolean>();
  readonly quantity = input.required<number>();
  readonly plain = input(false);
  readonly changed = output<number>();
  /** What moves to the bag, where the market wants that. */
  readonly picture = input<HTMLElement>();
  readonly pressed = output<void>();

  private readonly adding = viewChild(Adding);

  protected readonly price = computed(() => listingPrice(this.listing()));

  /** For a moment, after somebody else was quicker. */
  protected readonly isJustSold = signal(false);

  constructor() {
    let before: number | undefined;
    effect((onCleanup) => {
      const left = this.inStock();
      const isFewer = before !== undefined && left < before;
      before = left;
      if (!isFewer) return;
      this.isJustSold.set(true);
      const ends = setTimeout(() => this.isJustSold.set(false), NEWS_LASTS);
      onCleanup(() => clearTimeout(ends));
    });
  }

  /** Once it really is in the bag. */
  celebrate(): void {
    void this.adding()?.celebrate();
  }
}
