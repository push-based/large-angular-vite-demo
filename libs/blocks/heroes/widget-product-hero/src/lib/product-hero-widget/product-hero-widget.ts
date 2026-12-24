import { Component, computed, inject } from '@angular/core';
import { HeroesStore } from '@marketplace/blocks/heroes/data-access';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import { injectWidget } from '@marketplace/core/widgets/util';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { LoadingState } from '@marketplace/design-system/skeleton';
import {
  ProductHeroOptions,
  readProductHeroOptions,
} from '../product-hero-options';
import { ProductHeroSingle } from '../product-hero-single/product-hero-single';
import {
  ProductHeroStage,
  inDifferentColors,
} from '../product-hero-stage/product-hero-stage';
import { ProductHeroTurning } from '../product-hero-turning/product-hero-turning';
import { ProductHeroTrio } from '../product-hero-trio/product-hero-trio';

/** One thing the page is about, larger than anything else on it. */
@Component({
  selector: 'blocks-product-hero-widget',
  imports: [
    EmptyState,
    ErrorMessage,
    LoadingState,
    ProductHeroSingle,
    ProductHeroStage,
    ProductHeroTrio,
    ProductHeroTurning,
    TextPipe,
  ],
  template: `@if (listings.hasValue()) {
      @if (!listings.value().items.length) {
        <ds-empty-state
          [heading]="'Nothing for sale right now' | text"
          [level]="3"
        />
      } @else {
        @switch (design) {
          @case ('trio') {
            <blocks-product-hero-trio
              [options]="options"
              [listings]="listings.value().items"
            />
          }
          @case ('stage') {
            <blocks-product-hero-stage
              [options]="options"
              [listings]="onStage()"
            />
          }
          @case ('turning') {
            <blocks-product-hero-turning
              [options]="options"
              [listings]="listings.value().items"
            />
          }
          @default {
            <blocks-product-hero-single
              [options]="options"
              [listings]="listings.value().items"
            />
          }
        }
      }
    } @else if (listings.error()) {
      <core-error-message
        message="We couldn’t load the listings"
        (retry)="listings.reload()"
      />
    } @else {
      <ds-loading-state like="picture" [label]="'Loading' | text" />
    }`,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
  `,
  host: {
    '[hidden]': `options.whenEmpty === 'hide' && ((listings.hasValue() && !listings.value().items.length))`,
  },
})
export class ProductHeroWidget {
  private readonly widget = injectWidget<ProductHeroOptions>();
  private readonly store = inject(HeroesStore);
  protected readonly design = this.widget.design ?? 'single';
  protected readonly options = readProductHeroOptions(this.widget.options);
  protected readonly listings = this.store.listings(() => ({
    filters: { status: 'live' },
    sort: this.options.show === 'newest' ? '-publishedAt' : '-favorites',
    // More than fit on a stage, to find some in different colors.
    pageSize: this.design === 'stage' ? 24 : 3,
  }));
  protected readonly onStage = computed(() =>
    inDifferentColors(this.listings.value()?.items ?? []),
  );
}
