import { Component, input } from '@angular/core';
import { NumberPipe } from '@marketplace/core/localization/ui';
import { MediaImage } from '@marketplace/core/media/ui';
import { CardLink } from '@marketplace/design-system/card';
import { Image } from '@marketplace/design-system/image';
import { Collection } from '@marketplace/entities/collection/model';
import { MarketLink } from '@marketplace/core/navigation/ui';

import { CollectionTitlePipe } from '../collection-title-pipe';

/** A small square for a shelf or a dashboard: the picture with its name on it. */
@Component({
  selector: 'entity-collection-tile',
  imports: [
    CardLink,
    CollectionTitlePipe,
    Image,
    MarketLink,
    MediaImage,
    NumberPipe,
  ],
  templateUrl: './collection-tile.html',
  styleUrl: './collection-tile.scss',
  host: { '[class.cut-out]': 'collection().cover?.isCutOut' },
})
export class CollectionTile {
  readonly collection = input.required<Collection>();
  /** The page about it, within the market: `listing/details/listing-details/demo:12`. */
  readonly link = input<string>();
}
