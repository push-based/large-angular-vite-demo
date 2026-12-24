import { randomUUID } from 'node:crypto';
import {
  NOTIFICATION_TOPIC,
  NewNotification,
} from '@marketplace/core/notifications/util';

/** One open connection. Without a person it is a visitor, who only hears what is public. */
export interface Listener {
  readonly personId?: string;
  readonly sessionId?: string;
  /** Where they are looking around. */
  readonly market?: string;
  /** Where the connection comes from. */
  readonly address?: string;
  readonly send: (topic: string, message: unknown) => void;
  readonly close: () => void;
}

/** Everybody who is looking at the app right now, and what they should hear. */
export class LiveHub {
  private readonly listeners = new Set<Listener>();

  /** @returns stops it */
  add(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** @param market only those where they would hear what happens in this one */
  countFor(personId: string, market?: string): number {
    return this.of(personId, market).length;
  }

  countFrom(address: string): number {
    return [...this.listeners].filter((one) => one.address === address).length;
  }

  /** Those who are signed in and looking at this market right now. */
  peopleIn(market: string): readonly string[] {
    const ids = this.in(market).flatMap(({ personId }) => personId ?? []);
    return [...new Set(ids)];
  }

  isAnybodyIn(market: string): boolean {
    return this.in(market).length > 0;
  }

  /** For everybody who looks at this market. Never for what only some may know. */
  tellMarket(market: string, topic: string, message: unknown): void {
    for (const listener of this.in(market)) listener.send(topic, message);
  }

  /** Not where they look at another market, which knows nothing of this one. */
  send(
    personId: string,
    market: string,
    topic: string,
    message: unknown,
  ): void {
    for (const listener of this.of(personId, market)) {
      listener.send(topic, message);
    }
  }

  notify(
    personId: string,
    market: string,
    notification: NewNotification,
  ): void {
    this.send(personId, market, NOTIFICATION_TOPIC, {
      ...notification,
      id: randomUUID(),
    });
  }

  closeSession(sessionId: string): void {
    for (const listener of this.listeners) {
      if (listener.sessionId === sessionId) listener.close();
    }
  }

  closeAll(): void {
    for (const listener of this.listeners) listener.close();
  }

  private in(market: string): Listener[] {
    return [...this.listeners].filter((one) => one.market === market);
  }

  /** A page outside of any market, such as the studio, hears about all of them. */
  private of(personId: string, market?: string): Listener[] {
    return [...this.listeners].filter(
      (one) =>
        one.personId === personId &&
        (!market || !one.market || one.market === market),
    );
  }
}
