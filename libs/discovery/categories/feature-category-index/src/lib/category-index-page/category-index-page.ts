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
  ListOrder,
  ListPages,
  ListToolbar,
} from '@marketplace/core/tables/ui';
import { LoadingState } from '@marketplace/design-system/skeleton';
import { CategoriesStore } from '@marketplace/discovery/categories/data-access';
import { CategoryTile } from '@marketplace/entities/category/ui';

const ORDERS: readonly ListOrder[] = [
  { value: 'position', label: 'Position: lowest first' },
  { value: '-position', label: 'Position: highest first' },
  { value: '-listings', label: 'Listings: highest first' },
];

/** All categories, from the broadest to the most particular. */
@Component({
  selector: 'discovery-category-index-page',
  imports: [
    Arrangement,
    CategoryTile,
    Each,
    ErrorMessage,
    ListEmpty,
    ListPages,
    ListToolbar,
    LoadingState,
    PageHeading,
    PageLayout,
    Slot,
    TextPipe,
  ],
  templateUrl: './category-index-page.html',
})
export class CategoryIndexPage {
  private readonly store = inject(CategoriesStore);

  protected readonly address = injectListAddress({
    sort: 'position',
    pageSize: 24,
  });
  protected readonly list = this.store.list(this.address.request);
  protected readonly orders = ORDERS;

  constructor() {
    describePage(() => ({
      title: 'All categories',
      description: 'All categories, from the broadest to the most particular.',
    }));
  }
}
