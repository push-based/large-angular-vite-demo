import { Component, effect, inject } from '@angular/core';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { ArrangementName } from '@marketplace/core/layout/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import {
  injectSearch,
  provideSharedSearch,
} from '@marketplace/core/search/data-access';
import { ListPages } from '@marketplace/core/tables/ui';
import { injectWidget } from '@marketplace/core/widgets/util';
import { Button } from '@marketplace/design-system/button';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { LoadingState } from '@marketplace/design-system/skeleton';
import { ListingLoader } from '@marketplace/entities/listing/data-access';
import { Listing } from '@marketplace/entities/listing/model';
import { ListingCollection } from '@marketplace/entities/listing/ui';
import { LoadingMore } from '@marketplace/interactions/loading-more';
import {
  ResultGridOptions,
  readResultGridOptions,
} from '../result-grid-options';

/** The arrangement of each design. */
const LIKE: Readonly<Record<string, ArrangementName>> = {
  'small-tiles': 'grid',
  'large-tiles': 'large-tiles',
  masonry: 'masonry',
};

/** What a search found, as pictures beside each other. */
@Component({
  selector: 'search-result-grid-widget',
  imports: [
    Button,
    EmptyState,
    ErrorMessage,
    ListPages,
    ListingCollection,
    LoadingMore,
    LoadingState,
    TextPipe,
  ],
  providers: [provideSharedSearch()],
  templateUrl: './result-grid-widget.html',
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    .found {
      margin: 0 0 calc(var(--space) * 3);
      color: var(--color-text-muted);
    }
    .more:not([hidden]) {
      display: flex;
      margin: calc(var(--space) * 6) auto 0;
    }
  `,
  host: {
    '[hidden]': `options.whenEmpty === 'hide' && ((!search.error() && search.result() && !search.result()?.items?.length))`,
  },
})
export class ResultGridWidget {
  private readonly widget = injectWidget<ResultGridOptions>();
  protected readonly design = this.widget.design ?? 'small-tiles';
  protected readonly options = readResultGridOptions(this.widget.options);
  protected readonly search = injectSearch<Listing>();
  protected readonly like = LIKE[this.design];

  constructor() {
    // Who opens one of these sees it at once.
    const listings = inject(ListingLoader);
    effect(() => listings.remember(this.search.shown().items));
  }
}
