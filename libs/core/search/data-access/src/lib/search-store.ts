import {
  InjectionToken,
  Provider,
  ResourceRef,
  Service,
  computed,
  effect,
  inject,
  linkedSignal,
  resource,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationBehaviorOptions,
  Router,
} from '@angular/router';
import { ApiClient, Remembered, startWith } from '@marketplace/core/api/util';
import { MarketStore } from '@marketplace/core/configuration/util';
import {
  EMPTY_QUERY,
  FilterValues,
  SearchQuery,
  SearchResult,
  fromSearchParams,
  otherParams,
  pageCount,
  toSearchParams,
} from '@marketplace/core/search/util';

export interface SearchOptions {
  /** Where to ask, such as `sellers/demo:4/listings`. Everything the market has otherwise. */
  readonly path?: string;
  /** What is always asked for, such as a lower price than before. Not in the address. */
  readonly always?: FilterValues;
}

/** What was found, and by which search. */
interface Found<T> {
  readonly query: SearchQuery;
  readonly result: SearchResult<T>;
}

const SEARCH_OPTIONS = new InjectionToken<SearchOptions>('SearchOptions');

/**
 * For the `providers` of a page component, so everything on that page shares
 * one search and it ends with the page. A function may `inject()` what the path
 * depends on, such as the market.
 */
export function provideSearch(
  options: SearchOptions | (() => SearchOptions) = {},
): Provider[] {
  return [
    typeof options === 'function'
      ? { provide: SEARCH_OPTIONS, useFactory: options }
      : { provide: SEARCH_OPTIONS, useValue: options },
    SearchStore,
  ];
}

/**
 * For the `providers` of a widget: the search of the page it is on, or one of
 * its own on a page without a search. Either way it lives in the web address.
 */
export function provideSharedSearch(
  options: SearchOptions | (() => SearchOptions) = {},
): Provider[] {
  return [
    provideSearch(options)[0],
    {
      provide: SearchStore,
      useFactory: () =>
        inject(SearchStore, { skipSelf: true, optional: true }) ??
        new SearchStore(),
    },
  ];
}

/** The search of the page this is on, for whoever knows what it finds. */
export function injectSearch<T>(): SearchStore<T> {
  return inject<SearchStore<T>>(SearchStore);
}

/** The last searches, for who goes back to one. */
@Service()
class LastSearches extends Remembered<Found<unknown>> {
  constructor() {
    super(20);
  }
}

/**
 * A search that lives in the web address: it can be shared, and going back
 * works. Changing it means navigating, and the results follow.
 */
@Service({ autoProvided: false })
export class SearchStore<T = unknown> {
  private readonly router = inject(Router);
  private readonly api = inject(ApiClient);
  private readonly options = inject(SEARCH_OPTIONS);
  private readonly path =
    this.options.path ??
    `markets/${inject(MarketStore).configuration().market}/search`;
  private readonly params = toSignal(inject(ActivatedRoute).queryParams, {
    requireSync: true,
  });

  /** The same search always has the same key, whatever else is in the address. */
  private readonly key = computed(() =>
    new URLSearchParams(
      toSearchParams(fromSearchParams(this.params())),
    ).toString(),
  );
  readonly query = computed(() =>
    fromSearchParams(Object.fromEntries(new URLSearchParams(this.key()))),
  );

  private readonly found = resource({
    id: `search:${this.path}?${this.key()}`,
    params: this.query,
    loader: async ({ params: query }): Promise<Found<T>> => ({
      query,
      result: await this.api.get<SearchResult<T>>(
        this.path,
        toSearchParams({
          ...query,
          filters: { ...query.filters, ...this.options.always },
        }),
      ),
    }),
  });

  constructor() {
    const last = inject(LastSearches);
    const nameOf = (key: string) => `${this.path}?${key}`;
    startWith(
      this.found as ResourceRef<Found<T> | undefined>,
      last.get(nameOf(this.key())) as Found<T> | undefined,
    );
    effect(() => {
      if (!this.found.hasValue() || this.found.isLoading()) return;
      last.add(nameOf(untracked(this.key)), this.found.value());
    });
  }

  /** Stays while the next one loads, so the page doesn't jump. */
  readonly result = linkedSignal<
    SearchResult<T> | undefined,
    SearchResult<T> | undefined
  >({
    source: () =>
      this.found.hasValue() ? this.found.value().result : undefined,
    computation: (result, previous) => result ?? previous?.value,
  }).asReadonly();
  /**
   * For lists that grow: what `showMore()` found, below what was there. Starts
   * over with every other change of the search.
   */
  readonly shown = linkedSignal<
    Found<T> | undefined,
    { readonly query?: SearchQuery; readonly items: readonly T[] }
  >({
    source: () => (this.found.hasValue() ? this.found.value() : undefined),
    computation: (found, previous) => {
      if (!found) return previous?.value ?? { items: [] };
      const { query, result } = found;
      const before = previous?.value;
      return before && isNext(before.query, query)
        ? { query, items: [...before.items, ...result.items] }
        : { query, items: result.items };
    },
  }).asReadonly();
  readonly isLoading = this.found.isLoading;
  readonly error = this.found.error;
  readonly pages = computed(() => {
    const result = this.result();
    return result ? pageCount(result) : 1;
  });

  /** Looking for something else starts again on the first page. */
  search(text: string): Promise<boolean> {
    return this.change({ text });
  }

  filter(filters: FilterValues): Promise<boolean> {
    return this.change({ filters });
  }

  sortBy(sort: string): Promise<boolean> {
    return this.change({ sort });
  }

  goToPage(page: number): Promise<boolean> {
    return this.change({ page });
  }

  /** The next page below this one. People stay where they are in the list. */
  showMore(): Promise<boolean> {
    return this.change(
      { page: this.query().page + 1 },
      { scroll: 'manual', replaceUrl: true },
    );
  }

  /** Keeps the words, forgets the filters. */
  clearFilters(): Promise<boolean> {
    return this.filter(EMPTY_QUERY.filters);
  }

  reload(): void {
    this.found.reload();
  }

  private change(
    changes: Partial<SearchQuery>,
    behavior?: NavigationBehaviorOptions,
  ): Promise<boolean> {
    const query = { ...this.query(), page: 1, ...changes };
    const target = this.router.parseUrl(this.router.url);
    target.queryParams = {
      ...otherParams(target.queryParams),
      ...toSearchParams(query),
    };
    return this.router.navigateByUrl(target, behavior);
  }
}

/** Whether it is the same search, one page further. */
function isNext(before: SearchQuery | undefined, query: SearchQuery): boolean {
  if (before?.page !== query.page - 1) return false;
  const keyOf = (one: SearchQuery) =>
    new URLSearchParams(toSearchParams({ ...one, page: 1 })).toString();
  return keyOf(before) === keyOf(query);
}
