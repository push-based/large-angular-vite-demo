import { Component, computed, inject } from '@angular/core';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import { injectWidget } from '@marketplace/core/widgets/util';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { LoadingState } from '@marketplace/design-system/skeleton';
import { SellersStore } from '@marketplace/listing/sellers/data-access';
import { SellerBadgesChips } from '../seller-badges-chips/seller-badges-chips';
import { SellerBadgesColumns } from '../seller-badges-columns/seller-badges-columns';
import {
  SellerBadgesOptions,
  readSellerBadgesOptions,
} from '../seller-badges-options';
import { SellerBadgesTag } from '../seller-badges-tag';

/** What somebody has shown to be true about themselves, in a few words. */
@Component({
  selector: 'listing-seller-badges-widget',
  imports: [
    EmptyState,
    ErrorMessage,
    LoadingState,
    SellerBadgesChips,
    SellerBadgesColumns,
    TextPipe,
  ],
  templateUrl: './seller-badges-widget.html',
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
    '[hidden]': `options.whenEmpty === 'hide' && (!subject || (seller.hasValue() && !tags().length))`,
  },
})
export class SellerBadgesWidget {
  private readonly widget = injectWidget<SellerBadgesOptions>();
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
  protected readonly design = this.widget.design ?? 'chips';
  protected readonly options = readSellerBadgesOptions(this.widget.options);
  protected readonly seller = this.store.one(() => this.sellerId());
  protected readonly tags = computed((): readonly SellerBadgesTag[] => {
    const seller = this.seller.hasValue() ? this.seller.value() : undefined;
    if (!seller) return [];
    return [
      { name: 'Papers checked by us', isTrue: seller.verified },
      { name: 'Answers within hours', isTrue: seller.answersWithin <= 12 },
      { name: 'Rated 4.5 or better', isTrue: seller.rating >= 4.5 },
      { name: 'More than 100 sales', isTrue: seller.sales > 100 },
    ].filter(({ isTrue }) => isTrue);
  });
}
