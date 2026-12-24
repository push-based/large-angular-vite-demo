import { FastifyPluginAsync } from 'fastify';
import { AuthenticationSource } from '@marketplace/core/authentication/contract';
import {
  ChangeListeners,
  LateSales,
  announceChanges,
} from '@marketplace/server/entities';
import { HttpError, sendError, sendMissing } from '@marketplace/server/http';
import {
  LiveHub,
  liveRoutes,
  remindAboutSale,
  tellEverybody,
  tellPeople,
  tellPerson,
} from '@marketplace/server/live';
import {
  MadeUpPeople,
  noticeWhoLooks,
} from '@marketplace/server/made-up-people';
import { mapRoutes } from '@marketplace/server/maps';
import { MarketDefinition } from '@marketplace/server/markets';
import { NewMarket, marketListRoutes } from '@marketplace/server/publishing';
import { marketRoutes } from './markets/market-routes';
import { expandModules } from '@marketplace/server/domains';
import {
  SourcesFor,
  knowMarkets,
  openMarket,
} from '@marketplace/server/open-market';
import {
  MediaStore,
  fileRoutes,
  uploadRoutes,
} from '@marketplace/server/media';
import { reportRoutes } from '@marketplace/server/reports';
import { RequestStore } from '@marketplace/server/requests';
import { sessionRoutes } from '@marketplace/server/sign-in';
import { Storage, memoryStorage } from '@marketplace/toolkit/storage';
import {
  SessionStore,
  SessionStoreOptions,
  knowVisitors,
} from '@marketplace/server/session';
import { TrackedEvents, trackingRoutes } from '@marketplace/server/tracking';

export interface ApiOptions {
  readonly markets: readonly MarketDefinition[];
  readonly sourcesFor: SourcesFor;
  /** Who a demo can be tried as. Nobody, where real people sign in. */
  readonly demoPeople?: readonly DemoPerson[];
  /** Others bid, buy and answer while somebody looks. Never where people do that themselves. */
  readonly isLively?: boolean;
  /** Keeps what people did. In memory unless somebody says otherwise. */
  readonly storage?: Storage;
  readonly sessions?: Pick<SessionStoreOptions, 'length' | 'idle'>;
}

export interface DemoPerson {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly password: string;
  readonly role: string;
}

/** Whatever else a source knows about them stays here. */
const demoPerson = {
  type: 'object',
  properties: Object.fromEntries(
    ['name', 'email', 'password', 'role'].map((name) => [
      name,
      { type: 'string' },
    ]),
  ),
} as const;

/** The backend for this one frontend: everything under `/api`. */
export const api: FastifyPluginAsync<ApiOptions> = async (
  app,
  {
    markets,
    sourcesFor,
    demoPeople = [],
    isLively = false,
    storage = memoryStorage(),
    sessions: sessionLimits,
  },
) => {
  const start = (one: MarketDefinition) =>
    openMarket(one, { sourcesFor, expandModules, log: app.log, storage });
  const open = new Map(
    markets.map((one) => [one.configuration.market, start(one)]),
  );
  const sessions = new SessionStore(Date.now, {
    ...sessionLimits,
    saved: storage.records('sessions'),
  });
  const hub = new LiveHub();
  const media = new MediaStore(undefined, undefined, storage.records('media'));

  await knowVisitors(app, sessions);
  app.setErrorHandler(sendError);
  app.setNotFoundHandler(sendMissing);
  // Only the beacon talks in plain text.
  app.removeContentTypeParser('text/plain');

  knowMarkets(app, open);

  await app.register(sessionRoutes, {
    prefix: '/session',
    sessions,
    storage,
    authentication: (name) => {
      const market = open.get(name ?? '') ?? [...open.values()][0];
      const source =
        market?.data.service<AuthenticationSource>('authentication');
      if (!source) throw new HttpError(503, 'Nobody can sign in right now');
      return source;
    },
    onEnd: (id) => hub.closeSession(id),
  });
  await app.register(liveRoutes, { prefix: '/events', hub });
  await app.register(trackingRoutes, {
    prefix: '/tracking',
    events: new TrackedEvents(),
  });
  await app.register(fileRoutes, { prefix: '/media/files', store: media });
  await app.register(uploadRoutes, { prefix: '/media/uploads', store: media });
  await app.register(mapRoutes, { prefix: '/maps' });
  await app.register(reportRoutes, { prefix: '/reports' });

  await app.register(marketListRoutes, {
    markets: open,
    start,
    saved: storage.records<NewMarket>('markets'),
  });
  app.get(
    '/demo-people',
    { schema: { response: { 200: { type: 'array', items: demoPerson } } } },
    async (_request, reply) => {
      reply.header('Cache-Control', 'public, max-age=60');
      return demoPeople;
    },
  );
  const listeners = new ChangeListeners((error, what) =>
    app.log.error(error, what),
  );
  const onChange = announceChanges({
    tell: async (change) => {
      listeners.tell(change);
      await Promise.all([tellPeople(hub, change), tellEverybody(hub, change)]);
    },
    log: app.log,
  });
  if (isLively) {
    const others = new MadeUpPeople({
      markets: open,
      hub,
      onChange,
      report: (error, what) => app.log.error(error, what),
      played: demoPeople.map(({ id }) => id),
    });
    listeners.add((change) => others.hear(change));
    noticeWhoLooks(app, others);
    const stopOthers = others.start();
    app.addHook('onClose', async () => stopOthers());
  }
  const lateSales = new LateSales({
    markets: open,
    onChange,
    remind: (market, order) => remindAboutSale(hub, market, order),
    report: (error, what) => app.log.error(error, what),
  });
  const stop = lateSales.start();
  app.addHook('onClose', async () => stop());
  await app.register(marketRoutes, {
    prefix: '/markets/:market',
    markets: open,
    requests: new RequestStore(undefined, storage.records('requests')),
    onChange,
    listeners,
    tell: (personId, notification, market) =>
      tellPerson(hub, personId, notification, market),
    signOut(personId, sellerId, market) {
      const { market: name } = market.configuration;
      for (const { id } of sessions.whereWorkingFor(personId, sellerId, name)) {
        sessions.close(id);
        hub.closeSession(id);
      }
    },
  });
};
