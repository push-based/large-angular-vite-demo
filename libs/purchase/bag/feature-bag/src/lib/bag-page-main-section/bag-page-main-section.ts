import { Component, input, output } from '@angular/core';
import { TextPipe } from '@marketplace/core/localization/ui';
import { Button } from '@marketplace/design-system/button';
import { Icon } from '@marketplace/design-system/icon';
import { NumberInput } from '@marketplace/design-system/number-input';
import { ListingRow } from '@marketplace/entities/listing/ui';
import { BagItem } from '@marketplace/purchase/bag/data-access';

/** One line for each thing, with how many of it. */
@Component({
  selector: 'purchase-bag-page-main-section',
  imports: [Button, Icon, ListingRow, NumberInput, TextPipe],
  templateUrl: './bag-page-main-section.html',
  styles: `
    ul {
      display: grid;
      gap: calc(var(--space) * 4);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    /* Below the name where there is no room for both. */
    entity-listing-row {
      --listing-row-picture: clamp(4.5rem, 14vw, 7rem);

      flex-wrap: wrap;
    }
    .actions {
      display: flex;
      flex: 1 0 100%;
      flex-wrap: wrap;
      align-items: center;
      gap: calc(var(--space) * 2);
    }
    @container (width > 40rem) {
      .actions {
        flex: none;
      }
    }
  `,
})
export class BagPageMainSection {
  readonly items = input.required<readonly BagItem[]>();
  readonly changed = output<{
    readonly id: string;
    readonly quantity: number;
  }>();
  readonly asideForLater = output<string>();
}
