import {
  DestroyRef,
  Injector,
  ResourceRef,
  Service,
  computed,
  effect,
  inject,
  resource,
  untracked,
} from '@angular/core';
import { startWith } from './remembered';

interface SharedLoad<T> {
  /** Of the state the server sends along, so it says exactly what this is. */
  readonly id: string;
  readonly loader: () => Promise<T>;
  /** Seen before, such as in a list. It shows until the newest is here. */
  readonly known?: () => T | undefined;
  /** Hears from elsewhere that it changed. Asked once, however many show it. @returns stops it */
  readonly whenChanged?: (reload: () => void) => () => void;
}

interface Held {
  readonly resource: ResourceRef<unknown>;
  readonly users: Set<object>;
  readonly stopHearing?: () => void;
}

/** For nothing to load. It stays idle. */
const NOTHING = '';

/**
 * Ten widgets that show the same thing load it once, and all of them see it when
 * one of them loads it again. It is kept while somebody shows it, so a widget
 * that comes later has it at once.
 */
@Service()
export class SharedLoads {
  private readonly injector = inject(Injector);
  private readonly held = new Map<string, Held>();

  /** Follows what is asked for. Call it where `inject()` works. */
  follow<T>(load: () => SharedLoad<T> | undefined): ResourceRef<T | undefined> {
    const user = {};
    const current = computed(() => {
      const asked = load();
      return untracked(
        () => this.hold(user, asked) as ResourceRef<T | undefined>,
      );
    });
    untracked(current);
    effect(() => {
      const kept = current();
      this.letGo(user, kept);
    });
    inject(DestroyRef).onDestroy(() => this.letGo(user));
    return delegateTo(current);
  }

  private hold<T>(user: object, load: SharedLoad<T> | undefined) {
    const id = load?.id ?? NOTHING;
    const held = this.held.get(id) ?? this.start(id, load);
    this.held.set(id, held);
    held.users.add(user);
    return held.resource;
  }

  private start<T>(id: string, load: SharedLoad<T> | undefined): Held {
    const started = resource<unknown, true | undefined>({
      id,
      params: () => (load ? true : undefined),
      loader: async () => load?.loader(),
      injector: this.injector,
    });
    startWith(started, load?.known?.());
    const stopHearing = load?.whenChanged?.(() => started.reload());
    return { users: new Set(), resource: started, stopHearing };
  }

  private letGo(user: object, except?: ResourceRef<unknown>): void {
    for (const [id, { resource, users, stopHearing }] of this.held) {
      if (resource === except || !users.delete(user) || users.size) continue;
      this.held.delete(id);
      stopHearing?.();
      resource.destroy();
    }
  }
}

/** Looks like one resource, whichever it is about right now. */
function delegateTo<T>(
  current: () => ResourceRef<T | undefined>,
): ResourceRef<T | undefined> {
  const value = Object.assign(
    computed(() => current().value()),
    {
      set: (next: T | undefined) => untracked(current).set(next),
      update: (change: (value: T | undefined) => T | undefined) =>
        untracked(current).update(change),
      asReadonly: () => value,
    },
  );
  const delegate = {
    value,
    status: computed(() => current().status()),
    error: computed(() => current().error()),
    isLoading: computed(() => current().isLoading()),
    snapshot: computed(() => current().snapshot()),
    hasValue: () => current().hasValue(),
    set: value.set,
    update: value.update,
    asReadonly: () => delegate,
    reload: () => untracked(current).reload(),
    // Others may still show it.
    destroy: () => undefined,
  };
  return delegate as unknown as ResourceRef<T | undefined>;
}
