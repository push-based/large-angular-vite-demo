import type { Picture } from '@marketplace/core/media/util';
import type { DemoStart } from '@marketplace/sources/demo/connection';
import { type Chance, draw } from '@marketplace/sources/made-up/world';
import type { MediaAsset } from '@marketplace/entities/media-asset/model';

/** Without what is worked out each time: names that follow from the rest. */
export type MediaAssetRecord = Omit<MediaAsset, 'ownerName'>;

/** The one film the demo has. */
const FILM = { address: '/demo/workshop.mp4', seconds: 24, bytes: 260_497 };
const PRESS_PICTURES = [
  [
    'house',
    'The main office in the evening',
    'Der Hauptsitz am Abend',
    'La sede por la tarde',
  ],
  ['tool', 'In the workshop', 'In der Werkstatt', 'En el taller'],
  [
    'landscape',
    'Where the first market stood',
    'Wo der erste Markt stand',
    'Donde estuvo el primer mercado',
  ],
  [
    'box',
    'All eleven box sizes',
    'Alle elf Kartongrößen',
    'Los once tamaños de caja',
  ],
  ['truck', 'Ready to leave', 'Kurz vor der Abfahrt', 'A punto de salir'],
  [
    'screen',
    'The app on a tablet',
    'Die App auf einem Tablet',
    'La aplicación en una tableta',
  ],
  [
    'bicycle',
    'By bicycle through the old town',
    'Mit dem Rad durch die Altstadt',
    'En bici por el casco antiguo',
  ],
  [
    'ticket',
    'The hall of the yearly meeting',
    'Der Saal der Jahresversammlung',
    'La sala de la reunión anual',
  ],
  [
    'coin',
    'The first euro, framed',
    'Der erste Euro, gerahmt',
    'El primer euro, enmarcado',
  ],
] as const;

/** Files on the first day, the same ones every time the server starts. */
export function makeMediaAssets(
  demo: DemoStart,
  chance: Chance,
): readonly MediaAssetRecord[] {
  const { language, listings } = demo.world;
  const ofSellers = listings
    .slice(0, 120)
    .map(({ title, pictures, sellerId }, index) => {
      const view = index % 3;
      const picture = pictures[view] ?? pictures[0];
      // The one film the demo has, about a few of them.
      const isFilm = index % 24 === 5;
      const words = title.toLowerCase().replace(/[^a-z\d]+/g, '-');
      const name = isFilm
        ? `${words}-film.mp4`
        : `${words}-${view + 1}${endingOf(picture)}`;
      return {
        id: `demo:${index + 1}`,
        status: chance.weighted({
          ready: 18,
          processing: 1,
          rejected: 1,
          archived: 2,
        }),
        name,
        kind: isFilm ? ('video' as const) : ('image' as const),
        picture,
        address: isFilm ? FILM.address : picture.src,
        seconds: isFilm ? FILM.seconds : undefined,
        alt: picture.alt,
        credit: chance.happens(0.4) ? 'Studio Orrin' : undefined,
        folder: chance.pick(['Products', 'Guides', 'Banners']),
        tags: chance.some(['front', 'detail', 'outdoor', 'studio'], 2),
        bytes: isFilm ? FILM.bytes : sizeOf(picture),
        ownerId:
          demo.world.sellers.find(({ id }) => id === sellerId)?.userId ??
          'demo:2',
        uploadedAt: demo.at(-chance.mostlyLow(0, 400)),
      };
    });
  // Free for everybody who writes about the company.
  const forThePress = PRESS_PICTURES.map(([motif, ...names], index) => {
    const alt = names[['en', 'de', 'es'].indexOf(language)] ?? names[0];
    const picture = draw({
      motif,
      hue: (index * 53 + 20) % 360,
      view: index % 3,
      alt,
    });
    return {
      id: `demo:${ofSellers.length + index + 1}`,
      status: 'ready' as const,
      name: `press-${String(index + 1).padStart(2, '0')}${endingOf(picture)}`,
      kind: 'image' as const,
      picture,
      address: picture.src,
      alt,
      credit: ['Studio Orrin', 'Lindis Farrow', 'Archive'][index % 3],
      folder: 'Press',
      tags: ['press'],
      bytes: sizeOf(picture),
      ownerId: 'demo:3',
      uploadedAt: demo.at(-20 * (index + 1)),
    };
  });
  return [...ofSellers, ...forThePress];
}

/** Drawings are part of their address, photographs are files. */
const endingOf = ({ src }: Picture) => /\.[a-z]+$/.exec(src)?.[0] ?? '.svg';
/** About what a photograph of this size takes. */
const sizeOf = ({ src, width, height }: Picture) =>
  src.startsWith('data:') ? src.length : Math.round((width * height) / 14);
