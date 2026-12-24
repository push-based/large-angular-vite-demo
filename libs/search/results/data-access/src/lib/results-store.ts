import {
  ResourceRef,
  Service,
  Signal,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ListRequest, Page, reloadOn } from '@marketplace/core/api/util';
import {
  ListingLoader,
  ListingRepository,
} from '@marketplace/entities/listing/data-access';
import { Listing, ListingDraft } from '@marketplace/entities/listing/model';
import { FiltersStore } from '@marketplace/search/filters/data-access';
import { QueryStore } from '@marketplace/search/query/data-access';

/** What was found. */
@Service()
export class ResultsStore {
  private readonly listingsLoader = inject(ListingLoader);
  private readonly repository = inject(ListingRepository);
  private readonly query = inject(QueryStore);
  private readonly filters = inject(FiltersStore);
  private readonly version = signal(0);

  /** Listings, a page at a time. Loads again when something changed here, and nothing while there is no request. */
  list(
    request: () => ListRequest | undefined = () => ({}),
  ): ResourceRef<Page<Listing> | undefined> {
    const found = this.listingsLoader.list(request);
    return reloadOn(found, this.version);
  }

  one(id: () => string | undefined): ResourceRef<Listing | undefined> {
    return this.listingsLoader.one(id);
  }

  /** Who opens one of these, from any list, sees it at once. */
  remember(listings: readonly Listing[]): void {
    this.listingsLoader.remember(listings);
  }

  /** How many there are, such as `count({ status: 'draft' })`. */
  count(
    filters: Readonly<Record<string, string>> = {},
  ): Signal<number | undefined> {
    const page = this.list(() => ({ filters, pageSize: 1 }));
    return computed(() => (page.hasValue() ? page.value()?.total : undefined));
  }

  async publish(draft: ListingDraft): Promise<Listing> {
    const listing = await this.repository.create(draft);
    this.refresh();
    return listing;
  }

  async change(id: string, changes: Partial<ListingDraft>): Promise<Listing> {
    const listing = await this.repository.change(id, changes);
    this.refresh();
    return listing;
  }

  async remove(ids: Iterable<string>): Promise<void> {
    await Promise.all([...ids].map((id) => this.repository.remove(id)));
    this.refresh();
  }

  /** Lists that are open load again, also where this one leaves traces. */
  refresh(): void {
    this.version.update((version) => version + 1);
    this.query.refresh();
    this.filters.refresh();
  }
}
