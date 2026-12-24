import { ResourceRef } from '@angular/core';

/** What was here lately, by a name of its own. The oldest is the first to go. */
export class Remembered<T> {
  private readonly kept = new Map<string, T>();

  constructor(private readonly most: number) {}

  get(name: string): T | undefined {
    return this.kept.get(name);
  }

  add(name: string, value: T): void {
    // At the end again, so it counts as new.
    this.kept.delete(name);
    this.kept.set(name, value);
    const [oldest] = this.kept.keys();
    if (this.kept.size > this.most && oldest !== undefined) {
      this.kept.delete(oldest);
    }
  }
}

/**
 * Shows what is known already, and still loads the newest behind it. That way
 * going back, or opening something from a list, shows a page at once. What the
 * server sent along is newer, so then nothing changes.
 */
export function startWith<T>(
  resource: ResourceRef<T | undefined>,
  known: T | undefined,
): void {
  if (known === undefined || resource.hasValue()) return;
  resource.set(known);
  resource.reload();
}
