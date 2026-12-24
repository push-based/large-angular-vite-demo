import { FastifyPluginAsync } from 'fastify';
import { LiveHub } from './live-hub';

/** Proxies end a connection on which nothing happens. */
const HEARTBEAT = 25_000;
const CONNECTIONS_PER_PERSON = 8;
/** A whole office can share one address. */
const VISITORS_PER_ADDRESS = 60;

/**
 * `GET /events?market=…`: one connection per tab. Whoever is signed in hears
 * what is for them, and everybody what is public in the market they look at.
 */
export const liveRoutes: FastifyPluginAsync<{ readonly hub: LiveHub }> = async (
  app,
  { hub },
) => {
  // Not `onClose`: that waits for open requests, and these never end by themselves.
  app.addHook('preClose', async () => hub.closeAll());

  app.get<{ Querystring: { readonly market?: string } }>(
    '/',
    {
      schema: {
        querystring: {
          type: 'object',
          properties: { market: { type: 'string', maxLength: 100 } },
        },
      },
    },
    async ({ visitor: { session, user }, raw: request, query, ip }, reply) => {
      const { market } = query;
      const isTooMany = user
        ? hub.countFor(user.id) >= CONNECTIONS_PER_PERSON
        : hub.countFrom(ip) >= VISITORS_PER_ADDRESS;
      // 204 tells a browser not to try again, unlike an error.
      if ((!user && !market) || isTooMany) return reply.code(204).send();
      const { raw: response } = reply.hijack();
      response.writeHead(200, {
        ...(reply.getHeaders() as Record<string, string>),
        'Content-Type': 'text/event-stream; charset=utf-8',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });
      response.write('retry: 3000\n\n');

      const heartbeat = setInterval(() => response.write(':\n\n'), HEARTBEAT);
      const remove = hub.add({
        personId: user?.id,
        sessionId: session?.id,
        market,
        address: user ? undefined : ip,
        // JSON has no line breaks of its own, which would end the message.
        send: (topic, message) =>
          response.write(
            `event: ${topic}\ndata: ${JSON.stringify(message)}\n\n`,
          ),
        close: () => response.end(),
      });
      request.on('close', () => {
        clearInterval(heartbeat);
        remove();
      });
      return reply;
    },
  );
};
