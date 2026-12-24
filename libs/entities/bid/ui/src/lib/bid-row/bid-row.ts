import { Component, input } from '@angular/core';
import {
  AgoPipe,
  DatePipe,
  MoneyPipe,
  TextPipe,
} from '@marketplace/core/localization/ui';
import { CardLink } from '@marketplace/design-system/card';
import { Icon } from '@marketplace/design-system/icon';
import { Bid } from '@marketplace/entities/bid/model';
import { MarketLink } from '@marketplace/core/navigation/ui';

import { BidLabel } from '../bid-label/bid-label';
import { BidTitlePipe } from '../bid-title-pipe';

/** One line in a list. Facts leave from the right when there is less room. */
@Component({
  selector: 'entity-bid-row',
  imports: [
    AgoPipe,
    BidLabel,
    BidTitlePipe,
    CardLink,
    DatePipe,
    Icon,
    MarketLink,
    MoneyPipe,
    TextPipe,
  ],
  templateUrl: './bid-row.html',
  styleUrl: './bid-row.scss',
})
export class BidRow {
  readonly bid = input.required<Bid>();
  /** The page about it, within the market: `listing/details/listing-details/demo:12`. */
  readonly link = input<string>();
}
