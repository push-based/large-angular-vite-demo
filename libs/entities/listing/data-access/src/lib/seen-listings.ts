import { ResourceRef, Service, inject } from '@angular/core';
import { MarketStore } from '@marketplace/core/configuration/util';
import { rememberedList } from '@marketplace/core/consent/util';
import type { Listing } from '@marketplace/entities/listing/model';
import { ListingLoader } from './listing-loader';

/** Enough to find something again, and few enough to load at once. */
const MOST = 24;

/** What somebody looked at lately. Nobody else learns about it. */
@Service()
export class SeenListings {
  private readonly loader = inject(ListingLoader);
  private readonly kept = rememberedList(
    `seen:${inject(MarketStore).configuration().market}`,
  );

  /** The last one first. */
  readonly ids = this.kept.items;

  list(): ResourceRef<readonly Listing[] | undefined> {
    return this.loader.many(this.ids);
  }

  /** Call it in the browser, once somebody has a page open. */
  remember(listingId: string): void {
    const others = this.kept.latest().filter((id) => id !== listingId);
    this.kept.keep([listingId, ...others].slice(0, MOST));
  }

  clear(): void {
    this.kept.keep([]);
  }
}
