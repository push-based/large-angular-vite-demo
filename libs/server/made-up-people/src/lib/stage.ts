import type { SessionUser } from '@marketplace/core/session/util';
import type { EntityChange } from '@marketplace/server/entities';
import type { Body } from '@marketplace/server/http';
import type { LiveHub } from '@marketplace/server/live';
import type { Item, OpenMarket } from '@marketplace/server/open-market';
import type { Visitor } from '@marketplace/server/session';

/** Nobody gets mail there, so nobody real has such an address. */
const MADE_UP_ADDRESS = '.invalid';

export interface StageOptions {
  readonly hub: LiveHub;
  readonly onChange: (change: EntityChange) => void;
  readonly report: (error: unknown, what: string) => void;
  /** Whoever tries the demo signs in as one of them. They only do what that person does. */
  readonly played: readonly string[];
  /** From 0 to 1. */
  readonly random?: () => number;
}

/** What the made-up people need to do something: a clock, a die, and hands. */
export class Stage {
  readonly hub: LiveHub;
  private readonly random: () => number;
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  /** As whom they acted, to tell what they did from what a visitor did. */
  private readonly own = new WeakSet<Visitor>();

  constructor(private readonly options: StageOptions) {
    this.hub = options.hub;
    this.random = options.random ?? Math.random;
  }

  /** A second plan under the same name takes the place of the first one. */
  later(name: string, seconds: number, act: () => Promise<void>): void {
    clearTimeout(this.timers.get(name));
    const timer = setTimeout(() => {
      this.timers.delete(name);
      act().catch((error: unknown) => this.options.report(error, name));
    }, seconds * 1000);
    timer.unref();
    this.timers.set(name, timer);
  }

  isPlanned(name: string): boolean {
    return this.timers.has(name);
  }

  forgetPlans(): void {
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
  }

  between(low: number, high: number): number {
    return low + (high - low) * this.random();
  }

  pick<T>(all: readonly T[]): T | undefined {
    return all[
      Math.min(all.length - 1, Math.floor(this.random() * all.length))
    ];
  }

  /** Somebody else of the market, whom nobody can sign in as. */
  async somebody(
    market: OpenMarket,
    except: readonly unknown[] = [],
  ): Promise<Item | undefined> {
    const people = await market.data.all('user');
    return this.pick(
      people.filter(
        (one) =>
          isMadeUp(one) &&
          !this.options.played.includes(one.id) &&
          !except.includes(one.id),
      ),
    );
  }

  /** The person, unless they are here themselves or are real. */
  async standInFor(
    market: OpenMarket,
    personId: unknown,
  ): Promise<Item | undefined> {
    if (typeof personId !== 'string' || this.hub.countFor(personId)) {
      return undefined;
    }
    const [person] = await market.data.find('user', [personId]);
    return person && isMadeUp(person) ? person : undefined;
  }

  didIt({ visitor }: EntityChange): boolean {
    return this.own.has(visitor);
  }

  async create(
    market: OpenMarket,
    kind: string,
    draft: Body,
    by: Item,
  ): Promise<Item> {
    const visitor = this.as(by);
    const item = await market.data.create(kind, draft);
    market.history.created({ kind, item, visitor });
    this.options.onChange({ market, kind, item, visitor });
    return item;
  }

  async change(
    market: OpenMarket,
    kind: string,
    before: Item,
    changes: Body,
    by: Item,
  ): Promise<Item> {
    const visitor = this.as(by);
    const item = await market.data.change(kind, before.id, changes);
    market.history.changed({ kind, item, visitor }, before);
    this.options.onChange({ market, kind, item, before, visitor });
    return item;
  }

  private as(person: Item): Visitor {
    const user = { id: person.id, name: person['name'], permissions: [] };
    const visitor: Visitor = { user: user as unknown as SessionUser };
    this.own.add(visitor);
    return visitor;
  }
}

function isMadeUp(person: Item): boolean {
  return String(person['email'] ?? '').endsWith(MADE_UP_ADDRESS);
}
