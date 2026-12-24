import {
  Component,
  booleanAttribute,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { TextPipe } from '@marketplace/core/localization/ui';
import {
  Picture,
  backdropOf,
  sizesOf,
  srcsetOf,
} from '@marketplace/core/media/util';
import { Badge } from '@marketplace/design-system/badge';
import { Image } from '@marketplace/design-system/image';
import { Listing } from '@marketplace/entities/listing/model';
import { SharedPicture } from '@marketplace/interactions/changing-page';

import { ListingLabel } from '../listing-label/listing-label';

/**
 * The first picture, with what people have to know before they open it. It can
 * turn over to the second one, and grow into the page of the listing.
 */
@Component({
  selector: 'entity-listing-picture',
  imports: [Badge, Image, ListingLabel, SharedPicture, TextPipe],
  templateUrl: './listing-picture.html',
  styleUrl: './listing-picture.scss',
})
export class ListingPicture {
  readonly listing = input.required<Listing>();

  readonly ratio = input('4 / 3');
  /** Without anything written on it. */
  readonly plain = input(false, { transform: booleanAttribute });
  /** Shows the second picture, where there is one. */
  readonly turned = input(false, { transform: booleanAttribute });
  readonly sizes = input(sizesOf({ phone: '50vw', desktop: '25vw' }));

  protected readonly first = computed(
    (): Picture | undefined => this.listing().pictures[0],
  );
  protected readonly backdrop = computed(() => {
    const picture = this.first();
    return picture && backdropOf(picture);
  });
  /** Nobody downloads the second one before somebody points at the card. */
  private readonly wasTurned = linkedSignal<boolean, boolean>({
    source: this.turned,
    computation: (turned, before) => turned || Boolean(before?.value),
  });
  protected readonly second = computed(() =>
    this.wasTurned() ? this.listing().pictures[1] : undefined,
  );

  protected srcsetOf(picture: Picture | undefined): string | undefined {
    return picture && srcsetOf(picture);
  }
}
