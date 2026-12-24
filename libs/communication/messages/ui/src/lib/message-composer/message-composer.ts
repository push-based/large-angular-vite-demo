import {
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { MoneyPipe, TextPipe } from '@marketplace/core/localization/ui';
import { Texts } from '@marketplace/core/localization/util';
import { Button } from '@marketplace/design-system/button';
import { Chip, ChipGroup } from '@marketplace/design-system/chip';
import { Icon } from '@marketplace/design-system/icon';
import { NumberInput } from '@marketplace/design-system/number-input';
import { Textarea } from '@marketplace/design-system/textarea';
import { Money } from '@marketplace/toolkit/money';

/** In percent. Less than that, and few sellers go on talking. */
const LESS = [5, 10, 15] as const;

/** Where somebody writes, with what is often said a press away, and offers where the seller is open to them. */
@Component({
  selector: 'communication-message-composer',
  imports: [
    Button,
    Chip,
    ChipGroup,
    Icon,
    MoneyPipe,
    NumberInput,
    TextPipe,
    Textarea,
  ],
  templateUrl: './message-composer.html',
  styleUrl: './message-composer.scss',
})
export class MessageComposer {
  /** In English, for the `text` pipe. */
  readonly suggestions = input<readonly string[]>([]);
  /** What the seller asks for, where somebody can offer less. */
  readonly askingPrice = input<Money>();
  readonly busy = input(false, { transform: booleanAttribute });
  readonly said = output<string>();
  readonly offered = output<Money>();

  protected readonly texts = inject(Texts);
  /** What is written so far. Whoever sends it empties it, or gives it back when that fails. */
  readonly text = model('');
  protected readonly isOffering = signal(false);
  protected readonly amount = signal<number | null>(null);
  protected readonly proposals = computed(() => {
    const asking = this.askingPrice();
    if (!asking) return [];
    return LESS.map((percent) => ({
      percent,
      amount: {
        ...asking,
        amount: Math.round(asking.amount * (1 - percent / 100)),
      },
    }));
  });

  protected startOffer(): void {
    this.amount.set(this.proposals()[1]?.amount.amount ?? null);
    this.isOffering.set(true);
  }

  protected sendOffer(): void {
    const amount = this.amount();
    const asking = this.askingPrice();
    if (!amount || !asking || this.busy()) return;
    this.offered.emit({ ...asking, amount });
    this.isOffering.set(false);
  }

  protected send(): void {
    const text = this.text().trim();
    if (!text || this.busy()) return;
    this.said.emit(text);
  }

  /** Enter sends it, and with Shift it starts a new line. */
  protected sendByKey(event: Event): void {
    const { shiftKey, isComposing } = event as KeyboardEvent;
    if (shiftKey || isComposing) return;
    event.preventDefault();
    this.send();
  }
}
