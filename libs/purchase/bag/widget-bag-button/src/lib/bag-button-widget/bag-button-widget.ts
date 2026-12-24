import { Component, computed, inject } from '@angular/core';
import { TextPipe } from '@marketplace/core/localization/ui';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { injectWidget } from '@marketplace/core/widgets/util';
import { Button } from '@marketplace/design-system/button';
import { Icon } from '@marketplace/design-system/icon';
import { NotificationDot } from '@marketplace/design-system/notification-dot';
import { BagStore } from '@marketplace/purchase/bag/data-access';
import { BagButtonCount } from '../bag-button-count';
import { BagButtonOptions } from '../bag-button-options';

/** The way to the bag, with how much is in it. */
@Component({
  selector: 'purchase-bag-button-widget',
  imports: [Button, Icon, MarketLink, NotificationDot, TextPipe],
  template: `@let one = counts()[0];
    <a
      dsButton
      [size]="isCompact ? 'medium' : 'small'"
      [variant]="isCompact ? 'ghost' : 'secondary'"
      [iconOnly]="isCompact"
      [coreMarketLink]="one.path"
    >
      <ds-notification-dot
        [count]="total()"
        [label]="'{count} waiting' | text: { count: total() }"
        [visible]="total() > 0"
      >
        <ds-icon
          [name]="one.icon"
          [size]="isCompact ? 22 : undefined"
          [label]="isCompact ? (one.name | text) : undefined"
        />
      </ds-notification-dot>
      @if (!isCompact) {
        {{ one.name | text }}
      }
    </a>`,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
  `,
})
export class BagButtonWidget {
  private readonly widget = injectWidget<BagButtonOptions>();
  private readonly store = inject(BagStore);
  /** Only the picture of a bag, such as in a header. */
  protected readonly isCompact = this.widget.design === 'compact';

  protected readonly counts = computed((): readonly BagButtonCount[] => [
    {
      name: 'Bag',
      icon: 'bag',
      path: 'purchase/bag',
      count: this.store.count(),
    },
  ]);
  protected readonly total = computed(() =>
    this.counts().reduce((sum, { count }) => sum + count, 0),
  );
}
