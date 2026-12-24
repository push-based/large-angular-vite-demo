import {
  ResourceRef,
  Service,
  effect,
  inject,
  resource,
  untracked,
} from '@angular/core';
import {
  ListRequest,
  Page,
  Remembered,
  SharedLoads,
  startWith,
  toQueryParams,
} from '@marketplace/core/api/util';
import { MarketStore } from '@marketplace/core/configuration/util';
import { LiveChanges } from '@marketplace/core/realtime/util';
import type { Listing } from '@marketplace/entities/listing/model';
import { ListingRepository } from './listing-repository';

/** How much of what somebody saw lately stays here. Never a burden. */
const LISTINGS = 200;
const PAGES = 20;

/**
 * Loads listings for a page and follows what is asked for. Call it where
 * `inject()` works. What the server loaded is sent along, under an id that says
 * what it holds, so the functions have to know their answer at construction.
 */
@Service()
export class ListingLoader {
  private readonly repository = inject(ListingRepository);
  private readonly market = inject(MarketStore);
  private readonly shared = inject(SharedLoads);
  private readonly changes = inject(LiveChanges);
  private readonly seen = new Remembered<Listing>(LISTINGS);
  private readonly pages = new Remembered<Page<Listing>>(PAGES);

  /**
   * One, loaded once for everybody who shows it. Nothing while there is no id. Who
   * comes from a list sees at once what the list knew about it, and everybody
   * what others change in the meantime, such as how many are left.
   */
  one(id: () => string | undefined): ResourceRef<Listing | undefined> {
    return this.shared.follow(() => {
      const one = id();
      return one === undefined
        ? undefined
        : {
            id: this.idFor(one),
            loader: () => this.repository.get(one),
            known: () => this.seen.get(this.idFor(one)),
            whenChanged: (reload) =>
              this.changes.listen(
                ({ kind, id }) => kind === 'listing' && id === one,
                reload,
              ),
          };
    });
  }

  /** These ones, in this order. */
  many(
    ids: () => readonly string[],
  ): ResourceRef<readonly Listing[] | undefined> {
    const found = resource({
      id: this.idFor(`ids:${untracked(ids).join()}`),
      params: ids,
      loader: ({ params }) => this.repository.find(params),
    });
    const known = untracked(ids).map((id) => this.seen.get(this.idFor(id)));
    // All of them or none: a row that fills up in two steps jumps.
    if (known.length && known.every((one) => one !== undefined))
      startWith(found, known);
    return found;
  }

  /** One page of them, the way the request describes. Nothing is loaded while there is none. */
  list(
    request: () => ListRequest | undefined = () => ({}),
  ): ResourceRef<Page<Listing> | undefined> {
    const first = untracked(request);
    const found = resource({
      id: this.pageId(first),
      params: request,
      loader: ({ params }) => this.repository.list(params),
    });
    startWith(found, this.pages.get(this.pageId(first)));
    effect(() => {
      const page = found.hasValue() ? found.value() : undefined;
      if (!page || found.isLoading()) return;
      this.pages.add(this.pageId(untracked(request)), page);
      this.remember(page.items);
    });
    return found;
  }

  private pageId(request: ListRequest | undefined): string {
    return this.idFor(
      request ? `list:${JSON.stringify(toQueryParams(request))}` : 'no list',
    );
  }

  /** For whoever finds listings without this loader, such as a search. */
  remember(listings: readonly Listing[]): void {
    for (const listing of listings) {
      this.seen.add(this.idFor(listing.id), listing);
    }
  }

  private idFor(what: string): string {
    return `listing:${untracked(this.market.configuration).market}:${what}`;
  }
}
