import { Component, input, output } from '@angular/core';
import { TextPipe } from '@marketplace/core/localization/ui';
import { Icon } from '@marketplace/design-system/icon';

/** What others often ask, a press away. The conversation opens with it. */
@Component({
  selector: 'communication-contact-seller-chat',
  imports: [Icon, TextPipe],
  template: `<p>{{ 'Hello! What would you like to know?' | text }}</p>
    @for (question of questions(); track question) {
      @let words = question | text;
      <button type="button" (click)="asked.emit(words)">
        {{ words }} <ds-icon name="arrow-right" [size]="16" />
      </button>
    }`,
  styles: `
    :host {
      display: grid;
      justify-items: end;
      gap: calc(var(--space) * 2);
    }
    p,
    button {
      margin: 0;
      padding: calc(var(--space) * 2.5) calc(var(--space) * 4);
      border-radius: 18px;
      font: inherit;
    }
    p {
      justify-self: start;
      border-end-start-radius: 4px;
      background: color-mix(in srgb, var(--color-text) 8%, transparent);
    }
    button {
      display: inline-flex;
      align-items: center;
      gap: calc(var(--space) * 2);
      min-block-size: 40px;
      border: 1px solid var(--color-border);
      border-end-end-radius: 4px;
      background: var(--color-background);
      color: var(--color-primary);
      font-weight: 600;
      text-align: start;
      cursor: pointer;
      transition:
        background-color var(--motion),
        color var(--motion);
    }
    button:hover {
      background: var(--color-primary);
      color: var(--color-on-primary);
    }
    button:focus-visible {
      outline: 2px solid var(--color-focus);
      outline-offset: 2px;
    }
    ds-icon {
      flex: none;
    }
    @media (pointer: coarse) {
      button {
        min-block-size: 44px;
      }
    }
  `,
})
export class ContactSellerChat {
  /** In English, for the `text` pipe. */
  readonly questions = input.required<readonly string[]>();
  /** In the words of the market. */
  readonly asked = output<string>();
}
