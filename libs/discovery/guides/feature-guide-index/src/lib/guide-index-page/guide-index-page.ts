import { Component, inject } from '@angular/core';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import {
  Arrangement,
  Each,
  PageHeading,
  PageLayout,
  Slot,
} from '@marketplace/core/layout/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import { injectListAddress } from '@marketplace/core/navigation/data-access';
import { describePage } from '@marketplace/core/seo/data-access';
import {
  ListEmpty,
  ListFilters,
  ListOrder,
  ListPages,
  ListToolbar,
} from '@marketplace/core/tables/ui';
import { ListFilter } from '@marketplace/core/tables/util';
import { LoadingState } from '@marketplace/design-system/skeleton';
import { GuidesStore } from '@marketplace/discovery/guides/data-access';
import { GUIDE_KIND_OPTIONS } from '@marketplace/entities/guide/model';
import { GuideCard } from '@marketplace/entities/guide/ui';

const ORDERS: readonly ListOrder[] = [
  { value: '-publishedAt', label: 'Newest first' },
  { value: 'publishedAt', label: 'Oldest first' },
  { value: '-minutes', label: 'Reading time: highest first' },
  { value: '-views', label: 'Views: highest first' },
];
const FILTERS: readonly ListFilter[] = [
  { name: 'kind', label: 'Kind', options: GUIDE_KIND_OPTIONS },
];

/** Advice from people who have bought a lot, and sent some of it back. */
@Component({
  selector: 'discovery-guide-index-page',
  imports: [
    Arrangement,
    Each,
    ErrorMessage,
    GuideCard,
    ListEmpty,
    ListFilters,
    ListPages,
    ListToolbar,
    LoadingState,
    PageHeading,
    PageLayout,
    Slot,
    TextPipe,
  ],
  templateUrl: './guide-index-page.html',
})
export class GuideIndexPage {
  private readonly store = inject(GuidesStore);

  protected readonly address = injectListAddress({
    sort: '-publishedAt',
    filters: ['kind'],
    always: { status: 'published' },
    pageSize: 24,
  });
  protected readonly list = this.store.list(this.address.request);
  protected readonly orders = ORDERS;
  protected readonly fields = FILTERS;

  constructor() {
    describePage(() => ({
      title: 'Guides and advice',
      description:
        'Advice from people who have bought a lot, and sent some of it back.',
    }));
  }
}
