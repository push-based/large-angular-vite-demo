import { Component, input } from '@angular/core';
import { NumberPipe } from '@marketplace/core/localization/ui';
import { MediaImage } from '@marketplace/core/media/ui';
import { CardLink } from '@marketplace/design-system/card';
import { Image } from '@marketplace/design-system/image';
import { Category } from '@marketplace/entities/category/model';
import { MarketLink } from '@marketplace/core/navigation/ui';

import { CategoryTitlePipe } from '../category-title-pipe';

/** A small square for a shelf or a dashboard: the picture with its name on it. */
@Component({
  selector: 'entity-category-tile',
  imports: [
    CardLink,
    CategoryTitlePipe,
    Image,
    MarketLink,
    MediaImage,
    NumberPipe,
  ],
  templateUrl: './category-tile.html',
  styleUrl: './category-tile.scss',
  host: { '[class.cut-out]': 'category().picture?.isCutOut' },
})
export class CategoryTile {
  readonly category = input.required<Category>();
  /** The page about it, within the market: `listing/details/listing-details/demo:12`. */
  readonly link = input<string>();
}
