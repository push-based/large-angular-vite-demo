import { Component, booleanAttribute, input, output } from '@angular/core';
import {
  DatePipe,
  MoneyPipe,
  NumberPipe,
  TextPipe,
} from '@marketplace/core/localization/ui';
import { CardLink } from '@marketplace/design-system/card';
import { Image } from '@marketplace/design-system/image';
import { Listing } from '@marketplace/entities/listing/model';
import { MarketLink } from '@marketplace/core/navigation/ui';
import {
  OpenedHere,
  Opening,
} from '@marketplace/interactions/opening-a-listing';

import { ListingLabel } from '../listing-label/listing-label';
import { ListingTitlePipe } from '../listing-title-pipe';

/** One line in a list. Facts leave from the right when there is less room. */
@Component({
  selector: 'entity-listing-row',
  imports: [
    CardLink,
    DatePipe,
    Image,
    ListingLabel,
    ListingTitlePipe,
    MarketLink,
    MoneyPipe,
    NumberPipe,
    Opening,
    TextPipe,
  ],
  templateUrl: './listing-row.html',
  styleUrl: './listing-row.scss',
})
export class ListingRow {
  readonly listing = input.required<Listing>();
  /** The page about it, within the market: `listing/details/listing-details/demo:12`. */
  readonly link = input<string>();
  /** Only what it is, from whom, and the price. */
  readonly brief = input(false, { transform: booleanAttribute });
  /** Set it when `opened` is handled. Without it, a click always goes to the page. */
  readonly openHere = input(false, { transform: booleanAttribute });
  /** Somebody wants to see it here, the way the market chose. */
  readonly opened = output<OpenedHere>();
}
