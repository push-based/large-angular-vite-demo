import {
  DestroyRef,
  ResourceRef,
  Service,
  Signal,
  computed,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ListRequest, Page, reloadOn } from '@marketplace/core/api/util';
import { Notifications } from '@marketplace/core/notifications/util';
import { NextStep } from '@marketplace/core/processes/util';
import { LiveChanges } from '@marketplace/core/realtime/util';
import {
  BidLoader,
  BidRepository,
} from '@marketplace/entities/bid/data-access';
import {
  Bid,
  BidDraft,
  BidStatus,
  nextBidStatuses,
} from '@marketplace/entities/bid/model';
import { ListingLoader } from '@marketplace/entities/listing/data-access';
import { Listing } from '@marketplace/entities/listing/model';

/** What can be done here. Others may do more elsewhere. */
const STEPS: readonly NextStep<BidStatus>[] = [
  { value: 'withdrawn', label: 'Withdraw', isFinal: true },
];

/** Bidding until the time is up. */
@Service()
export class AuctionsStore {
  private readonly bidsLoader = inject(BidLoader);
  private readonly listingsLoader = inject(ListingLoader);
  private readonly repository = inject(BidRepository);
  private readonly notifications = inject(Notifications);
  private readonly changes = inject(LiveChanges);
  private readonly version = signal(0);

  /** Bids, a page at a time. Loads again when something changed here or somebody bids, and nothing while there is no request. */
  list(
    request: () => ListRequest | undefined = () => ({}),
  ): ResourceRef<Page<Bid> | undefined> {
    const found = this.bidsLoader.list(request);
    const stop = this.changes.listen(
      ({ kind, listingId }) =>
        kind === 'bid' &&
        [undefined, listingId].includes(
          untracked(request)?.filters?.['listingId'],
        ),
      () => found.reload(),
    );
    inject(DestroyRef).onDestroy(stop);
    return reloadOn(found, this.version);
  }

  one(id: () => string | undefined): ResourceRef<Bid | undefined> {
    return this.bidsLoader.one(id);
  }

  /** How many there are, such as `count({ status: 'leading' })`. */
  count(
    filters: Readonly<Record<string, string>> = {},
  ): Signal<number | undefined> {
    const page = this.list(() => ({ filters, pageSize: 1 }));
    return computed(() => (page.hasValue() ? page.value()?.total : undefined));
  }

  /** What can be done with this one now. */
  steps(bid: Bid): readonly NextStep<BidStatus>[] {
    const next = nextBidStatuses(bid);
    return STEPS.filter(({ value }) => next.includes(value));
  }

  async move(bid: Bid, status: BidStatus): Promise<Bid> {
    const moved = await this.repository.change(bid.id, { status });
    this.refresh();
    return moved;
  }

  async bid(draft: BidDraft): Promise<Bid> {
    const created = await this.repository.create(draft);
    if (created.status === 'outbid') {
      this.notifications.push({
        topic: 'auction.outbid',
        text: 'Somebody bid more than you for {what}',
        values: { what: created.listingName },
        tone: 'warning',
      });
    }
    this.refresh();
    return created;
  }

  async change(id: string, changes: Partial<BidDraft>): Promise<Bid> {
    const bid = await this.repository.change(id, changes);
    this.refresh();
    return bid;
  }

  async remove(ids: Iterable<string>): Promise<void> {
    await Promise.all([...ids].map((id) => this.repository.remove(id)));
    this.refresh();
  }

  /** Lists that are open load again. */
  refresh(): void {
    this.version.update((version) => version + 1);
  }

  listings(
    request: () => ListRequest | undefined = () => ({}),
  ): ResourceRef<Page<Listing> | undefined> {
    return this.listingsLoader.list(request);
  }

  listing(id: () => string | undefined): ResourceRef<Listing | undefined> {
    return this.listingsLoader.one(id);
  }
}
