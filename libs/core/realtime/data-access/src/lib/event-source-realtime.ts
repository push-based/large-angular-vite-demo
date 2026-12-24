import { isPlatformBrowser } from '@angular/common';
import {
  DOCUMENT,
  DestroyRef,
  InjectionToken,
  PLATFORM_ID,
  Service,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { MarketStore } from '@marketplace/core/configuration/util';
import {
  Realtime,
  RealtimeStatus,
  reconnectDelay,
} from '@marketplace/core/realtime/util';
import { Session } from '@marketplace/core/session/util';
import { Observable, Subject } from 'rxjs';

/** Opens the connection, or doesn't where there is nothing to open it with. */
export const OPEN_EVENTS = new InjectionToken<() => EventSource | undefined>(
  'OPEN_EVENTS',
  {
    factory: () => {
      const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
      const view = inject(DOCUMENT).defaultView;
      const { configuration } = inject(MarketStore);
      return () => {
        if (!isBrowser || !view || !('EventSource' in view)) return undefined;
        const { market } = untracked(configuration);
        return new EventSource(
          market
            ? `/api/events?market=${encodeURIComponent(market)}`
            : '/api/events',
        );
      };
    },
  },
);

interface Topic {
  readonly messages: Subject<unknown>;
  listeners: number;
}

/**
 * One connection for the whole page. The backend sends each message as an event
 * named after its topic, with JSON as its data.
 */
@Service({ autoProvided: false })
export class EventSourceRealtime extends Realtime {
  private readonly open = inject(OPEN_EVENTS);
  private readonly session = inject(Session);
  private readonly market = inject(MarketStore);
  private readonly topics = new Map<string, Topic>();
  private readonly state = signal<RealtimeStatus>('off');
  private source: EventSource | undefined;
  private failures = 0;
  private retry: ReturnType<typeof setTimeout> | undefined;

  readonly status = this.state.asReadonly();

  constructor() {
    super();
    this.reconnectForSomebodyElse();
    inject(DestroyRef).onDestroy(() => this.disconnect());
  }

  on<Message>(name: string): Observable<Message> {
    return new Observable<Message>((subscriber) => {
      const topic = this.join(name);
      const subscription = (topic.messages as Subject<Message>).subscribe(
        subscriber,
      );
      return () => {
        subscription.unsubscribe();
        this.leave(name, topic);
      };
    });
  }

  private join(name: string): Topic {
    let topic = this.topics.get(name);
    if (!topic) {
      topic = { messages: new Subject(), listeners: 0 };
      this.topics.set(name, topic);
      this.source?.addEventListener(name, this.receive);
    }
    topic.listeners++;
    if (!this.source && !this.retry) this.connect();
    return topic;
  }

  private leave(name: string, topic: Topic): void {
    topic.listeners--;
    if (topic.listeners > 0) return;
    this.topics.delete(name);
    this.source?.removeEventListener(name, this.receive);
    if (this.topics.size === 0) this.disconnect();
  }

  private connect(): void {
    const source = this.open();
    if (!source) return;
    this.source = source;
    this.state.set('connecting');
    for (const name of this.topics.keys()) {
      source.addEventListener(name, this.receive);
    }
    source.onopen = () => {
      this.failures = 0;
      this.state.set('connected');
    };
    source.onerror = () => {
      this.state.set('connecting');
      // Otherwise the browser is already trying again by itself.
      if (source.readyState === source.CLOSED) this.connectLater();
    };
  }

  private connectLater(): void {
    this.source = undefined;
    this.retry = setTimeout(() => {
      this.retry = undefined;
      this.connect();
    }, reconnectDelay(++this.failures));
  }

  private disconnect(): void {
    clearTimeout(this.retry);
    this.retry = undefined;
    this.failures = 0;
    this.source?.close();
    this.source = undefined;
    this.state.set('off');
  }

  /** The backend only sends what this person may see, for the company they act for, and what happens in this market. */
  private reconnectForSomebodyElse(): void {
    const person = computed(() => {
      const user = this.session.user();
      const { market } = this.market.configuration();
      return `${user?.id} for ${user?.organization} in ${market}`;
    });
    let connectedFor = untracked(person);
    effect(() => {
      const current = person();
      if (current === connectedFor) return;
      connectedFor = current;
      untracked(() => {
        this.disconnect();
        if (this.topics.size > 0) this.connect();
      });
    });
  }

  private readonly receive = ({ type, data }: MessageEvent<string>): void => {
    let message: unknown;
    try {
      message = JSON.parse(data);
    } catch {
      // One broken message mustn't end the connection for all others.
      return;
    }
    this.topics.get(type)?.messages.next(message);
  };
}
