import { Component, inject } from '@angular/core';
import { ListRequest } from '@marketplace/core/api/util';
import { MarketStore } from '@marketplace/core/configuration/util';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { PageHeading, PageLayout, Slot } from '@marketplace/core/layout/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import { describePage } from '@marketplace/core/seo/data-access';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { LoadingState } from '@marketplace/design-system/skeleton';
import { LandingStore } from '@marketplace/discovery/landing/data-access';
import { ListingCollection } from '@marketplace/entities/listing/ui';

const REQUEST: ListRequest = { pageSize: 6 };

/** New today, close to you, and worth a look. */
@Component({
  selector: 'discovery-landing-page',
  imports: [
    EmptyState,
    ErrorMessage,
    ListingCollection,
    LoadingState,
    PageHeading,
    PageLayout,
    Slot,
    TextPipe,
  ],
  templateUrl: './landing-page.html',
  styles: `
    h2 {
      margin: 0 0 calc(var(--space) * 4);
      font: 600 var(--text-section) / 1.15 var(--font-heading);
      letter-spacing: -0.02em;
    }
    .how {
      margin-block-start: calc(var(--space) * 8);
    }
    .how h2 {
      margin-block-end: calc(var(--space) * 2);
      font: 600 1rem / 1.4 var(--font-body);
      letter-spacing: normal;
    }
    .how p {
      max-inline-size: 38ch;
      margin: 0;
      font-size: clamp(1.25rem, 1.05rem + 1vw, 1.75rem);
      line-height: 1.35;
      text-wrap: pretty;
    }
  `,
})
export class LandingPage {
  private readonly store = inject(LandingStore);
  protected readonly market = inject(MarketStore).configuration;
  protected readonly list = this.store.list(() => REQUEST);

  constructor() {
    describePage(() => ({
      title: this.market().name,
      description: 'New today, close to you, and worth a look.',
    }));
  }
}
