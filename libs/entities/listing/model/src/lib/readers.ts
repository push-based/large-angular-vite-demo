import type { Money } from '@marketplace/toolkit/money';
import { readPicture, type Picture } from '@marketplace/core/media/util';
import type { Coordinates } from '@marketplace/toolkit/geometry';

/** Gives back what it understands, or `undefined`. */
export type Reader<T> = (value: unknown) => T | undefined;

type OptionalOf<T> = {
  [Name in keyof T]-?: undefined extends T[Name] ? Name : never;
}[keyof T];

type Readers<T> = {
  readonly [Name in keyof T]-?: Reader<NonNullable<T[Name]>>;
};

export const text: Reader<string> = (value) =>
  typeof value === 'string' ? value : undefined;

export const number: Reader<number> = (value) =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined;

export const flag: Reader<boolean> = (value) =>
  typeof value === 'boolean' ? value : undefined;

/** Such as `2026-03-09T12:00:00Z`. */
export const moment: Reader<string> = (value) =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value))
    ? value
    : undefined;

export const record: Reader<Readonly<Record<string, unknown>>> = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;

export function object<T extends object>(
  required: Readers<Omit<T, OptionalOf<T>>>,
  optional: Readers<Pick<T, OptionalOf<T>>>,
): Reader<T> {
  const readAll = (readers: object, from: Readonly<Record<string, unknown>>) =>
    Object.entries(readers as Record<string, Reader<unknown>>).map(
      ([name, read]) => [name, read(from[name])] as const,
    );
  return (value) => {
    const from = record(value);
    if (!from) return undefined;
    const known = readAll(required, from);
    if (known.some(([, one]) => one === undefined)) return undefined;
    const extra = readAll(optional, from).filter(
      ([, one]) => one !== undefined,
    );
    return Object.fromEntries([...known, ...extra]) as T;
  };
}

export const money: Reader<Money> = object<Money>(
  { amount: number, currency: text },
  {},
);

export const coordinates: Reader<Coordinates> = object<Coordinates>(
  { latitude: number, longitude: number },
  {},
);

export const picture: Reader<Picture> = readPicture;

/** Leaves out the ones that don't make sense. */
export function listOf<T>(read: Reader<T>): Reader<readonly T[]> {
  return (value) =>
    Array.isArray(value)
      ? value.map(read).filter((one) => one !== undefined)
      : undefined;
}

export function oneOf<Value extends string>(
  options: readonly { readonly value: Value }[],
): Reader<Value> {
  return (value) => options.find((option) => option.value === value)?.value;
}
