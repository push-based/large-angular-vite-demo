import { mergeConfiguration } from '@marketplace/core/configuration/util';
import {
  UploadState,
  createMediaHostConnection,
} from '@marketplace/sources/media-host/connection';
import { createMediaHostMediaSource } from './create-media-host-media-source';

const harbour = mergeConfiguration({ market: 'harbour' });
const pier = {
  market: 'harbour',
  name: 'pier.jpg',
  type: 'image/jpeg',
  size: 5_000,
};
const stored: UploadState = {
  state: 'stored',
  mime: 'image/jpeg',
  bytes: 5_000,
  image: {
    url: 'https://media.invalid/pier.jpg',
    alt_text: null,
    dimensions: [800, 600],
  },
};

describe(createMediaHostMediaSource, () => {
  it('sends the browser straight to the host, and turns what arrived into a picture', async () => {
    const { source } = setup(stored);

    const { id, url } = await source.prepareUpload(pier);

    expect(url).toBe('https://media.invalid/in/harbour/up-1');
    expect(await source.finishUpload(id)).toEqual({
      src: 'https://media.invalid/pier.jpg',
      alt: '',
      width: 800,
      height: 600,
    });
  });

  it('asks nobody about a kind of file we can’t use', async () => {
    const { source, asked } = setup(stored);
    const program = {
      ...pier,
      name: 'pier.exe',
      type: 'application/x-msdownload',
    };

    await expect(source.prepareUpload(program)).rejects.toMatchObject({
      status: 422,
      message: 'pier.exe is not a kind of file we can use',
    });
    await expect(
      source.prepareUpload({ ...pier, size: 30_000_000 }),
    ).rejects.toMatchObject({
      message: 'pier.jpg is larger than 20 MB',
    });
    expect(asked).toEqual([]);
  });

  it('says so while the file is on its way', async () => {
    const { source } = setup({ state: 'waiting' });
    const { id } = await source.prepareUpload(pier);

    await expect(source.finishUpload(id)).rejects.toMatchObject({
      status: 409,
    });
  });

  it('refuses something else than what was announced, and has it deleted', async () => {
    const { source, asked } = setup({ ...stored, bytes: 900_000 });
    const { id } = await source.prepareUpload(pier);

    await expect(source.finishUpload(id)).rejects.toMatchObject({
      status: 422,
    });

    expect(asked).toEqual([
      'POST /api/v1/harbour/uploads',
      'GET /api/v1/harbour/uploads/up-1',
      'DELETE /api/v1/harbour/uploads/up-1',
    ]);
  });

  it('shows a picture of the demo as long as there is no real host', async () => {
    const source = createMediaHostMediaSource(
      harbour,
      createMediaHostConnection(),
    );

    const { id } = await source.prepareUpload(pier);

    expect(await source.finishUpload(id)).toMatchObject({
      src: expect.stringMatching(/^\/demo\/.+\.avif$/),
      width: 1200,
    });
  });

  it('doesn’t know an upload nobody announced', async () => {
    await expect(
      setup(stored).source.finishUpload('up-9'),
    ).rejects.toMatchObject({ status: 404 });
  });
});

/** A host where every file looks like this once it arrived. */
function setup(arrival: UploadState) {
  const asked: string[] = [];
  const ticket = {
    ticket: 'up-1',
    upload_url: 'https://media.invalid/in/harbour/up-1',
    expires_ms: 0,
  };
  const answers: Readonly<Record<string, () => Response>> = {
    POST: () => Response.json(ticket, { status: 201 }),
    GET: () => Response.json(arrival),
    DELETE: () => new Response(null, { status: 204 }),
  };
  const connection = createMediaHostConnection({
    fetch: async (input, init) => {
      const { method, url } = new Request(input, init);
      asked.push(`${method} ${new URL(url).pathname}`);
      return answers[method]();
    },
  });
  return { source: createMediaHostMediaSource(harbour, connection), asked };
}
