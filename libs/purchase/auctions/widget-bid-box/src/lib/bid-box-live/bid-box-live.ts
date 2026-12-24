import {
  Component,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { MoneyPipe, TextPipe } from '@marketplace/core/localization/ui';
import { Texts } from '@marketplace/core/localization/util';
import { Avatar } from '@marketplace/design-system/avatar';
import { Button } from '@marketplace/design-system/button';
import { Bid, lowestNextBid } from '@marketplace/entities/bid/model';
import { relativeTime } from '@marketplace/toolkit/dates';
import { Money } from '@marketplace/toolkit/money';
import { BidBoxPrice } from '../bid-box-price/bid-box-price';

/** The latest bids, and buttons to be quick, for when many bid at once. */
@Component({
  selector: 'purchase-bid-box-live',
  imports: [Avatar, BidBoxPrice, Button, MoneyPipe, TextPipe],
  templateUrl: './bid-box-live.html',
  styleUrl: './bid-box-live.scss',
})
export class BidBoxLive {
  readonly current = input.required<Money>();
  readonly least = input.required<Money>();
  readonly count = input.required<number>();
  readonly bids = input.required<readonly Bid[]>();
  /** Whoever looks at it, to find themselves in the list. */
  readonly ownId = input<string>();
  readonly busy = input.required<boolean>();
  readonly placed = output<number>();

  private readonly texts = inject(Texts);
  /** What is there from the start doesn't come in. */
  protected readonly isShown = signal(false);

  constructor() {
    afterNextRender(() => this.isShown.set(true));
  }

  /** The lowest one that counts, and two steps more. */
  protected readonly quick = computed(() => {
    const first = this.least();
    const second = lowestNextBid(first);
    return [first, second, lowestNextBid(second)];
  });

  /** The bids load again with every new one, so it doesn't need a clock. */
  protected ago(placedAt: string): string {
    const { value, unit } = relativeTime(new Date(placedAt), new Date());
    return new Intl.RelativeTimeFormat(this.texts.language(), {
      numeric: 'auto',
    }).format(unit === 'second' ? 0 : value, unit);
  }
}
