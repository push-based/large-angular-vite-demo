import { Component, computed, inject, input, model } from '@angular/core';
import {
  ChoicePipe,
  DatePipe,
  NumberPipe,
  TextPipe,
} from '@marketplace/core/localization/ui';
import { Session } from '@marketplace/core/session/util';
import { SortedBy } from '@marketplace/core/tables/ui';
import {
  NOTHING_SELECTED,
  Selection,
  selectionState,
  toggle,
  toggleAll,
} from '@marketplace/core/tables/util';
import { Checkbox } from '@marketplace/design-system/checkbox';
import {
  SortHeader,
  Table,
  TableContainer,
} from '@marketplace/design-system/table';
import {
  CONVERSATION_KIND_OPTIONS,
  Conversation,
  unreadFor,
} from '@marketplace/entities/conversation/model';
import {
  ConversationLabel,
  ConversationTitlePipe,
} from '@marketplace/entities/conversation/ui';
import { ConversationsPageItem } from '../conversations-page-item/conversations-page-item';

/** One row for each. Where there is little room, every row becomes a card. */
@Component({
  selector: 'communication-conversations-page-table',
  imports: [
    Checkbox,
    ChoicePipe,
    ConversationLabel,
    ConversationTitlePipe,
    ConversationsPageItem,
    DatePipe,
    NumberPipe,
    SortHeader,
    SortedBy,
    Table,
    TableContainer,
    TextPipe,
  ],
  templateUrl: './conversations-page-table.html',
  styles: `
    :host {
      display: block;
    }
    th[scope='row'] {
      font-weight: inherit;
    }
    ds-checkbox {
      display: inline-flex;
    }
  `,
})
export class ConversationsPageTable {
  readonly items = input.required<readonly Conversation[]>();
  /** Lowest first, or highest first with `-` before the name. */
  readonly sort = model('');
  protected readonly kindOptions = CONVERSATION_KIND_OPTIONS;
  readonly chosen = model<Selection>(NOTHING_SELECTED);

  private readonly session = inject(Session);
  private readonly ids = computed(() => this.items().map(({ id }) => id));
  protected readonly state = computed(() =>
    selectionState(this.chosen(), this.ids()),
  );

  /** Never what somebody wrote themselves. */
  protected unread(conversation: Conversation): number {
    return unreadFor(this.session.user()?.id, conversation);
  }

  protected choose(id: string): void {
    this.chosen.update((chosen) => toggle(chosen, id));
  }

  protected chooseAll(): void {
    this.chosen.update((chosen) => toggleAll(chosen, this.ids()));
  }
}
