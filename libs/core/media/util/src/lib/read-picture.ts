import type { Picture, SmallerPicture, Turntable } from './picture';

/**
 * A picture from outside, or `undefined` when it can't be shown. What only makes
 * it nicer is left out when it makes no sense.
 */
export function readPicture(value: unknown): Picture | undefined {
  if (!isRecord(value)) return undefined;
  const { src, alt, width, height } = value;
  if (!isText(src) || !isText(alt) || !isNumber(width) || !isNumber(height)) {
    return undefined;
  }
  const { color, isCutOut } = value;
  const smaller = readSmaller(value['smaller']);
  const turntable = readTurntable(value['turntable']);
  return {
    src,
    alt,
    width,
    height,
    ...(isText(color) ? { color } : {}),
    ...(typeof isCutOut === 'boolean' ? { isCutOut } : {}),
    ...(smaller ? { smaller } : {}),
    ...(turntable ? { turntable } : {}),
  };
}

function readSmaller(value: unknown): readonly SmallerPicture[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value
    .filter(isRecord)
    .flatMap(({ src, width }) =>
      isText(src) && isNumber(width) ? [{ src, width }] : [],
    );
}

function readTurntable(value: unknown): Turntable | undefined {
  if (!isRecord(value)) return undefined;
  const { src, columns, rows } = value;
  const isSheet = isText(src) && isCount(columns) && isCount(rows);
  return isSheet ? { src, columns, rows } : undefined;
}

const isText = (value: unknown): value is string => typeof value === 'string';
const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
const isCount = (value: unknown): value is number =>
  isNumber(value) && Number.isInteger(value) && value > 0;
const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
