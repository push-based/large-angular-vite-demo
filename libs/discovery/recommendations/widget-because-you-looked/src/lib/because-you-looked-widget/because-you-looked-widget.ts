import { Component, computed, inject } from '@angular/core';
import { TextPipe } from '@marketplace/core/localization/ui';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { injectWidget } from '@marketplace/core/widgets/util';
import { Interests } from '@marketplace/discovery/recommendations/data-access';
import {
  ListingCollection,
  ListingPicture,
  ListingTitlePipe,
} from '@marketplace/entities/listing/ui';
import {
  BecauseYouLookedOptions,
  readBecauseYouLookedOptions,
} from '../because-you-looked-options';

/**
 * Others like one thing somebody looked at, and it says which. Nothing for
 * somebody who is new, and nothing while it loads: it comes on top of a page
 * that is complete without it.
 */
@Component({
  selector: 'discovery-because-you-looked-widget',
  imports: [
    ListingCollection,
    ListingPicture,
    ListingTitlePipe,
    MarketLink,
    TextPipe,
  ],
  templateUrl: './because-you-looked-widget.html',
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    header {
      display: flex;
      align-items: center;
      gap: calc(var(--space) * 4);
      margin-block-end: calc(var(--space) * 5);
    }
    entity-listing-picture {
      flex: none;
      inline-size: 64px;
      overflow: hidden;
      border-radius: var(--radius);
    }
    h2 {
      margin: 0;
      font: 600 var(--text-section, 1.375rem) / 1.2 var(--font-heading);
      letter-spacing: -0.02em;
      text-wrap: balance;
    }
    span {
      display: block;
      margin-block-end: var(--space);
      color: var(--color-text-muted);
      font: 400 0.9375rem / 1.4 var(--font-body);
      letter-spacing: 0;
    }
    a {
      color: inherit;
      text-decoration: none;
    }
    a:hover {
      text-decoration: underline;
    }
  `,
  host: { '[hidden]': '!others().length' },
})
export class BecauseYouLookedWidget {
  private readonly widget = injectWidget<BecauseYouLookedOptions>();
  private readonly interests = inject(Interests);
  protected readonly options = readBecauseYouLookedOptions(this.widget.options);
  protected readonly like = this.widget.design === 'grid' ? 'grid' : 'carousel';

  private readonly subjects = this.interests.subjects();
  protected readonly subject = computed(
    () => this.subjects()[this.options.about - 1],
  );
  protected readonly others = this.interests.like(
    this.subject,
    () => this.options.count,
  );
}
