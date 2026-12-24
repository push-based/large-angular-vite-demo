import { Component, computed, inject } from '@angular/core';
import { MessagesStore } from '@marketplace/communication/messages/data-access';
import { TextPipe } from '@marketplace/core/localization/ui';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { Session } from '@marketplace/core/session/util';
import { injectWidget } from '@marketplace/core/widgets/util';
import { Button } from '@marketplace/design-system/button';
import { Icon } from '@marketplace/design-system/icon';
import { NotificationDot } from '@marketplace/design-system/notification-dot';
import { unreadFor } from '@marketplace/entities/conversation/model';
import {
  UnreadMessagesOptions,
  readUnreadMessagesOptions,
} from '../unread-messages-options';

/** The way to the conversations, with how many messages wait for an answer. */
@Component({
  selector: 'communication-unread-messages-widget',
  imports: [Button, Icon, MarketLink, NotificationDot, TextPipe],
  template: `<a
    dsButton
    [size]="isCompact ? 'medium' : 'small'"
    [variant]="isCompact ? 'ghost' : 'secondary'"
    [iconOnly]="isCompact"
    coreMarketLink="communication/messages"
  >
    <ds-notification-dot
      [count]="waiting()"
      [label]="'{count} waiting' | text: { count: waiting() }"
      [visible]="waiting() > 0"
    >
      <ds-icon
        name="message"
        [size]="isCompact ? 22 : undefined"
        [label]="isCompact ? (options.title | text) : undefined"
      />
    </ds-notification-dot>
    @if (!isCompact) {
      {{ options.title | text }}
    }
  </a>`,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    :host([hidden]) {
      display: none;
    }
  `,
  // Visitors have nobody to talk to yet.
  host: { '[hidden]': '!ownId()' },
})
export class UnreadMessagesWidget {
  private readonly widget = injectWidget<UnreadMessagesOptions>();
  private readonly session = inject(Session);
  protected readonly ownId = computed(() => this.session.user()?.id);
  /** Only the picture, such as in a header. */
  protected readonly isCompact = this.widget.design === 'compact';
  protected readonly options = readUnreadMessagesOptions(this.widget.options);
  private readonly latest = inject(MessagesStore).list(() =>
    this.ownId() ? { sort: '-lastMessageAt', pageSize: 24 } : undefined,
  );
  protected readonly waiting = computed(() =>
    (this.latest.hasValue() ? (this.latest.value()?.items ?? []) : [])
      // Whoever helps others sees their conversations, too.
      .filter(({ startedById, withId }) =>
        [startedById, withId].includes(this.ownId() ?? ''),
      )
      .reduce((sum, one) => sum + unreadFor(this.ownId(), one), 0),
  );
}
