import { FastifyPluginAsync, FastifyRequest } from 'fastify';
import { Page, fromQueryParams } from '@marketplace/core/api/util';
import {
  Body,
  HttpError,
  item as anyItem,
  listQuery,
  nothing,
  openObject,
  pageOf,
  sourceId,
} from '@marketplace/server/http';
import {
  Item,
  MarketData,
  OpenMarket,
  countListings,
} from '@marketplace/server/open-market';
import { Visitor, requireSignedIn } from '@marketplace/server/session';
import { ChangeChecks } from './change-checks';
import { EntityAccess, Lookup } from './entity-access';
import { ENTITY_RULES, KIND_BY_PLURAL } from './entity-rules';
import { withOwnMessages } from './own-messages';
import { checkSelling } from './selling-checks';

const PAGE_SIZE = 24;
const IDS_AT_ONCE = 100;

/** Something was made or changed, for whoever wants to tell people about it. */
export interface EntityChange {
  readonly market: OpenMarket;
  readonly kind: string;
  readonly item: Item;
  readonly before?: Item;
  readonly visitor: Visitor;
}

export interface EntityRoutesOptions {
  readonly onChange?: (change: EntityChange) => void;
  /** Who else may refuse something before it is stored. */
  readonly checks?: ChangeChecks;
}

export interface EntityAddress {
  readonly entities: string;
  readonly id: string;
}
type Asked = FastifyRequest<{ Params: Pick<EntityAddress, 'entities'> }>;

const entities = { type: 'string', enum: [...KIND_BY_PLURAL.keys()] };
const listParams = { type: 'object', properties: { entities } };
const itemParams = {
  type: 'object',
  properties: { entities, id: sourceId },
};

/** `/:entities` and `/:entities/:id`, the same for all of them. */
export const entityRoutes: FastifyPluginAsync<EntityRoutesOptions> = async (
  app,
  { onChange = () => undefined, checks = new ChangeChecks() },
) => {
  app.get<{
    Params: Pick<EntityAddress, 'entities'>;
    Querystring: Readonly<Record<string, string>>;
  }>(
    '/:entities',
    {
      schema: {
        params: listParams,
        querystring: {
          ...listQuery,
          properties: {
            ...listQuery.properties,
            ids: { type: 'string', maxLength: 8000 },
            side: { type: 'string', enum: ['buying', 'selling'] },
          },
        },
        response: { 200: pageOf(anyItem) },
      },
    },
    async (request): Promise<Page<Item>> => {
      const { kind, access, data, facts, show } = openEntity(request);
      access.checkRead();
      if (request.query['ids'] !== undefined) {
        const ids = request.query['ids'].split(',').slice(0, IDS_AT_ONCE);
        const items = await show(await data.find(kind, ids));
        const { length } = items;
        return { items, total: length, page: 1, pageSize: length };
      }
      const {
        page = 1,
        pageSize = PAGE_SIZE,
        side,
        ...wanted
      } = fromQueryParams(request.query);
      if (side) requireSignedIn(request.visitor);
      const category = await data.catalogNameOf(wanted.filters?.['categoryId']);
      const all = await data.all(kind, wanted, { ...facts, category });
      const visible = await filterAsync(
        all,
        async (item) =>
          (await access.canFind(item, wanted)) &&
          (!side || (await access.isOn(side, item))),
      );
      const start = (page - 1) * pageSize;
      return {
        items: await show(visible.slice(start, start + pageSize)),
        total: visible.length,
        page,
        pageSize,
      };
    },
  );

  app.get<{ Params: EntityAddress }>(
    '/:entities/:id',
    { schema: { params: itemParams, response: { 200: anyItem } } },
    async (request) => {
      const { kind, access, data, show } = openEntity(request);
      access.checkRead();
      const item = await visibleItem(data, kind, request.params.id, access);
      const [shown] = await show([item]);
      return shown;
    },
  );

  app.post<{ Params: Pick<EntityAddress, 'entities'>; Body: Body }>(
    '/:entities',
    {
      bodyLimit: 200 * 1024,
      onRequest: async (request) => openEntity(request).access.checkCreate(),
      schema: {
        params: listParams,
        body: openObject,
        response: { 201: anyItem },
      },
    },
    async (request, reply) => {
      const { kind, access, visitor, market, data, facts } =
        openEntity(request);
      const seller = await sellerOf(data, listingIn(request.body));
      const signed = await toSeller(
        data,
        kind,
        withOwnMessages(access.sign(request.body, seller), visitor),
        seller,
      );
      const draft = await checks.ask({
        market,
        kind,
        changes: signed,
        visitor,
      });
      if (kind === 'listing') await checkSelling(market, draft);
      const category = await data.catalogNameOf(draft['categoryId']);
      const item = await data.create(kind, draft, { ...facts, category });
      market.history.created({
        kind,
        item,
        visitor,
        side: await access.sideOf(item),
      });
      onChange({ market, kind, item, visitor });
      reply.code(201);
      return access.show(item);
    },
  );

  app.put<{ Params: EntityAddress; Body: Body }>(
    '/:entities/:id',
    {
      bodyLimit: 200 * 1024,
      schema: {
        params: itemParams,
        body: openObject,
        response: { 200: anyItem },
      },
    },
    async (request) => {
      const { kind, access, visitor, market, data } = openEntity(request);
      const before = await visibleItem(data, kind, request.params.id, access);
      const asked = withoutEmptied(request.body);
      await access.checkChange(before, asked);
      const cleaned = withOwnMessages(access.clean(asked), visitor, before);
      const changes = await checks.ask({
        market,
        kind,
        before,
        changes: cleaned,
        visitor,
      });
      if (kind === 'listing') await checkSelling(market, changes, before);
      const item = await data.change(kind, before.id, changes);
      market.history.changed(
        { kind, item, visitor, side: await access.sideOf(before) },
        before,
      );
      onChange({ market, kind, item, before, visitor });
      return access.show(item);
    },
  );

  app.delete<{ Params: EntityAddress }>(
    '/:entities/:id',
    { schema: { params: itemParams, response: { 204: nothing } } },
    async (request, reply) => {
      const { kind, access, visitor, market, data } = openEntity(request);
      const item = await visibleItem(data, kind, request.params.id, access);
      await access.checkChange(item, {});
      await checks.ask({ market, kind, before: item, visitor });
      await data.remove(kind, item.id);
      market.history.removed({
        kind,
        item,
        visitor,
        side: await access.sideOf(item),
      });
      reply.code(204);
    },
  );
};

/** What an address is about, with what this visitor may do with it. */
export function openEntity({ params, visitor, market }: Asked) {
  const kind = KIND_BY_PLURAL.get(params.entities);
  if (!kind) throw new HttpError(404, "This doesn't exist");
  const { data, configuration } = market;
  const access = new EntityAccess(ENTITY_RULES[kind], visitor, lookUp(data));
  const facts = { language: configuration.language };
  const show = async (items: readonly Item[]) => {
    const shown = await showAll(access, items);
    if (kind !== 'category') return shown;
    const [categories, listings] = await Promise.all([
      data.all('category'),
      visibleListings(data, visitor),
    ]);
    return countListings(shown, categories, listings);
  };
  return { kind, access, visitor, market, data, facts, show };
}

/** A field somebody emptied arrives as `null`, and is one nobody filled in. */
const withoutEmptied = (changes: Body): Body =>
  Object.fromEntries(
    Object.entries(changes).map(([name, value]) => [name, value ?? undefined]),
  );

/** What there is for somebody who isn't signed in. */
export function publicListings(data: MarketData): Promise<readonly Item[]> {
  return visibleListings(data, {});
}

async function visibleListings(data: MarketData, visitor: Visitor) {
  const access = new EntityAccess(
    ENTITY_RULES['listing'],
    visitor,
    lookUp(data),
  );
  return filterAsync(await data.all('listing'), (item) => access.canSee(item));
}

/** Remembers during one request: a list often asks for the same listing. */
export function lookUp(data: MarketData): Lookup {
  const known = new Map<string, Promise<Item | undefined>>();
  return (kind, id) => {
    // An order and a listing can both be `demo:1`.
    const key = `${kind} ${id}`;
    const found = known.get(key) ?? data.find(kind, [id]).then(([one]) => one);
    known.set(key, found);
    return found;
  };
}

/** Somebody who may not see it hears the same as when it doesn't exist. */
export async function visibleItem(
  data: MarketData,
  kind: string,
  id: string,
  access: EntityAccess,
): Promise<Item> {
  const item = await data.findOne(kind, id);
  if (await access.canSee(item)) return item;
  throw new HttpError(404, "This doesn't exist");
}

/** What a draft is about. An order is about whatever is on its first line. */
function listingIn(draft: Body): unknown {
  const lines = draft['lines'];
  const [first] = Array.isArray(lines) ? lines : [];
  return draft['listingId'] ?? (first as Body | undefined)?.['listingId'];
}

async function sellerOf(
  data: MarketData,
  listingId: unknown,
): Promise<string | undefined> {
  if (typeof listingId !== 'string') return undefined;
  const listing = await data.findOne('listing', listingId);
  return listing['sellerId'] as string | undefined;
}

/** Who writes about a listing knows the shop, and not always the person behind it. */
async function toSeller(
  data: MarketData,
  kind: string,
  draft: Body,
  sellerId: string | undefined,
): Promise<Body> {
  if (kind !== 'conversation' || draft['withId'] || !sellerId) return draft;
  const [seller] = await data.find('seller', [sellerId]);
  return { ...draft, withId: seller?.['userId'] };
}

async function showAll(access: EntityAccess, items: readonly Item[]) {
  const visible = await filterAsync(items, (item) => access.canSee(item));
  return Promise.all(visible.map((item) => access.show(item)));
}

async function filterAsync<T>(
  items: readonly T[],
  isWanted: (item: T) => Promise<boolean>,
): Promise<T[]> {
  const wanted = await Promise.all(items.map(isWanted));
  return items.filter((_, index) => wanted[index]);
}
