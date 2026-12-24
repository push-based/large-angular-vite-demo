import { Component, computed, inject, signal } from '@angular/core';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import { readFromPage } from '@marketplace/core/page-state/util';
import { injectWidget } from '@marketplace/core/widgets/util';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { Lightbox } from '@marketplace/design-system/lightbox';
import { LoadingState } from '@marketplace/design-system/skeleton';
import {
  CHOSEN_VARIANT,
  asVariant,
  chosenVariant,
} from '@marketplace/entities/listing/model';
import { SharedPictures } from '@marketplace/interactions/changing-page';
import { DetailsStore } from '@marketplace/listing/details/data-access';
import { GalleryFirst } from '../gallery-first/gallery-first';
import { GalleryFullBleed } from '../gallery-full-bleed/gallery-full-bleed';
import { GalleryGrid } from '../gallery-grid/gallery-grid';
import { GalleryOptions, readGalleryOptions } from '../gallery-options';
import { GalleryScroller } from '../gallery-scroller/gallery-scroller';
import { GalleryThumbnailsBeside } from '../gallery-thumbnails-beside/gallery-thumbnails-beside';

/** The pictures of a listing, and all of them in full screen. */
@Component({
  selector: 'listing-gallery-widget',
  imports: [
    EmptyState,
    ErrorMessage,
    GalleryFirst,
    GalleryFullBleed,
    GalleryGrid,
    GalleryScroller,
    GalleryThumbnailsBeside,
    Lightbox,
    LoadingState,
    TextPipe,
  ],
  templateUrl: './gallery-widget.html',
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
  `,
  host: {
    '[hidden]': `options.whenEmpty === 'hide' && (!listingId || (listing.hasValue() && !listing.value().pictures.length))`,
  },
})
export class GalleryWidget {
  private readonly widget = injectWidget<GalleryOptions>();
  private readonly store = inject(DetailsStore);
  private readonly chosen = readFromPage(CHOSEN_VARIANT);
  protected readonly listingId = this.widget.context['listingId'];
  protected readonly design = this.widget.design ?? 'thumbnails-beside';
  protected readonly options = readGalleryOptions(this.widget.options);
  protected readonly listing = this.store.one(() => this.listingId);
  /** The rest of the gallery comes once the picture from the card has landed. */
  protected readonly pictureMoves = inject(SharedPictures).isMoving;
  protected readonly isOpen = signal(false);
  protected readonly index = signal(0);
  /** What somebody chose comes first. */
  protected readonly pictures = computed(() => {
    const listing = this.listing.hasValue() ? this.listing.value() : undefined;
    return listing
      ? asVariant(listing, chosenVariant(listing, this.chosen())).pictures
      : [];
  });

  protected open(index: number): void {
    this.index.set(index);
    this.isOpen.set(true);
  }
}
