import { Component, computed, inject } from '@angular/core';
import {
  AttributeDefinition,
  MarketStore,
} from '@marketplace/core/configuration/util';
import { TextPipe } from '@marketplace/core/localization/ui';
import {
  injectSearch,
  provideSharedSearch,
} from '@marketplace/core/search/data-access';
import { injectWidget } from '@marketplace/core/widgets/util';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { QuickFiltersChips } from '../quick-filters-chips/quick-filters-chips';
import { QuickFiltersList } from '../quick-filters-list/quick-filters-list';
import {
  QuickFiltersOptions,
  readQuickFiltersOptions,
} from '../quick-filters-options';
import { QuickFiltersTiles } from '../quick-filters-tiles/quick-filters-tiles';

const MOST = 10;

/** Something many of the results have in common. */
export interface QuickFilter {
  readonly name: string;
  readonly value: string;
  readonly label: string;
  readonly count: number;
  readonly isChosen: boolean;
  readonly attribute?: AttributeDefinition;
}

/** What most of the results are, and how many: one press narrows them down. */
@Component({
  selector: 'search-quick-filters-widget',
  imports: [
    EmptyState,
    QuickFiltersChips,
    QuickFiltersList,
    QuickFiltersTiles,
    TextPipe,
  ],
  providers: [provideSharedSearch()],
  template: `@if (search.result()) {
    @if (!choices().length) {
      <ds-empty-state
        [heading]="'There is nothing to choose by here' | text"
        [level]="3"
      />
    } @else {
      @switch (design) {
        @case ('tiles') {
          <search-quick-filters-tiles
            [choices]="choices()"
            (toggled)="toggle($event)"
          />
        }
        @case ('list') {
          <search-quick-filters-list
            [choices]="choices()"
            (toggled)="toggle($event)"
          />
        }
        @default {
          <search-quick-filters-chips
            [choices]="choices()"
            (toggled)="toggle($event)"
          />
        }
      }
    }
  }`,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
  `,
  host: {
    '[hidden]': `options.whenEmpty === 'hide' && ((search.result() && !choices().length))`,
  },
})
export class QuickFiltersWidget {
  private readonly widget = injectWidget<QuickFiltersOptions>();
  private readonly market = inject(MarketStore);
  protected readonly design = this.widget.design ?? 'chips';
  protected readonly options = readQuickFiltersOptions(this.widget.options);
  protected readonly search = injectSearch<unknown>();
  protected readonly choices = computed((): readonly QuickFilter[] => {
    const { catalog } = this.market.configuration();
    const attributes = Object.values(catalog).flatMap(
      (type) => type.attributes,
    );
    return (this.search.result()?.facets ?? [])
      .flatMap(({ name, options }) =>
        options.map(({ value, count }) => ({
          name,
          value,
          count,
          label: catalog[value]?.label ?? value,
          isChosen: this.chosenIn(name).includes(value),
          attribute: attributes.find((one) => one.name === name),
        })),
      )
      .filter(({ count, isChosen }) => count > 0 || isChosen)
      .sort((one, other) => other.count - one.count)
      .slice(0, MOST);
  });

  protected toggle({ name, value, isChosen }: QuickFilter): void {
    const chosen = this.chosenIn(name);
    void this.search.filter({
      ...this.search.query().filters,
      [name]: isChosen
        ? chosen.filter((one) => one !== value)
        : [...chosen, value],
    });
  }

  private chosenIn(name: string): readonly string[] {
    const chosen = this.search.query().filters[name];
    return Array.isArray(chosen) ? (chosen as readonly string[]) : [];
  }
}
