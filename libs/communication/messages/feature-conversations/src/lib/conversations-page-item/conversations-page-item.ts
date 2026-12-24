import { Component, computed, inject, input } from '@angular/core';
import { TextPipe } from '@marketplace/core/localization/ui';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { Session } from '@marketplace/core/session/util';
import { Avatar } from '@marketplace/design-system/avatar';
import {
  Conversation,
  lastMessageOf,
  otherPersonIn,
  unreadFor,
} from '@marketplace/entities/conversation/model';
import { ConversationTitlePipe } from '@marketplace/entities/conversation/ui';

/** Who it is with, what it is about, and what was said last. */
@Component({
  selector: 'communication-conversations-page-item',
  imports: [Avatar, ConversationTitlePipe, MarketLink, TextPipe],
  template: `<ds-avatar [name]="other().name" />
    <div [class.unread]="isUnread()">
      <a
        [coreMarketLink]="
          'communication/messages/conversation/' + conversation().id
        "
        >{{ conversation() | conversationTitle }}</a
      >
      <small>{{ other().name }}</small>
      @if (last(); as last) {
        <p>
          @if (last.authorId === ownId()) {
            {{ 'You' | text }}:
          }
          {{ last.text }}
        </p>
      }
    </div>`,
  styles: `
    :host {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: start;
      gap: calc(var(--space) * 3);
      text-align: start;
    }
    a {
      color: inherit;
      font-weight: 600;
    }
    small {
      display: block;
      color: var(--color-text-muted);
    }
    p {
      max-inline-size: 48ch;
      margin: 0;
      overflow: hidden;
      color: var(--color-text-muted);
      font-weight: 400;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .unread p {
      color: var(--color-text);
      font-weight: 600;
    }
  `,
})
export class ConversationsPageItem {
  readonly conversation = input.required<Conversation>();

  private readonly session = inject(Session);
  protected readonly ownId = computed(() => this.session.user()?.id);
  protected readonly other = computed(() =>
    otherPersonIn(this.conversation(), this.ownId()),
  );
  protected readonly last = computed(() => lastMessageOf(this.conversation()));
  protected readonly isUnread = computed(
    () => unreadFor(this.ownId(), this.conversation()) > 0,
  );
}
