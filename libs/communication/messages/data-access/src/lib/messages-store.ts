import {
  DestroyRef,
  ResourceRef,
  Service,
  Signal,
  computed,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ListRequest, Page, reloadOn } from '@marketplace/core/api/util';
import { NextStep } from '@marketplace/core/processes/util';
import { LiveChanges } from '@marketplace/core/realtime/util';
import {
  ConversationLoader,
  ConversationRepository,
} from '@marketplace/entities/conversation/data-access';
import {
  Conversation,
  ConversationDraft,
  ConversationMessage,
  ConversationStatus,
  nextConversationStatuses,
} from '@marketplace/entities/conversation/model';
import { ListingLoader } from '@marketplace/entities/listing/data-access';
import { Listing } from '@marketplace/entities/listing/model';
import { SellerLoader } from '@marketplace/entities/seller/data-access';
import { Seller } from '@marketplace/entities/seller/model';

/** What can be done here. Others may do more elsewhere. */
const STEPS: readonly NextStep<ConversationStatus>[] = [
  { value: 'archived', label: 'Archive' },
  { value: 'open', label: 'Open again' },
  { value: 'blocked', label: 'Block', isFinal: true },
];

/** Buyers and sellers talking. */
@Service()
export class MessagesStore {
  private readonly conversationsLoader = inject(ConversationLoader);
  private readonly listingsLoader = inject(ListingLoader);
  private readonly sellersLoader = inject(SellerLoader);
  private readonly repository = inject(ConversationRepository);
  private readonly changes = inject(LiveChanges);
  private readonly version = signal(0);

  /** Conversations, a page at a time. Loads again when something changed here or somebody wrote, and nothing while there is no request. */
  list(
    request: () => ListRequest | undefined = () => ({}),
  ): ResourceRef<Page<Conversation> | undefined> {
    const found = this.conversationsLoader.list(request);
    this.whenSomebodyWrites(() => found.reload());
    return reloadOn(found, this.version);
  }

  /** Follows what the other one writes. */
  one(id: () => string | undefined): ResourceRef<Conversation | undefined> {
    const found = this.conversationsLoader.one(id);
    this.whenSomebodyWrites(() => found.reload(), id);
    return found;
  }

  /** How many there are, such as `count({ status: 'open' })`. */
  count(
    filters: Readonly<Record<string, string>> = {},
  ): Signal<number | undefined> {
    const page = this.list(() => ({ filters, pageSize: 1 }));
    return computed(() => (page.hasValue() ? page.value()?.total : undefined));
  }

  /** What can be done with this one now. */
  steps(conversation: Conversation): readonly NextStep<ConversationStatus>[] {
    const next = nextConversationStatuses(conversation);
    return STEPS.filter(({ value }) => next.includes(value));
  }

  async move(
    conversation: Conversation,
    status: ConversationStatus,
  ): Promise<Conversation> {
    const moved = await this.repository.change(conversation.id, { status });
    this.refresh();
    return moved;
  }

  async start(draft: ConversationDraft): Promise<Conversation> {
    const conversation = await this.repository.create(draft);
    this.refresh();
    return conversation;
  }

  /** Adds one more message. The backend signs it, and keeps what was said before. */
  say(
    { id, messages }: Conversation,
    message: ConversationMessage,
  ): Promise<Conversation> {
    return this.change(id, { messages: [...messages, message] });
  }

  /** Whoever they were written to has seen all of them. */
  read({ id }: Conversation): Promise<Conversation> {
    return this.change(id, { unread: 0 });
  }

  async change(
    id: string,
    changes: Partial<ConversationDraft>,
  ): Promise<Conversation> {
    const conversation = await this.repository.change(id, changes);
    this.refresh();
    return conversation;
  }

  async remove(ids: Iterable<string>): Promise<void> {
    await Promise.all([...ids].map((id) => this.repository.remove(id)));
    this.refresh();
  }

  /** Lists that are open load again. */
  refresh(): void {
    this.version.update((version) => version + 1);
  }

  /** What a conversation is about, or could be. */
  listing(id: () => string | undefined): ResourceRef<Listing | undefined> {
    return this.listingsLoader.one(id);
  }

  seller(id: () => string | undefined): ResourceRef<Seller | undefined> {
    return this.sellersLoader.one(id);
  }

  private whenSomebodyWrites(
    heard: () => void,
    only?: () => string | undefined,
  ): void {
    const stop = this.changes.listen(
      ({ kind, id }) =>
        kind === 'conversation' && (!only || untracked(only) === id),
      heard,
    );
    inject(DestroyRef).onDestroy(stop);
  }
}
