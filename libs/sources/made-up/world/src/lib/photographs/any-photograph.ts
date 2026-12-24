import type { Picture } from '@marketplace/core/media/util';
import type { Motif } from '../goods';
import { photographedOf } from './photographed';
import { placeOf, placePictures } from './places';

/** What a photograph should show: any of a type of listing, or one of its kinds. */
export interface Subject {
  /** As the markets call their listing types, or `store` and `farm`. */
  readonly type: string;
  readonly kind?: string;
}

/** What comes closest, for whoever only knows a motif. */
const CLOSEST: Readonly<Partial<Record<Motif, Subject>>> = {
  appliance: { type: 'kitchen', kind: 'Small appliances' },
  bag: { type: 'fashion', kind: 'Bags' },
  bicycle: { type: 'sport-toy', kind: 'Sports' },
  boat: { type: 'sport-toy', kind: 'Models' },
  book: { type: 'collectible', kind: 'Books and paper' },
  bottle: { type: 'grocery', kind: 'Drinks' },
  box: { type: 'other', kind: 'Boxes' },
  camera: { type: 'electronics', kind: 'Cameras' },
  car: { type: 'car' },
  chair: { type: 'furniture', kind: 'Seating' },
  coin: { type: 'collectible' },
  frame: { type: 'art', kind: 'Paintings' },
  gear: { type: 'tool', kind: 'Workshop' },
  house: { type: 'house' },
  instrument: { type: 'sport-toy', kind: 'Music' },
  lamp: { type: 'home-decor', kind: 'Lamps' },
  landscape: { type: 'farm' },
  person: { type: 'course' },
  phone: { type: 'electronics', kind: 'Computers and games' },
  plant: { type: 'tool', kind: 'Garden' },
  plate: { type: 'grocery', kind: 'Fresh' },
  screen: { type: 'electronics', kind: 'Computers and games' },
  speaker: { type: 'electronics', kind: 'Audio' },
  ticket: { type: 'ticket' },
  tool: { type: 'tool', kind: 'Hand tools' },
  truck: { type: 'store' },
  watch: { type: 'watch' },
};

/** Always the same one for a number. Nothing for what nobody took a picture of. */
export function anyPhotograph(
  motif: Motif,
  subject: Subject | undefined,
  which: number,
  view: number,
  alt: string,
): Picture | undefined {
  const own = subject && photographOf(subject, which, view, alt);
  const closest = CLOSEST[motif];
  return own ?? (closest && photographOf(closest, which, view, alt));
}

function photographOf(
  { type, kind }: Subject,
  which: number,
  view: number,
  alt: string,
): Picture | undefined {
  const place = placeOf(type);
  if (place) {
    const pictures = placePictures(place, which, alt, kind);
    return pictures[view % pictures.length];
  }
  // A mood such as "New in" can be any of them.
  const all = photographedOf(type);
  const ofKind = all.filter((one) => one.kind === kind);
  const things = ofKind.length ? ofKind : all;
  return things.at(which % things.length)?.pictures(alt)[0];
}
