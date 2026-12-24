import {
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
} from '@angular/core';

import { CardLink } from '@marketplace/design-system/card';
import { Listing, listingPrice } from '@marketplace/entities/listing/model';
import { MarketLink } from '@marketplace/core/navigation/ui';
import {
  OpenedHere,
  Opening,
} from '@marketplace/interactions/opening-a-listing';
import { Pointing } from '@marketplace/interactions/pointing-at-a-card';
import { PriceLabel } from '@marketplace/entities/price/ui';
import { ListingPicture } from '../listing-picture/listing-picture';
import { ListingTitlePipe } from '../listing-title-pipe';

/**
 * Only the picture, the name and the price, without a frame. The slot `actions`
 * is for a button on the picture.
 */
@Component({
  selector: 'entity-listing-minimal-card',
  imports: [
    CardLink,
    ListingPicture,
    ListingTitlePipe,
    MarketLink,
    Opening,
    PriceLabel,
  ],
  templateUrl: './listing-minimal-card.html',
  styleUrl: './listing-minimal-card.scss',
  hostDirectives: [Pointing],
})
export class ListingMinimalCard {
  protected readonly pointing = inject(Pointing, { self: true });

  readonly listing = input.required<Listing>();
  /** The page about it, within the market: `listing/details/listing-details/demo:12`. */
  readonly link = input<string>();
  /** Set it when `opened` is handled. Without it, a click always goes to the page. */
  readonly openHere = input(false, { transform: booleanAttribute });
  /** Somebody wants to see it here, the way the market chose. */
  readonly opened = output<OpenedHere>();

  protected readonly price = computed(() => listingPrice(this.listing()));
}
