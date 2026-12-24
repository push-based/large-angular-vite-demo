import { Component, input } from '@angular/core';
import { MediaImage } from '@marketplace/core/media/ui';
import { Picture } from '@marketplace/core/media/util';
import { SharedPicture } from '@marketplace/interactions/changing-page';

/**
 * The large picture in its place while the rest of the gallery loads, so the one
 * on the card somebody pressed has something to grow into.
 */
@Component({
  selector: 'listing-gallery-first',
  imports: [MediaImage, SharedPicture],
  template: `<core-media-image
    priority
    quick
    [interactionSharedPicture]="listingId()"
    [picture]="picture()"
    [ratio]="ratio()"
    [sizes]="{ phone: '100vw', desktop: '50vw' }"
  />`,
  styles: `
    :host {
      display: grid;
      gap: calc(var(--space) * 3);
    }
    core-media-image {
      border-radius: var(--radius-card, var(--radius));
    }
    @container (width >= 36rem) {
      :host {
        grid-template-columns: 5rem minmax(0, 1fr);
      }
      core-media-image {
        grid-column: 2;
      }
    }
  `,
})
export class GalleryFirst {
  readonly picture = input.required<Picture>();
  readonly ratio = input.required<string>();
  readonly listingId = input.required<string>();
}
