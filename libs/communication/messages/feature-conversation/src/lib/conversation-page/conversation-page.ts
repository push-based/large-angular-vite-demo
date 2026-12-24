import { Component, computed, inject, signal } from '@angular/core';
import {
  MessagesStore,
  injectChat,
} from '@marketplace/communication/messages/data-access';
import {
  MessageComposer,
  MessageThread,
  OfferAnswer,
  QUICK_ANSWERS,
} from '@marketplace/communication/messages/ui';
import { ActionsMenu } from '@marketplace/core/actions/ui';
import { Actions } from '@marketplace/core/actions/util';
import { LoadFailure } from '@marketplace/core/errors/ui';
import { Attempt } from '@marketplace/core/errors/util';
import {
  Arrangement,
  Each,
  PageLayout,
  RecordHeading,
  Slot,
} from '@marketplace/core/layout/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import { injectRouteId } from '@marketplace/core/navigation/data-access';
import { NextSteps } from '@marketplace/core/processes/ui';
import { describePage } from '@marketplace/core/seo/data-access';
import { Alert } from '@marketplace/design-system/alert';
import { LoadingState } from '@marketplace/design-system/skeleton';
import {
  Conversation,
  ConversationStatus,
  conversationTitle,
} from '@marketplace/entities/conversation/model';
import {
  ConversationInspector,
  ConversationLabel,
  ConversationTile,
  ConversationTitlePipe,
} from '@marketplace/entities/conversation/ui';
import { Offer } from '@marketplace/entities/offer/model';
import { Money } from '@marketplace/toolkit/money';
import { ConversationPageFacts } from '../conversation-page-facts/conversation-page-facts';

/** What two people say about something, and agree on. Keep it here, and we can help if something goes wrong. */
@Component({
  selector: 'communication-conversation-page',
  imports: [
    ActionsMenu,
    Alert,
    Arrangement,
    ConversationInspector,
    ConversationLabel,
    ConversationPageFacts,
    MessageComposer,
    MessageThread,
    ConversationTile,
    ConversationTitlePipe,
    Each,
    LoadFailure,
    LoadingState,
    NextSteps,
    PageLayout,
    RecordHeading,
    Slot,
    TextPipe,
  ],
  templateUrl: './conversation-page.html',
  styles: `
    h2 {
      margin: 0 0 calc(var(--space) * 4);
      font: 600 1.25rem / 1.3 var(--font-heading);
    }
    .talk {
      display: grid;
      grid-template-rows: minmax(0, 1fr) auto auto;
      gap: calc(var(--space) * 4);
      block-size: clamp(24rem, 70dvh, 44rem);
      padding: calc(var(--space) * 5);
      border: 1px solid var(--color-border);
      border-radius: var(--radius);
      background: var(--color-background);
    }
  `,
})
export class ConversationPage {
  private readonly store = inject(MessagesStore);
  private readonly actions = inject(Actions);

  protected readonly saving = new Attempt();

  protected readonly id = injectRouteId();
  protected readonly chat = injectChat(() => ({ conversationId: this.id() }));
  protected readonly conversation = this.chat.loaded;
  protected readonly work = new Attempt();
  protected readonly written = signal('');
  protected readonly answers = QUICK_ANSWERS;
  private readonly around = this.store.list(() => ({ pageSize: 5 }));
  protected readonly others = computed(() =>
    this.around.hasValue()
      ? this.around.value().items.filter(({ id }) => id !== this.id())
      : [],
  );

  protected readonly steps = computed(() =>
    this.conversation.hasValue()
      ? this.store.steps(this.conversation.value())
      : [],
  );
  protected readonly moving = new Attempt();

  constructor() {
    describePage(() => {
      const conversation = this.conversation.hasValue()
        ? this.conversation.value()
        : undefined;
      return {
        title: conversation ? conversationTitle(conversation) : 'Conversation',
        description: 'Keep it here, and we can help if something goes wrong.',
        isPrivate: true,
      };
    });
  }

  protected async move(status: ConversationStatus): Promise<void> {
    const conversation = this.conversation.value();
    if (!conversation) return;
    await this.moving.run(async () =>
      this.conversation.set(await this.store.move(conversation, status)),
    );
  }

  protected async say(text: string): Promise<void> {
    if (this.written().trim() === text) this.written.set('');
    const isSaid = await this.work.run(() => this.chat.say(text));
    // Nobody wants to write it a second time.
    if (!isSaid) this.written.set(text);
  }

  protected offer(amount: Money): Promise<boolean> {
    return this.work.run(() => this.chat.offer(amount));
  }

  protected answer(offer: Offer, answer: OfferAnswer): Promise<boolean> {
    return this.work.run(() => this.chat.answer(offer, answer));
  }

  protected pay({ id }: Offer): void {
    void this.actions.run({ name: 'checkout.start', params: { offerId: id } });
  }

  protected async save(changes: Partial<Conversation>): Promise<void> {
    const conversation = this.conversation.value();
    if (!conversation) return;
    await this.saving.run(async () =>
      this.conversation.set(await this.store.change(conversation.id, changes)),
    );
  }
}
