import fastifyStatic from '@fastify/static';
import { FastifyInstance } from 'fastify';
import { IncomingMessage, ServerResponse } from 'node:http';
import { SESSION_COOKIE } from '@marketplace/server/session';

export interface PagesOptions {
  /** The folder with everything the browser downloads. */
  readonly files: string;
  /** Draws a page into the response, or says that there is none. */
  readonly draw: (
    request: IncomingMessage,
    response: ServerResponse,
  ) => Promise<boolean>;
}

/**
 * With a part of their content in their name, so they never change. Vite's have
 * small letters too, but a folder of their own.
 */
const HASHED = /[\\/]assets[\\/].+-[\w-]{8}\.\w+$|-[A-Z0-9]{8}\.\w+$/;

/**
 * The files of the app, and a page for every other address. Not a plugin of its
 * own: whatever no route wants has to end up here.
 */
export function servePages(
  app: FastifyInstance,
  { files, draw }: PagesOptions,
): void {
  // A route for each file. One for all of them compares every request with the
  // whole folder, which is slow with thousands of chunks, and it would take
  // the addresses of pages.
  app.register(fastifyStatic, {
    root: files,
    wildcard: false,
    index: false,
    cacheControl: false,
    setHeaders: (reply, path) => {
      reply.header(
        'Cache-Control',
        HASHED.test(path)
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=3600',
      );
    },
  });

  app.setNotFoundHandler(async (request, reply) => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      return reply.code(404).send();
    }
    const { raw: response } = reply;
    for (const [name, value] of Object.entries({
      ...reply.getHeaders(),
      ...pageHeaders(request.headers.cookie),
    })) {
      if (value !== undefined) response.setHeader(name, value);
    }
    // Angular writes to Node's own response, so Fastify has to let go of it.
    reply.hijack();
    try {
      const isDrawn = await draw(request.raw, response);
      if (!isDrawn) response.writeHead(404).end();
    } catch (error) {
      // Nobody else ends this response anymore.
      request.log.error(error, `page ${request.url}`);
      if (!response.headersSent) {
        response.writeHead(500, { 'Cache-Control': 'no-store' });
      }
      response.end();
    }
    return reply;
  });
}

/**
 * A page is the same for every visitor and every device, so a proxy may keep it
 * for a minute. Who is signed in and which language somebody chose are cookies.
 */
function pageHeaders(cookies = ''): Record<string, string> {
  const isPersonal = cookies
    .split('; ')
    .some((one) => one.startsWith(`${SESSION_COOKIE}=`));
  return {
    'Cache-Control': isPersonal
      ? 'private, no-store'
      : 'public, max-age=0, s-maxage=60, stale-while-revalidate=600',
    Vary: 'Cookie',
  };
}
