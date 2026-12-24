import type { MarketConfiguration } from '@marketplace/core/configuration/util';
import { ApiError } from '@marketplace/core/api/util';
import {
  DemoConnection,
  demoSource,
} from '@marketplace/sources/demo/connection';
import type { BidSource } from '@marketplace/entities/bid/contract';
import {
  Bid,
  BidDraft,
  canBidBecome,
  bidTitle,
  selectBids,
  highestBid,
  isBidOpen,
} from '@marketplace/entities/bid/model';

import { BidRecord, makeBids } from './make-bids';

/** Bids that live in memory. What people change stays until the server stops. */
export function createDemoBidSource(
  market: MarketConfiguration,
  connection: DemoConnection,
): BidSource {
  const demo = connection.market(market);

  const settle = (item: BidRecord): Bid => ({
    ...item,
    listingName: demo.nameOf('listing', item.listingId),
    bidderName: demo.nameOf('user', item.bidderId),
  });
  const table = demo.table<Bid>('bid', bidTitle, (start, chance) =>
    makeBids(start, chance).map(settle),
  );
  /** The other bids for the same thing. */
  const on = (listingId: string) =>
    table.all().filter((bid) => bid.listingId === listingId);

  return demoSource<Bid, BidDraft, BidRecord>({
    label: 'bid',
    table,
    select: selectBids,
    begin: (draft, id) => ({
      status: 'leading',
      automatic: false,
      position: 1,
      placedAt: demo.at(0),
      endsAt:
        on(draft.listingId)[0]?.endsAt ?? demo.auctionEnd(draft.listingId),
      ...draft,
      id,
    }),
    settle,

    check: (draft) => {
      const highest = highestBid(on(draft.listingId).filter(isBidOpen));
      if (highest && draft.amount.amount <= highest.amount.amount) {
        throw new ApiError(409, 'Somebody already bids more than that');
      }
    },
    canBecome: canBidBecome,

    made: (bid) => {
      for (const other of on(bid.listingId)) {
        if (other.id === bid.id || other.status === 'withdrawn') continue;
        table.put({
          ...other,
          position: other.position + 1,
          status: other.status === 'leading' ? 'outbid' : other.status,
        });
      }
    },
  });
}
