import type { FastifyInstance } from 'fastify';
import type { MadeUpPeople } from './made-up-people';

const ONE_LISTING = /\/markets\/([^/?]+)\/listings\/([^/?]+)(?:\?|$)/;

/** Whoever opens a listing asks for it. That it was somebody is all this notices. */
export function noticeWhoLooks(
  app: FastifyInstance,
  people: MadeUpPeople,
): void {
  app.addHook('onResponse', async ({ method, url }, { statusCode }) => {
    if (method !== 'GET' || statusCode !== 200) return;
    const [, market, listingId] = ONE_LISTING.exec(url) ?? [];
    if (listingId) people.seen(market, decodeURIComponent(listingId));
  });
}
