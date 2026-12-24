import { Component, computed, inject } from '@angular/core';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { PageHeading, PageLayout, Slot } from '@marketplace/core/layout/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import { describePage } from '@marketplace/core/seo/data-access';
import { Button } from '@marketplace/design-system/button';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { LoadingState } from '@marketplace/design-system/skeleton';
import { Interests } from '@marketplace/discovery/recommendations/data-access';
import { ListingCollection } from '@marketplace/entities/listing/ui';

/** Enough for one page of them. */
const COUNT = 24;

/** Everything that fits what somebody looked at, and a way to start over. */
@Component({
  selector: 'discovery-picked-for-you-page',
  imports: [
    Button,
    EmptyState,
    ErrorMessage,
    ListingCollection,
    LoadingState,
    PageHeading,
    PageLayout,
    Slot,
    TextPipe,
  ],
  templateUrl: './picked-for-you-page.html',
  styles: `
    h2 {
      margin: 0 0 calc(var(--space) * 4);
      font: 600 1.375rem / 1.3 var(--font-heading);
    }
    section {
      display: block;
      margin-block-start: calc(var(--space) * 8);
    }
    section h2 {
      margin-block-end: var(--space);
      font-size: 1.125rem;
    }
    section p {
      max-inline-size: 65ch;
      margin: 0 0 calc(var(--space) * 4);
      color: var(--color-text-muted);
    }
  `,
})
export class PickedForYouPage {
  protected readonly interests = inject(Interests);
  protected readonly suggestions = this.interests.suggest(() => COUNT);
  protected readonly heading = computed(() =>
    this.suggestions.isPersonal()
      ? 'Because of what you looked at'
      : 'Many people like these',
  );

  constructor() {
    describePage(() => ({
      title: 'Picked for you',
      description:
        'Chosen from what you looked at. The more you look around, the better it fits.',
    }));
  }
}
