import { Component, computed, inject } from '@angular/core';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import { injectWidget } from '@marketplace/core/widgets/util';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { LoadingState } from '@marketplace/design-system/skeleton';
import { ListingCollection } from '@marketplace/entities/listing/ui';
import { SellersStore } from '@marketplace/listing/sellers/data-access';
import {
  MoreFromThisSellerOptions,
  readMoreFromThisSellerOptions,
} from '../more-from-this-seller-options';

/** What else whoever sells this has to offer. */
@Component({
  selector: 'listing-more-from-this-seller-widget',
  imports: [
    EmptyState,
    ErrorMessage,
    ListingCollection,
    LoadingState,
    TextPipe,
  ],
  templateUrl: './more-from-this-seller-widget.html',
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
  `,
  host: {
    '[hidden]': `options.whenEmpty === 'hide' && (!subject || (listings.hasValue() && !others().length))`,
  },
})
export class MoreFromThisSellerWidget {
  private readonly widget = injectWidget<MoreFromThisSellerOptions>();
  protected readonly label = this.widget.label;
  private readonly store = inject(SellersStore);
  protected readonly offered = this.store.listing(() =>
    this.widget.context['sellerId']
      ? undefined
      : this.widget.context['listingId'],
  );
  private readonly sellerId = computed(
    () =>
      this.widget.context['sellerId'] ??
      (this.offered.hasValue() ? this.offered.value()?.sellerId : undefined),
  );
  protected readonly subject =
    this.widget.context['sellerId'] ?? this.widget.context['listingId'];
  protected readonly design = this.widget.design ?? 'rows';
  protected readonly options = readMoreFromThisSellerOptions(
    this.widget.options,
  );
  protected readonly listings = this.store.listings(() => {
    const sellerId = this.sellerId();
    return sellerId
      ? {
          sort: '-publishedAt',
          filters: { status: 'live', sellerId },
          pageSize: this.options.count + 1,
        }
      : undefined;
  });
  protected readonly others = computed(() =>
    (this.listings.hasValue() ? (this.listings.value()?.items ?? []) : [])
      .filter(({ id }) => id !== this.widget.context['listingId'])
      .slice(0, this.options.count),
  );
  protected readonly like = this.design === 'carousel' ? 'carousel' : 'rows';
}
