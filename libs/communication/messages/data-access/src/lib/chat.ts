import {
  DestroyRef,
  Injector,
  computed,
  effect,
  inject,
  linkedSignal,
  runInInjectionContext,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Texts } from '@marketplace/core/localization/util';
import {
  NewNotification,
  Notifications,
} from '@marketplace/core/notifications/util';
import { LiveChanges, Realtime } from '@marketplace/core/realtime/util';
import { Session } from '@marketplace/core/session/util';
import {
  Conversation,
  ConversationMessage,
  otherPersonIn,
  unreadFor,
} from '@marketplace/entities/conversation/model';
import { isListingAvailable } from '@marketplace/entities/listing/model';
import {
  OfferLoader,
  OfferRepository,
} from '@marketplace/entities/offer/data-access';
import {
  Offer,
  OfferDraft,
  isOfferOpen,
} from '@marketplace/entities/offer/model';
import { Money } from '@marketplace/toolkit/money';
import { MessagesStore } from './messages-store';

/** The topic our backend says it under, for as long as somebody types. */
export const TYPING_TOPIC = 'message.typing';

interface Typing {
  readonly conversationId: string;
  readonly name: string;
}

/** Longer than anybody types. They changed their mind. */
const GIVES_UP = 9000;
/** How long an offer stands. */
const WEEK = 7 * 86_400_000;

/** Which conversation. Without its id, the one these two have about it, or a new one. */
export interface ChatSubject {
  readonly conversationId?: string;
  readonly listingId?: string;
  /** Who to write to. Otherwise it is whoever sells the listing, or this shop. */
  readonly userId?: string;
  readonly sellerId?: string;
}

/** First of all, since everything below asks for it as soon as it is there. */
class AboutSubject {
  constructor(protected readonly subject: () => ChatSubject) {}
}

/** One conversation while somebody looks at it: what was said, what was offered, and who is typing. */
export class Chat extends AboutSubject {
  private readonly store = inject(MessagesStore);
  private readonly offerRepository = inject(OfferRepository);
  private readonly session = inject(Session);
  private readonly texts = inject(Texts);

  readonly ownId = computed(() => this.session.user()?.id);
  private readonly mine = this.store.list(() => {
    const { conversationId, listingId } = this.subject();
    if (conversationId || !this.ownId()) return undefined;
    return {
      filters: { ...(listingId && { listingId }) },
      sort: '-lastMessageAt',
      pageSize: 50,
    };
  });
  /** Stays the same while the list loads again. */
  private readonly foundId = linkedSignal<
    string | undefined,
    string | undefined
  >({
    source: () =>
      (this.mine.hasValue() ? this.mine.value()?.items : undefined)?.find(
        (one) => this.isAboutThis(one),
      )?.id,
    computation: (found, before) => found ?? before?.value,
  });
  readonly id = computed(() => this.subject().conversationId ?? this.foundId());
  readonly loaded = this.store.one(this.id);
  readonly conversation = computed(() =>
    this.loaded.hasValue() ? this.loaded.value() : undefined,
  );
  /** Whether it isn't known yet if they talked before. */
  readonly isLooking = computed(
    () =>
      !this.conversation() &&
      ((this.mine.isLoading() && !this.mine.hasValue()) ||
        this.loaded.isLoading() ||
        // Who it is for is only known with the shop.
        (this.needsSeller() && this.loadedSeller.isLoading())),
  );
  private readonly loadedListing = this.store.listing(
    () => this.subject().listingId ?? this.conversation()?.listingId,
  );
  /** What they talk about. It may be gone by now. */
  readonly listing = computed(() =>
    this.loadedListing.hasValue() ? this.loadedListing.value() : undefined,
  );
  private readonly loadedSeller = this.store.seller(
    () => this.subject().sellerId ?? this.listing()?.sellerId,
  );
  /** Who sells it. Either of the two. */
  readonly seller = computed(() =>
    this.loadedSeller.hasValue() ? this.loadedSeller.value() : undefined,
  );
  readonly isSeller = computed(
    () => this.ownId() !== undefined && this.seller()?.userId === this.ownId(),
  );
  /** The shop, for a buyer. For a seller, whoever wants to buy. */
  readonly otherName = computed(() => {
    const conversation = this.conversation();
    const seller = this.seller();
    const other = conversation && otherPersonIn(conversation, this.ownId());
    return seller && (!other || other.id === seller.userId)
      ? seller.name
      : other?.name;
  });

  /** What is on its way, to show it right away. */
  readonly sending = signal<string | undefined>(undefined);
  /** The name of who writes something just now. */
  readonly typing = signal<string | undefined>(undefined);

  private readonly offerIds = computed(
    () =>
      this.conversation()?.messages.flatMap(({ offerId }) => offerId ?? []) ??
      [],
    { equal: (one, other) => one.join() === other.join() },
  );
  private readonly made = inject(OfferLoader).many(this.offerIds);
  /** The ones both made here, by their id. */
  readonly offers = linkedSignal<
    readonly Offer[] | undefined,
    ReadonlyMap<string, Offer>
  >({
    source: () => (this.made.hasValue() ? this.made.value() : undefined),
    // Until a new one is here, the others stay.
    computation: (made, before) =>
      made
        ? new Map(made.map((offer) => [offer.id, offer]))
        : (before?.value ?? new Map()),
  });

  /** What it costs, where somebody can offer less and hasn't done so. */
  readonly openToOffers = computed(() => {
    const listing = this.listing();
    const isPossible =
      listing?.saleMode === 'offers' &&
      isListingAvailable(listing) &&
      this.seller() !== undefined &&
      !this.isSeller();
    const isWaiting = [...this.offers().values()].some(isOfferOpen);
    return isPossible && !isWaiting ? listing.price : undefined;
  });

  constructor(subject: () => ChatSubject) {
    super(subject);
    this.followTyping();
    this.followOffers();
    this.staysQuiet();
    this.marksAsRead();
  }

  /** @returns once the backend has it */
  async say(text: string, offerId?: string): Promise<void> {
    this.sending.set(text);
    try {
      const message: ConversationMessage = {
        // The backend gives it one of its own, and signs it.
        id: 'new',
        authorId: this.ownId() ?? '',
        authorName: this.session.user()?.name ?? '',
        text,
        sentAt: new Date().toISOString(),
        ...(offerId && { offerId }),
      };
      const conversation = this.conversation();
      if (conversation) {
        this.loaded.set(await this.store.say(conversation, message));
      } else {
        const started = await this.start(message);
        this.foundId.set(started.id);
      }
    } finally {
      this.sending.set(undefined);
    }
  }

  /** Makes an offer, and says so. The seller answers right here. */
  async offer(amount: Money): Promise<void> {
    const listing = this.listing();
    if (!listing) return;
    const { id } = await this.offerRepository.create({
      amount,
      listingId: listing.id,
      buyerId: this.ownId() ?? '',
      sellerId: listing.sellerId,
      expiresAt: new Date(Date.now() + WEEK).toISOString(),
    });
    const text = this.texts.text('I can offer {amount}', {
      amount: this.texts.money(amount),
    });
    await this.say(text, id);
  }

  async answer(
    { id }: Offer,
    changes: Pick<Partial<OfferDraft>, 'status' | 'counterAmount'>,
  ): Promise<void> {
    const changed = await this.offerRepository.change(id, changes);
    this.offers.update((offers) => new Map(offers).set(id, changed));
  }

  private start(message: ConversationMessage): Promise<Conversation> {
    const { listingId } = this.subject();
    return this.store.start({
      subject: this.listing()?.title ?? message.text.slice(0, 80),
      kind: 'private',
      startedById: message.authorId,
      // Whoever sells it, unless somebody else is meant.
      withId: this.withId() ?? '',
      listingId,
      messages: [message],
    });
  }

  private needsSeller(): boolean {
    const { userId, sellerId, conversationId } = this.subject();
    return !conversationId && !userId && sellerId !== undefined;
  }

  private withId(): string | undefined {
    const { userId, sellerId } = this.subject();
    return userId ?? (sellerId && this.seller()?.userId);
  }

  private isAboutThis(one: Conversation): boolean {
    const { listingId } = this.subject();
    const [own, userId] = [this.ownId(), this.withId()];
    if (one.kind !== 'private' || one.status === 'blocked') return false;
    if (one.listingId !== listingId) return false;
    if (one.startedById !== own && one.withId !== own) return false;
    return userId
      ? otherPersonIn(one, own).id === userId
      : one.startedById === own;
  }

  private followTyping(): void {
    let givesUp: ReturnType<typeof setTimeout> | undefined;
    inject(Realtime, { optional: true })
      ?.on<Typing | null>(TYPING_TOPIC)
      .pipe(takeUntilDestroyed())
      .subscribe((typing) => {
        if (!typing || typing.conversationId !== this.id()) return;
        clearTimeout(givesUp);
        this.typing.set(typing.name);
        givesUp = setTimeout(() => this.typing.set(undefined), GIVES_UP);
      });
    inject(DestroyRef).onDestroy(() => clearTimeout(givesUp));
    const last = computed(() => this.conversation()?.messages.at(-1));
    effect(() => {
      // They typed it: here it is.
      if (last()?.authorId !== this.ownId()) this.typing.set(undefined);
    });
  }

  private followOffers(): void {
    const stop = inject(LiveChanges).listen(
      ({ kind, id }) => kind === 'offer' && this.offerIds().includes(id),
      () => this.made.reload(),
    );
    inject(DestroyRef).onDestroy(stop);
  }

  /** Nobody needs to hear about what they are looking at. */
  private staysQuiet(): void {
    const isSeen = ({ topic, about = '' }: NewNotification) =>
      topic.startsWith('message.')
        ? about === this.id()
        : topic.startsWith('offer.') && this.offerIds().includes(about);
    inject(DestroyRef).onDestroy(inject(Notifications).keepQuiet(isSeen));
  }

  private marksAsRead(): void {
    let seen: string | undefined;
    effect(() => {
      const conversation = this.conversation();
      const last = conversation?.messages.at(-1)?.id;
      if (!conversation || seen === last) return;
      if (!unreadFor(this.ownId(), conversation)) return;
      // Once for each, also when the backend doesn't take it.
      seen = last;
      untracked(() => this.store.read(conversation)).catch(() => undefined);
    });
  }
}

/** Call it where `inject()` works. It follows the subject, and ends with whoever asked for it. */
export function injectChat(subject: () => ChatSubject): Chat {
  return runInInjectionContext(inject(Injector), () => new Chat(subject));
}
