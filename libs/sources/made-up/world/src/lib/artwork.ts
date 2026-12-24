import type { Picture } from '@marketplace/core/media/util';
import type { Motif } from './goods';
import { Subject, anyPhotograph } from './photographs/any-photograph';
import { someShoe } from './shoe-pictures';

/** Drawn for this demo, on a sheet of 96 by 72. `b` is the body, `d` the darker details. */
const SHAPES: Readonly<
  Record<Motif, readonly [body: string, details: string]>
> = {
  appliance: ['M34 14h28v44H34z', 'M38 18h20v6H38zM48 32a9 9 0 1 0 .1 0z'],
  bag: ['M28 30h40l5 28H23z', 'M38 30c0-16 20-16 20 0h-4c0-10-12-10-12 0z'],
  bicycle: [
    'M30 36a11 11 0 1 0 .1 0zm0 5a6 6 0 1 1-.1 0zM66 36a11 11 0 1 0 .1 0zm0 5a6 6 0 1 1-.1 0z',
    'M29 46l9-18h20l9 18-3 1-8-16-12 17H30zM34 24h10v4H34zM56 22h9v4h-7z',
  ],
  boat: ['M20 46h56l-9 13H30z', 'M46 12h3v32h-3zM52 16l18 26H52zM43 22v20H28z'],
  book: [
    'M28 14h36a4 4 0 0 1 4 4v40H32a4 4 0 0 1-4-4z',
    'M34 22h26v4H34zM34 30h18v3H34zM32 52h36v3H32z',
  ],
  bottle: [
    'M42 24h12c0 6 6 8 6 14v20H36V38c0-6 6-8 6-14z',
    'M43 12h10v10H43zM36 42h24v9H36z',
  ],
  box: [
    'M24 28l24-10 24 10v26L48 64 24 54z',
    'M24 28l24 10 24-10-3-1-21 9-21-9zM47 38h2v26h-2z',
  ],
  camera: [
    'M22 26h14l4-7h16l4 7h14v32H22z',
    'M48 31a11 11 0 1 0 .1 0zM66 30h4v4h-4z',
  ],
  car: [
    'M18 44l6-3 8-13h26l12 13 9 3v9H18z',
    'M35 31h11v9H29zM49 31h8l8 9H49zM31 47a7 7 0 1 0 .1 0zM66 47a7 7 0 1 0 .1 0z',
  ],
  chair: [
    'M30 14h30v26H30zM26 38h40v9H26z',
    'M29 47h4v15h-4zM59 47h4v15h-4zM35 19h20v3H35z',
  ],
  coin: [
    'M48 14a22 22 0 1 0 .1 0z',
    'M48 19a17 17 0 1 0 .1 0zm0 3a14 14 0 1 1-.1 0zM45 29h6v14h-6z',
  ],
  frame: ['M22 14h52v44H22z', 'M27 19h42v34H27zm3 31h36L54 32l-8 11-6-6z'],
  gear: [
    'M48 16a20 20 0 1 0 .1 0zm0 12a8 8 0 1 1-.1 0z',
    'M45 10h6v7h-6zM45 55h6v7h-6zM22 33h7v6h-7zM67 33h7v6h-7z',
  ],
  house: [
    'M26 34h44v26H26z',
    'M20 36l28-22 28 22-3 3-25-19-25 19zM44 44h9v16h-9zM31 42h7v7h-7zM58 42h7v7h-7z',
  ],
  instrument: [
    'M40 34c-12 2-14 24 2 26s22-14 14-22c-5-5-10-5-16-4z',
    'M54 38l18-24 4 3-18 24zM44 45a4 4 0 1 0 .1 0z',
  ],
  lamp: ['M36 14h24l8 22H28z', 'M46 36h4v20h-4zM36 56h24v4H36z'],
  landscape: [
    'M14 58l22-34 14 20 8-10 24 24z',
    'M68 14a6 6 0 1 0 .1 0zM14 56h68v6H14z',
  ],
  paw: [
    'M48 36c-9 0-16 11-14 18 2 6 9 3 14 3s12 3 14-3c2-7-5-18-14-18z',
    'M30 26a5 6 0 1 0 .1 0zM42 15a5 7 0 1 0 .1 0zM54 15a5 7 0 1 0 .1 0zM66 26a5 6 0 1 0 .1 0z',
  ],
  person: ['M26 62c0-30 44-30 44 0z', 'M48 14a11 11 0 1 0 .1 0z'],
  phone: [
    'M36 10h24a3 3 0 0 1 3 3v46a3 3 0 0 1-3 3H36a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z',
    'M36 16h24v36H36zM46 55h4v4h-4z',
  ],
  plane: [
    'M46 8c4 0 5 6 5 14l26 18v6l-26-8v12l7 6v4l-12-3-12 3v-4l7-6V38l-26 8v-6l26-18c0-8 1-14 5-14z',
    'M44 14h4v6h-4z',
  ],
  plant: [
    'M36 44h24l-4 18H40z',
    'M47 44V28c-10 2-17-4-17-14 10 0 16 4 18 10 2-8 8-13 18-12 0 10-7 16-16 16v16z',
  ],
  plate: [
    'M48 14a22 22 0 1 0 .1 0z',
    'M48 22a14 14 0 1 0 .1 0zM16 16h3v42h-3zM77 16h3v42h-3z',
  ],
  record: [
    'M48 12a24 24 0 1 0 .1 0z',
    'M48 28a8 8 0 1 0 .1 0zm0 6a2 2 0 1 1-.1 0zM48 17a19 19 0 0 1 18 14l-3 1a16 16 0 0 0-15-12z',
  ],
  ring: [
    'M48 26a18 18 0 1 0 .1 0zm0 6a12 12 0 1 1-.1 0z',
    'M40 10h16l5 7-13 13-13-13z',
  ],
  screen: [
    'M20 14h56v36H20z',
    'M24 18h48v28H24zM42 50h12v6H42zM34 56h28v4H34z',
  ],
  shirt: [
    'M36 14l12 5 12-5 16 10-6 12-7-3v27H33V33l-7 3-6-12z',
    'M42 16c2 8 10 8 12 0l-6 3zM54 32h6v6h-6z',
  ],
  shoe: [
    'M18 28c8 6 14 4 18-2l18 18 18 4c4 1 5 5 5 8H18z',
    'M18 53h59v5H18zM40 30l6 1-3 4zM46 36l6 1-3 4z',
  ],
  speaker: [
    'M32 10h32v52H32z',
    'M48 34a11 11 0 1 0 .1 0zM48 15a6 6 0 1 0 .1 0z',
  ],
  ticket: [
    'M18 22h60v9a5 5 0 0 0 0 10v9H18v-9a5 5 0 0 0 0-10z',
    'M58 24h2v5h-2zM58 33h2v5h-2zM58 42h2v5h-2zM26 29h24v4H26zM26 38h16v3H26z',
  ],
  tool: ['M24 18l8-6 12 12-8 8z', 'M36 30l6-6 32 30-7 7z'],
  truck: [
    'M14 22h40v28H14zM57 30h13l10 11v9H57z',
    'M61 33h8l6 8H61zM28 46a7 7 0 1 0 .1 0zM68 46a7 7 0 1 0 .1 0z',
  ],
  watch: [
    'M40 8h16l2 12H38zM38 52h20l-2 12H40z',
    'M48 19a17 17 0 1 0 .1 0zm0 4a13 13 0 1 1-.1 0zM47 28h3v8l6 4-2 2-7-5z',
  ],
};

export interface Drawing {
  readonly motif: Motif;
  /** What a photograph has to show, for whoever knows more than the motif. */
  readonly subject?: Subject;
  /** From 0 to 359: the same thing in another color. */
  readonly hue: number;
  /** Another look at the same thing: 0 is all of it, the others come closer. */
  readonly view?: number;
  readonly alt: string;
}

const VIEWS = [
  '',
  'translate(-34 -22) scale(1.6)',
  'translate(96 0) scale(-1 1)',
  'translate(-70 -40) scale(2.2)',
];

/** A picture that belongs to nobody else: a photograph of what we have some of, or a drawing. */
export function draw({ motif, subject, hue, view = 0, alt }: Drawing): Picture {
  if (motif === 'shoe') return someShoe(hue, view, alt);
  const photograph = anyPhotograph(motif, subject, hue, view, alt);
  if (photograph) return photograph;
  const [body, details] = SHAPES[motif];
  const look = VIEWS[view % VIEWS.length];
  return picture(
    `<path fill='hsl(${hue} 32% ${90 - view * 3}%)' d='M0 0h96v72H0z'/>` +
      `<path fill='hsl(${hue} 26% ${80 - view * 3}%)' d='M0 58h96v14H0z'/>` +
      `<g transform='${look}'><path fill='hsl(${hue} 48% 52%)' d='${body}'/>` +
      `<path fill='hsl(${(hue + 20) % 360} 40% 26%)' fill-rule='evenodd' d='${details}'/></g>`,
    alt,
  );
}

/** Two letters on a color, for shops and companies. */
export function drawLogo(name: string, hue: number): Picture {
  const letters = name
    .replace(/[^A-Za-z ]/g, '')
    .split(/ +/)
    .map((word) => word[0]);
  return picture(
    `<path fill='hsl(${hue} 45% 34%)' d='M0 0h96v72H0z'/>` +
      `<text x='48' y='49' font-family='sans-serif' font-size='36' font-weight='700' text-anchor='middle' fill='hsl(${hue} 60% 92%)'>${letters.slice(0, 2).join('')}</text>`,
    name,
  );
}

function picture(shapes: string, alt: string): Picture {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 72' width='960' height='720'>${shapes}</svg>`;
  // Only what an address can't hold. Encoding everything would double its size.
  const src = `data:image/svg+xml,${svg.replace(/[%#<>]/g, encodeURIComponent)}`;
  return { src, alt, width: 960, height: 720 };
}
