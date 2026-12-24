import { Service, Signal, computed, inject } from '@angular/core';
import { ListRequest } from '@marketplace/core/api/util';
import {
  ListingLoader,
  SeenListings,
} from '@marketplace/entities/listing/data-access';
import { Listing } from '@marketplace/entities/listing/model';
import { rankByInterest } from './rank-by-interest';

/** Enough to choose from, in one request. */
const CANDIDATES = 60;

/** Listings for one person, and what they were chosen by. */
export interface Suggestions {
  readonly listings: Signal<readonly Listing[] | undefined>;
  /** Without it, they are what most people like. */
  readonly isPersonal: Signal<boolean>;
  readonly error: Signal<Error | undefined>;
  reload(): void;
}

/**
 * What somebody cares about, from what they looked at. It is worked out here in
 * their browser: the server is only asked for listings of a few categories.
 */
@Service()
export class Interests {
  private readonly loader = inject(ListingLoader);
  private readonly seen = inject(SeenListings);

  readonly isKnown = computed(() => this.seen.ids().length > 0);

  forget(): void {
    this.seen.clear();
  }

  /** What suits them best. Until they looked at something, what most people like. */
  suggest(count: () => number): Suggestions {
    const seen = this.seen.list();
    const about = computed(() =>
      seen.hasValue() ? (seen.value() ?? []) : undefined,
    );
    const found = this.loader.list(() => {
      const known = about();
      return known && candidatesFor(known);
    });
    return {
      listings: computed(() => {
        const known = about();
        const page = found.hasValue() ? found.value() : undefined;
        return known && page && rankByInterest(page.items, known, count());
      }),
      isPersonal: computed(() => !!about()?.length),
      error: computed(() => seen.error() ?? found.error()),
      reload: () => {
        seen.reload();
        found.reload();
      },
    };
  }

  /** Others like one of the things somebody looked at. Nothing while there is no such thing. */
  like(
    subject: () => Listing | undefined,
    count: () => number,
  ): Signal<readonly Listing[]> {
    const seen = this.seen.list();
    const found = this.loader.list(() => {
      const listing = subject();
      return (
        listing && {
          sort: '-favorites',
          pageSize: CANDIDATES,
          filters: { status: 'live', categoryId: listing.categoryId },
        }
      );
    });
    return computed(() => {
      const listing = subject();
      const known = seen.hasValue() ? (seen.value() ?? []) : [];
      const ids = new Set(known.map(({ id }) => id));
      const others = (
        found.hasValue() ? (found.value()?.items ?? []) : []
      ).filter(({ id }) => !ids.has(id));
      return listing ? rankByInterest(others, [listing], count()) : [];
    });
  }

  /**
   * The things looked at last, one of each kind: the second is the last one of
   * another category than the first.
   */
  subjects(): Signal<readonly Listing[]> {
    const seen = this.seen.list();
    return computed(() => {
      const all = seen.hasValue() ? (seen.value() ?? []) : [];
      return all.filter(
        ({ categoryId }, index) =>
          all.findIndex((one) => one.categoryId === categoryId) === index,
      );
    });
  }
}

/** Of the types somebody looked at. Everything while there are none. */
function candidatesFor(seen: readonly Listing[]): ListRequest {
  const types = [...new Set(seen.map(({ type }) => type))].slice(0, 4);
  return {
    sort: '-favorites',
    pageSize: CANDIDATES,
    filters: {
      status: 'live',
      ...(types.length && { type: types.join(',') }),
    },
  };
}
