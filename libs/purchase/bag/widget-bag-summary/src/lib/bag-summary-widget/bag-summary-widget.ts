import { Component, computed, inject } from '@angular/core';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import { injectWidget } from '@marketplace/core/widgets/util';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { LoadingState } from '@marketplace/design-system/skeleton';
import {
  BagStore,
  bagItems,
  bagTotal,
} from '@marketplace/purchase/bag/data-access';
import { BagSummaryDrawer } from '../bag-summary-drawer/bag-summary-drawer';
import {
  BagSummaryOptions,
  readBagSummaryOptions,
} from '../bag-summary-options';
import { BagSummaryPanel } from '../bag-summary-panel/bag-summary-panel';

/** What is in the bag, what it comes to, and the way to pay. */
@Component({
  selector: 'purchase-bag-summary-widget',
  imports: [
    BagSummaryDrawer,
    BagSummaryPanel,
    EmptyState,
    ErrorMessage,
    LoadingState,
    TextPipe,
  ],
  templateUrl: './bag-summary-widget.html',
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
    '[hidden]': `options.whenEmpty === 'hide' && ((listings.hasValue() && !items().length))`,
  },
})
export class BagSummaryWidget {
  private readonly widget = injectWidget<BagSummaryOptions>();
  protected readonly label = this.widget.label;
  protected readonly store = inject(BagStore);
  protected readonly design = this.widget.design ?? 'panel';
  protected readonly options = readBagSummaryOptions(this.widget.options);
  protected readonly listings = this.store.listings();
  protected readonly items = computed(() =>
    this.listings.hasValue()
      ? bagItems(this.store.lines(), this.listings.value() ?? [])
      : [],
  );
  protected readonly total = computed(() => bagTotal(this.items()));
}
