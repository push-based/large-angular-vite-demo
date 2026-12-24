import {
  Component,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { DatePipe, TextPipe } from '@marketplace/core/localization/ui';
import {
  Conversation,
  unreadFor,
} from '@marketplace/entities/conversation/model';
import { Offer } from '@marketplace/entities/offer/model';
import { messageDays } from '../message-days';
import { OfferAnswer, OfferBubble } from '../offer-bubble/offer-bubble';

/**
 * What two people said, the newest at the bottom, and offers with their
 * answers in between. Give it a height: it scrolls in itself.
 */
@Component({
  selector: 'communication-message-thread',
  imports: [DatePipe, OfferBubble, TextPipe],
  templateUrl: './message-thread.html',
  styleUrl: './message-thread.scss',
  host: { role: 'log', tabindex: '0' },
})
export class MessageThread {
  readonly conversation = input<Conversation>();
  /** Whoever looks at it. Their own messages are on the other side. */
  readonly ownId = input<string>();
  readonly offers = input<ReadonlyMap<string, Offer>>(new Map());
  /** Who writes something just now. */
  readonly typing = input<string>();
  /** What isn't with the other one yet. */
  readonly sending = input<string>();
  readonly busy = input(false, { transform: booleanAttribute });
  readonly answered = output<{
    readonly offer: Offer;
    readonly answer: OfferAnswer;
  }>();
  readonly paid = output<Offer>();

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly openedAt = Date.now();

  protected readonly days = computed(() =>
    messageDays(this.conversation()?.messages ?? [], this.ownId()),
  );
  private readonly last = computed(() => this.conversation()?.messages.at(-1));
  /** Whether it was read is only said below the last one, and only while nobody answered. */
  protected readonly lastOwnId = computed(() => {
    const last = this.last();
    return last?.authorId === this.ownId() ? last?.id : undefined;
  });
  protected readonly isSeen = computed(() => {
    const conversation = this.conversation();
    return conversation !== undefined && !unreadFor(undefined, conversation);
  });

  constructor() {
    let isFirst = true;
    afterRenderEffect(() => {
      const isEmpty = !this.last() && !this.sending();
      this.typing();
      this.offers();
      const { nativeElement } = this.element;
      nativeElement.scrollTo?.({
        top: nativeElement.scrollHeight,
        behavior: isFirst ? 'instant' : 'smooth',
      });
      isFirst &&= isEmpty;
    });
  }

  protected isNew(sentAt: string): boolean {
    return Date.parse(sentAt) > this.openedAt;
  }

  /** What the clock says where whoever reads it is. */
  protected clock(sentAt: string): string {
    const date = new Date(sentAt);
    const [hours, minutes] = [date.getHours(), date.getMinutes()];
    return `${hours}:${String(minutes).padStart(2, '0')}`;
  }
}
