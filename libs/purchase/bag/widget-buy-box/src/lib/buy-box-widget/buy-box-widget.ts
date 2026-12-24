import { Component, computed, inject } from '@angular/core';
import { Actions } from '@marketplace/core/actions/util';
import {
  PersonalStore,
  personalSetting,
  priceFor,
  readPriceTerms,
} from '@marketplace/core/configuration/util';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { MoneyPipe, TextPipe } from '@marketplace/core/localization/ui';
import { readFromPage, shareWithPage } from '@marketplace/core/page-state/util';
import { injectWidget } from '@marketplace/core/widgets/util';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { LoadingState } from '@marketplace/design-system/skeleton';
import {
  CHOSEN_QUANTITY,
  CHOSEN_VARIANT,
  ListingSaleMode,
  asVariant,
  atQuantity,
  chosenVariant,
  isListingAvailable,
} from '@marketplace/entities/listing/model';
import { SharedPictures } from '@marketplace/interactions/changing-page';
import { BagStore } from '@marketplace/purchase/bag/data-access';
import { BuyBoxOptions, readBuyBoxOptions } from '../buy-box-options';
import { BuyBoxStacked } from '../buy-box-stacked/buy-box-stacked';
import { BuyBoxStickyBar } from '../buy-box-sticky-bar/buy-box-sticky-bar';
import { BuyBoxWay } from '../buy-box-way';

/** Auctions have a box of their own. */
const WAYS: Readonly<Partial<Record<ListingSaleMode, BuyBoxWay>>> = {
  'fixed-price': 'buy',
  offers: 'buy',
  rental: 'ask',
  booking: 'ask',
  contact: 'ask',
};
const ACTIONS = { buy: 'bag.add', ask: 'message.start' } as const;

/**
 * What it costs, and the way to get it: into the bag, or in touch with the
 * seller.
 */
@Component({
  selector: 'purchase-buy-box-widget',
  imports: [
    BuyBoxStacked,
    BuyBoxStickyBar,
    EmptyState,
    ErrorMessage,
    LoadingState,
    MoneyPipe,
    TextPipe,
  ],
  templateUrl: './buy-box-widget.html',
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
  `,
  host: {
    '[hidden]': `options.whenEmpty === 'hide' && (!listingId || (listing.hasValue() && !way()))`,
  },
})
export class BuyBoxWidget {
  private readonly widget = injectWidget<BuyBoxOptions>();
  private readonly store = inject(BagStore);
  private readonly actions = inject(Actions);
  private readonly pictures = inject(SharedPictures);
  private readonly chosen = readFromPage(CHOSEN_VARIANT);
  protected readonly howMany = shareWithPage(CHOSEN_QUANTITY);
  private readonly terms = personalSetting(
    inject(PersonalStore),
    'prices',
    readPriceTerms,
  );
  protected readonly listingId = this.widget.context['listingId'];
  protected readonly design = this.widget.design ?? 'stacked';
  protected readonly options = readBuyBoxOptions(this.widget.options);
  protected readonly listing = this.store.listing(() => this.listingId);
  /** The large one in the gallery, if there is one. */
  protected readonly picture = computed(() =>
    this.listingId ? this.pictures.find(this.listingId) : undefined,
  );
  protected readonly variant = computed(() =>
    chosenVariant(
      this.listing.hasValue() ? this.listing.value() : undefined,
      this.chosen(),
    ),
  );
  /** With the price of the version somebody chose, and how many of it are left. */
  protected readonly version = computed(() => {
    const listing = this.listing.hasValue() ? this.listing.value() : undefined;
    return listing && asVariant(listing, this.variant());
  });
  /** Never more than there are: there may be fewer of another version. */
  protected readonly quantity = computed(() =>
    Math.max(1, Math.min(this.howMany() ?? 1, this.version()?.quantity ?? 1)),
  );
  /** With what each one costs for whoever takes that many. */
  protected readonly priced = computed(() => {
    const listing = this.listing.hasValue() ? this.listing.value() : undefined;
    return (
      listing && asVariant(atQuantity(listing, this.quantity()), this.variant())
    );
  });
  /** What their group pays, which the server takes off the order. */
  protected readonly ownPrice = computed(() => {
    const terms = this.terms();
    const price = this.priced()?.price;
    return terms.percentOff && price && this.way() === 'buy'
      ? { ...terms, price: priceFor(price, terms) }
      : undefined;
  });
  protected readonly isAvailable = computed(() => {
    const listing = this.version();
    return (
      listing !== undefined &&
      isListingAvailable(listing) &&
      this.variant()?.isAvailable !== false
    );
  });
  /** Undefined where this market has nobody to do it. */
  protected readonly way = computed((): BuyBoxWay | undefined => {
    const listing = this.listing.hasValue() ? this.listing.value() : undefined;
    const way = listing && WAYS[listing.saleMode];
    return way && this.actions.isAvailable(ACTIONS[way]) ? way : undefined;
  });

  protected async press(
    button: Pick<BuyBoxStacked, 'celebrate'>,
  ): Promise<void> {
    const listing = this.listing.value();
    const way = this.way();
    if (!listing || !way) return;
    const { id: listingId, sellerId } = listing;
    const variant = this.variant()?.id;
    const more: Record<string, string> =
      way === 'buy'
        ? { quantity: String(this.quantity()), ...(variant && { variant }) }
        : { sellerId };
    const before = this.store.count();
    await this.actions.run({
      name: ACTIONS[way],
      params: { listingId, ...more },
    });
    if (this.store.count() > before) button.celebrate();
  }
}
