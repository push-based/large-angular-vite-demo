import { Component, computed, input, output, viewChild } from '@angular/core';
import { TextPipe } from '@marketplace/core/localization/ui';
import { Button } from '@marketplace/design-system/button';
import { Icon } from '@marketplace/design-system/icon';
import { Listing, listingPrice } from '@marketplace/entities/listing/model';
import { ListingTitlePipe } from '@marketplace/entities/listing/ui';
import { PriceLabel } from '@marketplace/entities/price/ui';
import { Adding } from '@marketplace/interactions/adding-to-the-bag';
import { BuyBoxOptions } from '../buy-box-options';
import { BuyBoxWay } from '../buy-box-way';

/**
 * One line with the name, the price and the button, for a bar that stays in
 * sight.
 */
@Component({
  selector: 'purchase-buy-box-sticky-bar',
  imports: [Adding, Button, Icon, ListingTitlePipe, PriceLabel, TextPipe],
  template: `<div class="words">
      <strong>{{ listing() | listingTitle }}</strong>
      <entity-price-label [price]="price()" />
    </div>
    @if (isAvailable()) {
      <button
        type="button"
        dsButton
        interactionAdding
        [picture]="picture()"
        (click)="pressed.emit()"
      >
        <ds-icon [name]="way() === 'buy' ? 'bag' : 'message'" />
        {{
          (way() === 'buy' ? options().button : 'Write to the seller') | text
        }}
      </button>
    } @else {
      <span role="status">{{
        'Somebody was quicker, this one is gone' | text
      }}</span>
    }`,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: calc(var(--space) * 2) calc(var(--space) * 5);
    }
    .words {
      flex: 1 1 10rem;
      min-inline-size: 0;
    }
    strong {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `,
})
export class BuyBoxStickyBar {
  readonly options = input.required<BuyBoxOptions>();
  readonly listing = input.required<Listing>();
  readonly way = input.required<BuyBoxWay | undefined>();
  readonly isAvailable = input.required<boolean>();
  /** What moves to the bag, where the market wants that. */
  readonly picture = input<HTMLElement>();
  readonly pressed = output<void>();

  private readonly adding = viewChild(Adding);

  protected readonly price = computed(() => listingPrice(this.listing()));

  /** Once it really is in the bag. */
  celebrate(): void {
    void this.adding()?.celebrate();
  }
}
