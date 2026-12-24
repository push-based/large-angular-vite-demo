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
/** Fewer than this in a row look like a mistake. */
const A_FEW = 5;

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

  /**
   * Others like one of the things somebody looked at: from its category, and
   * where that has only a few, more of its type. Nothing while there is no such thing.
   */
  like(
    subject: () => Listing | undefined,
    count: () => number,
  ): Signal<readonly Listing[]> {
    const ofCategory = this.unseen(() => {
      const listing = subject();
      return listing && { categoryId: listing.categoryId };
    });
    const ofType = this.unseen(() => {
      const listing = subject();
      const near = ofCategory();
      return listing && near && near.length < Math.min(A_FEW, count())
        ? { type: listing.type }
        : undefined;
    });
    return computed(() => {
      const listing = subject();
      if (!listing) return [];
      const near = rankByInterest(ofCategory() ?? [], [listing], count());
      const ids = new Set(near.map(({ id }) => id));
      const further = (ofType() ?? []).filter(({ id }) => !ids.has(id));
      return [
        ...near,
        ...rankByInterest(further, [listing], count() - near.length),
      ];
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

  /** The most liked of those, without what somebody looked at already. */
  private unseen(
    filters: () => ListRequest['filters'] | undefined,
  ): Signal<readonly Listing[] | undefined> {
    const found = this.loader.list(() => {
      const chosen = filters();
      return (
        chosen && {
          sort: '-favorites',
          pageSize: CANDIDATES,
          filters: { status: 'live', ...chosen },
        }
      );
    });
    return computed(() => {
      const seen = new Set(this.seen.ids());
      return found.hasValue()
        ? found.value()?.items.filter(({ id }) => !seen.has(id))
        : undefined;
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
