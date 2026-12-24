import { Component, computed, inject } from '@angular/core';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { injectWidget } from '@marketplace/core/widgets/util';
import { Link } from '@marketplace/design-system/link';
import { LoadingState } from '@marketplace/design-system/skeleton';
import { Interests } from '@marketplace/discovery/recommendations/data-access';
import { ListingCollection } from '@marketplace/entities/listing/ui';
import {
  PickedForYouOptions,
  readPickedForYouOptions,
} from '../picked-for-you-options';

/**
 * What fits everything somebody looked at lately. Somebody new sees what most
 * people like in the same place, so the page doesn't move once we know more.
 */
@Component({
  selector: 'discovery-picked-for-you-widget',
  imports: [
    ErrorMessage,
    Link,
    ListingCollection,
    LoadingState,
    MarketLink,
    TextPipe,
  ],
  templateUrl: './picked-for-you-widget.html',
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: calc(var(--space) * 2) calc(var(--space) * 6);
      margin-block-end: calc(var(--space) * 5);
    }
    h2 {
      margin: 0;
      font: 600 var(--text-section, 1.375rem) / 1.2 var(--font-heading);
      letter-spacing: -0.02em;
      text-wrap: balance;
    }
  `,
  host: { '[hidden]': 'isNothing()' },
})
export class PickedForYouWidget {
  private readonly widget = injectWidget<PickedForYouOptions>();
  protected readonly label = this.widget.label;
  protected readonly options = readPickedForYouOptions(this.widget.options);
  protected readonly like =
    this.widget.design === 'carousel' ? 'carousel' : 'grid';
  protected readonly suggestions = inject(Interests).suggest(
    () => this.options.count,
  );
  protected readonly title = computed(() =>
    this.suggestions.isPersonal()
      ? this.options.title
      : this.options.titleWhenNew,
  );
  protected readonly isNothing = computed(
    () =>
      this.suggestions.listings()?.length === 0 ||
      (this.options.whenNew === 'hide' && !this.suggestions.isPersonal()),
  );
}
