import { Component, computed, inject, signal } from '@angular/core';
import { Actions } from '@marketplace/core/actions/util';
import { Attempt } from '@marketplace/core/errors/util';
import { TextPipe } from '@marketplace/core/localization/ui';
import { injectWidget } from '@marketplace/core/widgets/util';
import { Button } from '@marketplace/design-system/button';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { Icon } from '@marketplace/design-system/icon';
import { OffersStore } from '@marketplace/purchase/offers/data-access';
import {
  OfferButtonOptions,
  readOfferButtonOptions,
} from '../offer-button-options';

/**
 * For who would buy it for a little less. Only where the seller is open to
 * that.
 */
@Component({
  selector: 'purchase-offer-button-widget',
  imports: [Button, EmptyState, Icon, TextPipe],
  template: `@if (!listingId) {
      <ds-empty-state
        [heading]="'Open a listing to see this' | text"
        [level]="3"
      />
    } @else {
      @if (isAvailable()) {
        <div class="view">
          <button
            type="button"
            dsButton
            size="large"
            wide
            [variant]="options.look === 'quiet' ? 'secondary' : 'primary'"
            [loading]="working.isBusy()"
            (click)="press()"
          >
            <ds-icon name="tag" /> {{ label() | text }}
          </button>
          <p>{{ options.text | text }}</p>
        </div>
      }
    }`,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    .view {
      display: block;
      max-inline-size: 30rem;
    }
    p {
      margin: calc(var(--space) * 2) 0 0;
      color: var(--color-text-muted);
      font-size: 0.875rem;
      text-align: center;
    }
  `,
  host: { '[hidden]': `options.whenEmpty === 'hide' && (!listingId)` },
})
export class OfferButtonWidget {
  private readonly widget = injectWidget<OfferButtonOptions>();
  protected readonly listingId = this.widget.context['listingId'];
  private readonly actions = inject(Actions);
  private readonly listing = inject(OffersStore).listing(() => this.listingId);
  protected readonly options = readOfferButtonOptions(this.widget.options);
  protected readonly working = new Attempt();
  private readonly isDone = signal(false);
  protected readonly label = computed(() =>
    this.isDone() ? 'Make an offer' : this.options.title,
  );
  protected readonly isAvailable = computed(
    () =>
      this.actions.isAvailable('offer.start') &&
      this.listing.value()?.saleMode === 'offers' &&
      this.listing.value()?.status === 'live',
  );

  protected async press(): Promise<void> {
    const isDone = await this.working.run(() =>
      this.actions.run({
        name: 'offer.start',
        params: { listingId: this.listingId ?? '' },
      }),
    );
    this.isDone.set(isDone);
  }
}
