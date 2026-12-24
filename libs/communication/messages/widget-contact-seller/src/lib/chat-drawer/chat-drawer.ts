import {
  Component,
  InjectionToken,
  computed,
  effect,
  inject,
  output,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router } from '@angular/router';
import {
  ChatSubject,
  injectChat,
} from '@marketplace/communication/messages/data-access';
import {
  MessageComposer,
  MessageThread,
  OfferAnswer,
  QUICK_ANSWERS,
  quickQuestions,
} from '@marketplace/communication/messages/ui';
import { Actions } from '@marketplace/core/actions/util';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { Attempt } from '@marketplace/core/errors/util';
import { MoneyPipe, TextPipe } from '@marketplace/core/localization/ui';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { Alert } from '@marketplace/design-system/alert';
import { Drawer } from '@marketplace/design-system/drawer';
import { Icon } from '@marketplace/design-system/icon';
import { Image } from '@marketplace/design-system/image';
import { LoadingState } from '@marketplace/design-system/skeleton';
import { ListingTitlePipe } from '@marketplace/entities/listing/ui';
import { Offer } from '@marketplace/entities/offer/model';
import { Money } from '@marketplace/toolkit/money';
import { filter } from 'rxjs';

/** Until it has slid out of sight. */
const SLIDES_OUT = 300;

export interface ChatToOpen {
  readonly subject: ChatSubject;
  /** Said as soon as we know whether there is a conversation already. */
  readonly text?: string;
}

export const CHAT_TO_OPEN = new InjectionToken<ChatToOpen>('ChatToOpen');

/** A conversation over the page it is about, so nobody loses their place. */
@Component({
  selector: 'communication-chat-drawer',
  imports: [
    Alert,
    Drawer,
    ErrorMessage,
    Icon,
    Image,
    ListingTitlePipe,
    LoadingState,
    MarketLink,
    MessageComposer,
    MessageThread,
    MoneyPipe,
    TextPipe,
  ],
  templateUrl: './chat-drawer.html',
  styleUrl: './chat-drawer.scss',
})
export class ChatDrawer {
  readonly closed = output<void>();

  private readonly wanted = inject(CHAT_TO_OPEN);
  private readonly actions = inject(Actions);
  protected readonly chat = injectChat(() => this.wanted.subject);
  protected readonly work = new Attempt();
  protected readonly isOpen = signal(true);
  protected readonly written = signal('');
  protected readonly suggestions = computed(() => {
    if (this.chat.isLooking()) return [];
    if (this.chat.isSeller()) return QUICK_ANSWERS;
    const own = this.chat.ownId();
    const hasAsked = this.chat
      .conversation()
      ?.messages.some(({ authorId }) => authorId === own);
    return hasAsked ? [] : quickQuestions(this.chat.listing());
  });
  /** How long it takes, while somebody still wonders whether to write. */
  protected readonly hint = computed(() =>
    this.chat.conversation() || this.chat.isSeller()
      ? undefined
      : this.chat.seller()?.answersWithin,
  );

  constructor() {
    let isSaid = false;
    effect(() => {
      const { text } = this.wanted;
      if (isSaid || !text || this.chat.isLooking()) return;
      isSaid = true;
      untracked(() => void this.say(text));
    });
    // Whoever goes on to another page is done here.
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationStart),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.close());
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

  protected close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    setTimeout(() => this.closed.emit(), SLIDES_OUT);
  }
}
