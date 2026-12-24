import { Component, input, output } from '@angular/core';
import { Field } from '@marketplace/core/catalog/ui';
import { NumberPipe, TextPipe } from '@marketplace/core/localization/ui';
import { QuickFilter } from '../quick-filters-widget/quick-filters-widget';

/** One line above the results. On a phone it goes on past the edge. */
@Component({
  selector: 'search-quick-filters-chips',
  imports: [Field, NumberPipe, TextPipe],
  template: `<ul>
    @for (one of choices(); track one.name + one.value) {
      <li>
        <button
          type="button"
          [attr.aria-pressed]="one.isChosen"
          (click)="toggled.emit(one)"
        >
          @if (one.attribute; as attribute) {
            <core-field
              surface="table-cell"
              [attribute]="attribute"
              [value]="one.value"
            />
          } @else {
            {{ one.label | text }}
          }
          <small>{{ one.count | number }}</small>
        </button>
      </li>
    }
  </ul>`,
  styles: `
    ul {
      display: flex;
      gap: calc(var(--space) * 2);
      /* Room for the outline of the one in focus. */
      margin: -4px;
      padding: 4px;
      overflow-x: auto;
      list-style: none;
      scrollbar-width: none;
    }
    li {
      flex: none;
    }
    button {
      display: inline-flex;
      align-items: center;
      gap: calc(var(--space) * 1.5);
      min-block-size: 44px;
      padding-inline: calc(var(--space) * 4);
      border: 1px solid var(--color-border);
      border-radius: 999px;
      background: var(--color-surface);
      color: var(--color-text);
      font: inherit;
      font-size: 0.875rem;
      white-space: nowrap;
      cursor: pointer;
    }
    @media (hover: hover) {
      button:hover {
        border-color: var(--color-text);
      }
    }
    small {
      color: var(--color-text-muted);
      font-variant-numeric: tabular-nums;
    }
    [aria-pressed='true'] {
      border-color: var(--color-primary);
      background: var(--color-primary);
      color: var(--color-on-primary);
    }
    [aria-pressed='true'] small {
      color: inherit;
    }
    @container (min-width: 40rem) {
      ul {
        flex-wrap: wrap;
        overflow: visible;
      }
    }
  `,
})
export class QuickFiltersChips {
  readonly choices = input.required<readonly QuickFilter[]>();
  readonly toggled = output<QuickFilter>();
}
