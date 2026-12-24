import { draw } from '@marketplace/sources/made-up/world';
import { toImage } from './formats';
import type {
  FileAnnouncement,
  UploadState,
  UploadTicketRecord,
} from './uploads';

const QUARTER_HOUR = 15 * 60_000;

/**
 * Takes in files for the stand-in. No browser reaches an address there, so every file
 * counts as arrived, and a picture of the demo is shown in its place.
 */
export class UploadDesk {
  private readonly files = new Map<
    string,
    { readonly file: FileAnnouncement; readonly until: number }
  >();
  private handedOut = 0;

  constructor(
    private readonly market: string,
    private readonly now: () => Date,
  ) {}

  async answer(request: Request, ticket?: string): Promise<Response> {
    if (!ticket)
      return Response.json(
        this.open((await request.json()) as FileAnnouncement),
        { status: 201 },
      );
    const known = this.files.get(ticket);
    if (!known || this.now().getTime() > known.until) {
      return Response.json(
        { error: { message: `There is no upload ${ticket}` } },
        { status: 404 },
      );
    }
    if (request.method === 'DELETE') {
      this.files.delete(ticket);
      return new Response(null, { status: 204 });
    }
    return Response.json(this.look(known.file));
  }

  private open(file: FileAnnouncement): UploadTicketRecord {
    const ticket = `up-${++this.handedOut}`;
    const until = this.now().getTime() + QUARTER_HOUR;
    this.files.set(ticket, { file, until });
    return {
      ticket,
      upload_url: `https://media.invalid/in/${this.market}/${ticket}`,
      expires_ms: until,
    };
  }

  private look({ filename, mime, bytes }: FileAnnouncement): UploadState {
    // The same name always gets the same colour.
    const hue =
      [...filename].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) %
      360;
    const image = toImage(draw({ motif: 'landscape', hue, alt: '' }));
    return { state: 'stored', mime, bytes, image };
  }
}
