import { Component, computed, inject } from '@angular/core';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import { shareWithPage } from '@marketplace/core/page-state/util';
import { injectWidget } from '@marketplace/core/widgets/util';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { LoadingState } from '@marketplace/design-system/skeleton';
import {
  CHOSEN_VARIANT,
  chosenVariant,
  listingVariants,
} from '@marketplace/entities/listing/model';
import { Picked } from '@marketplace/interactions/picking-a-variant';
import { VariantsStore } from '@marketplace/listing/variants/data-access';
import { VariantPickerButtons } from '../variant-picker-buttons/variant-picker-buttons';
import { VariantPickerImages } from '../variant-picker-images/variant-picker-images';
import { VariantPickerMatrix } from '../variant-picker-matrix/variant-picker-matrix';
import {
  VariantPickerOptions,
  readVariantPickerOptions,
} from '../variant-picker-options';
import { VariantPickerSwatches } from '../variant-picker-swatches/variant-picker-swatches';

/**
 * Sizes, colours and versions. The pictures, the price and the bag follow what
 * somebody picks, and so does a shared link.
 */
@Component({
  selector: 'listing-variant-picker-widget',
  imports: [
    EmptyState,
    ErrorMessage,
    LoadingState,
    TextPipe,
    VariantPickerButtons,
    VariantPickerImages,
    VariantPickerMatrix,
    VariantPickerSwatches,
  ],
  templateUrl: './variant-picker-widget.html',
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    h2 {
      margin: 0 0 calc(var(--space) * 4);
      font: 600 1.375rem / 1.3 var(--font-heading);
      text-wrap: balance;
    }
    .left {
      margin: calc(var(--space) * 2) 0 0;
      color: var(--color-text-muted);
    }
  `,
  host: {
    '[hidden]': `options.whenEmpty === 'hide' && (!listingId || (listing.hasValue() && !variants().length))`,
  },
})
export class VariantPickerWidget {
  private readonly widget = injectWidget<VariantPickerOptions>();
  protected readonly label = this.widget.label;
  private readonly store = inject(VariantsStore);
  protected readonly chosen = shareWithPage(CHOSEN_VARIANT);
  protected readonly listingId = this.widget.context['listingId'];
  protected readonly design = this.widget.design ?? 'swatches';
  protected readonly options = readVariantPickerOptions(this.widget.options);
  protected readonly listing = this.store.one(() => this.listingId);
  protected readonly variants = computed(() => {
    const listing = this.listing.hasValue() ? this.listing.value() : undefined;
    return listing ? listingVariants(listing) : [];
  });
  /** The same one the other widgets of the page show, also before anybody chose. */
  protected readonly variant = computed(() =>
    chosenVariant(
      this.listing.hasValue() ? this.listing.value() : undefined,
      this.chosen(),
    ),
  );
  protected readonly picked = computed(
    (): Picked => this.variant()?.options ?? {},
  );
}
