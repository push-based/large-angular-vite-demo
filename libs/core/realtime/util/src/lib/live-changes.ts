import { Service, inject } from '@angular/core';
import { Realtime } from './realtime';

export const CHANGE_TOPIC = 'changed';

/**
 * Something changed for everybody who may see it. It only says which one: what
 * it is like now, a page asks the backend, which knows who may see what.
 */
export interface LiveChange {
  /** Such as `bid`. */
  readonly kind: string;
  readonly id: string;
  /** The listing it is about, if there is one. */
  readonly listingId?: string;
}

/** A bid also changes its listing. Whoever hears both only has to look once. */
const TOGETHER = 150;

/** What others do while somebody looks at a page. Nothing where there is no live connection. */
@Service()
export class LiveChanges {
  private readonly realtime = inject(Realtime, { optional: true });

  /** @returns stops it */
  listen(
    isAbout: (change: LiveChange) => boolean,
    heard: () => void,
  ): () => void {
    let waiting: ReturnType<typeof setTimeout> | undefined;
    const changes = this.realtime
      ?.on<LiveChange | null>(CHANGE_TOPIC)
      .subscribe((change) => {
        if (waiting || !change || !isAbout(change)) return;
        waiting = setTimeout(() => {
          waiting = undefined;
          heard();
        }, TOGETHER);
      });
    return () => {
      clearTimeout(waiting);
      changes?.unsubscribe();
    };
  }
}
