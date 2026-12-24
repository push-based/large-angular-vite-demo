import { Service, Signal, computed, inject, signal } from '@angular/core';
import {
  MarketStore,
  NotificationRule,
} from '@marketplace/core/configuration/util';

export interface NewNotification {
  /** What it is about, such as `offer.accepted`. */
  readonly topic: string;
  /** The id of what it is about, such as of the offer. */
  readonly about?: string;
  /** In English, with `{name}` for each value. Markets can replace it. */
  readonly text: string;
  readonly values?: Readonly<Record<string, string | number>>;
  readonly tone?: 'neutral' | 'success' | 'warning' | 'danger';
  readonly action?: {
    readonly label: string;
    readonly name: string;
    readonly params?: Readonly<Record<string, string>>;
  };
}

export interface Notification extends NewNotification {
  readonly id: number;
  readonly show: NotificationRule['show'];
  /** The market or this person decided that. Otherwise it goes where messages usually go. */
  readonly hasRule?: boolean;
}

/** One place to push to. The market's rules decide where a topic appears. */
@Service()
export class Notifications {
  private readonly market = inject(MarketStore);
  private readonly all = signal<readonly Notification[]>([]);
  private readonly seenElsewhere = new Set<
    (notification: NewNotification) => boolean
  >();
  private lastId = 0;

  readonly open = this.all.asReadonly();

  /** @param show where, when neither the market's rules nor its usual place decide */
  push(notification: NewNotification, show?: NotificationRule['show']): void {
    const isSeen = [...this.seenElsewhere].some((sees) => sees(notification));
    const decided = isSeen
      ? 'inbox'
      : (show ?? this.ruleFor(notification.topic));
    this.all.update((all) => [
      ...all,
      {
        ...notification,
        id: ++this.lastId,
        show: decided ?? 'toast',
        hasRule: decided !== undefined,
      },
    ]);
  }

  /**
   * While somebody looks at what they would hear about, such as an open
   * conversation, it only goes into the inbox. @returns ends it
   */
  keepQuiet(sees: (notification: NewNotification) => boolean): () => void {
    this.seenElsewhere.add(sees);
    return () => this.seenElsewhere.delete(sees);
  }

  /** What was pushed about something, newest last, also when it isn't shown. */
  about(topic: string): Signal<readonly Notification[]> {
    return computed(() => this.all().filter((one) => one.topic === topic));
  }

  dismiss(id: number): void {
    this.all.update((all) => all.filter((one) => one.id !== id));
  }

  private ruleFor(topic: string): NotificationRule['show'] | undefined {
    const { notifications } = this.market.configuration();
    return notifications.find((rule) => rule.topic === topic)?.show;
  }
}
