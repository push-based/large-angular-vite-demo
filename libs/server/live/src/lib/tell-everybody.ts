import { CHANGE_TOPIC, LiveChange } from '@marketplace/core/realtime/util';
import {
  ENTITY_RULES,
  EntityAccess,
  EntityChange,
  lookUp,
} from '@marketplace/server/entities';
import { LiveHub } from './live-hub';
import { sellerBehind } from './tell-people';

/** What a page about a listing shows, and others change while somebody looks at it. */
const SHOWN = ['listing', 'bid', 'question', 'review'];
/** What two people have together, by who made it. The seller is the other one. */
const BETWEEN: Readonly<Record<string, readonly string[]>> = {
  conversation: ['startedById', 'withId'],
  offer: ['buyerId'],
};

/**
 * Tells everybody in a market that something isn't what they see any more. Only
 * which one, and only what a visitor may see: a draft stays between its people.
 */
export async function tellEverybody(
  hub: LiveHub,
  { market, kind, item }: EntityChange,
): Promise<void> {
  const { market: name } = market.configuration;
  if (kind in BETWEEN) return tellBoth(hub, { market, kind, item });
  if (!SHOWN.includes(kind) || !hub.isAnybodyIn(name)) return;
  const access = new EntityAccess(ENTITY_RULES[kind], {}, lookUp(market.data));
  if (!(await access.canSee(item))) return;
  hub.tellMarket(name, CHANGE_TOPIC, changeOf(kind, item));
}

/** Nobody else hears that these two talk, or about what. */
async function tellBoth(
  hub: LiveHub,
  { market, kind, item }: Pick<EntityChange, 'market' | 'kind' | 'item'>,
): Promise<void> {
  const people = [
    ...BETWEEN[kind].map((field) => item[field]),
    await sellerBehind(market.data, item),
  ];
  for (const id of new Set(people)) {
    if (typeof id === 'string') {
      hub.send(
        id,
        market.configuration.market,
        CHANGE_TOPIC,
        changeOf(kind, item),
      );
    }
  }
}

function changeOf(kind: string, item: EntityChange['item']): LiveChange {
  const listingId = kind === 'listing' ? item.id : item['listingId'];
  return {
    kind,
    id: item.id,
    ...(typeof listingId === 'string' && { listingId }),
  };
}
