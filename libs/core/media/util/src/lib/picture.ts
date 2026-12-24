/** An image that is ready to show. */
export interface Picture {
  /** Where the original is, such as `/media/demo/12.jpg`. */
  readonly src: string;
  /** What is on it, for people who can't see it. Empty when it only decorates. */
  readonly alt: string;
  /** Of the original, in pixels. They keep its place free while it loads. */
  readonly width: number;
  readonly height: number;
  /** The color people would say it has, such as `#c4212b`. Pages set the scene with it. */
  readonly color?: string;
  /** Only the thing itself, with nothing behind it. It is always shown whole. */
  readonly isCutOut?: boolean;
  /** Smaller files that exist already, for a host that can't make them. */
  readonly smaller?: readonly SmallerPicture[];
  /** The same thing from all around, for people to turn. */
  readonly turntable?: Turntable;
}

export interface SmallerPicture {
  readonly src: string;
  readonly width: number;
}

/** Pictures from all around on one sheet, from the top left, row by row. */
export interface Turntable {
  readonly src: string;
  readonly columns: number;
  readonly rows: number;
}

/** How much of the screen an image takes: `{ phone: '100vw', desktop: '50vw' }`. */
export interface PictureSizes {
  readonly phone: string;
  readonly desktop: string;
}

/** Few enough to be cached, close enough together to waste little. */
const WIDTHS = [160, 320, 480, 640, 960, 1280, 1920, 2560];
const DESKTOP = '(min-width: 900px)';

/** The same image, made smaller by the media host. */
export function resizedTo(src: string, width: number): string {
  if (!canResize(src)) return src;
  const [address, place] = src.split('#');
  const sized = `${address}${address.includes('?') ? '&' : '?'}w=${width}`;
  return place ? `${sized}#${place}` : sized;
}

/** What nobody should cut off, from the top left: 0.5 and 0.5 is the middle. */
export interface FocusPoint {
  readonly x: number;
  readonly y: number;
}

const MIDDLE: FocusPoint = { x: 0.5, y: 0.5 };
const FOCUS = /#focus=([\d.]+),([\d.]+)$/;

/**
 * Where to look in a picture. It is part of the address, behind the `#`: no
 * server sees it, and it goes wherever the picture goes.
 */
export function focusOf({ src }: Pick<Picture, 'src'>): FocusPoint {
  const [, x, y] = FOCUS.exec(src) ?? [];
  return x && y ? { x: within(Number(x)), y: within(Number(y)) } : MIDDLE;
}

export function withFocus<One extends Pick<Picture, 'src'>>(
  picture: One,
  { x, y }: FocusPoint,
): One {
  const src = picture.src.replace(FOCUS, '');
  const isMiddle = x === MIDDLE.x && y === MIDDLE.y;
  const place = [x, y].map((one) => Number(within(one).toFixed(3))).join();
  return { ...picture, src: isMiddle ? src : `${src}#focus=${place}` };
}

const within = (share: number) => Math.min(1, Math.max(0, share || 0));

/** Every size worth offering. An image is never made larger than it is. */
export function srcsetOf({
  src,
  width,
  smaller: files,
}: Picture): string | undefined {
  if (files)
    return [...files, { src, width }]
      .map((one) => `${one.src} ${one.width}w`)
      .join(', ');
  if (!canResize(src)) return undefined;
  const smaller = WIDTHS.filter((one) => one < width);
  return [...smaller, width]
    .map((one) => `${resizedTo(src, one)} ${one}w`)
    .join(', ');
}

export function sizesOf({ phone, desktop }: PictureSizes): string {
  return `${DESKTOP} ${desktop}, ${phone}`;
}

/**
 * What stands behind a cut-out: a studio wall in a breath of its own color. For
 * `background` in CSS. Nothing for a picture that fills its frame.
 */
export function backdropOf({
  color,
  isCutOut,
}: Pick<Picture, 'color' | 'isCutOut'>): string | undefined {
  if (!isCutOut || !color || !/^#[\da-f]{6}$/i.test(color)) return undefined;
  const wall = (share: number) =>
    `color-mix(in oklab, ${color} ${share}%, var(--color-surface))`;
  return `radial-gradient(85% 75% at 50% 40%, ${wall(14)}, ${wall(34)})`;
}

/** Drawings have no size, and data is already here. */
function canResize(src: string): boolean {
  return !/^(data|blob):|\.svg([?#]|$)/i.test(src);
}
