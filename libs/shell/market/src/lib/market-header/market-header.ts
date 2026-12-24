import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MarketStore } from '@marketplace/core/configuration/util';
import { TextPipe } from '@marketplace/core/localization/ui';
import { Navigation } from '@marketplace/core/navigation/data-access';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { WidgetHost } from '@marketplace/core/widgets/ui';
import { WidgetRegistry } from '@marketplace/core/widgets/util';
import { Button } from '@marketplace/design-system/button';
import { Icon } from '@marketplace/design-system/icon';
import { SearchField } from '@marketplace/design-system/search-field';
import { BagTarget } from '@marketplace/interactions/adding-to-the-bag';
import { ScrollingHeader } from '@marketplace/interactions/scrolling';
import { AccountMenu } from '@marketplace/shell/account-menu';
import { SignOut } from '@marketplace/shell/backend';
import { BAG, HEADER_TOOLS } from '../market-tools';

/** The market's name, a way to search, and what belongs to the person. */
@Component({
  selector: 'mkt-market-header',
  imports: [
    AccountMenu,
    BagTarget,
    Button,
    Icon,
    MarketLink,
    SearchField,
    TextPipe,
    WidgetHost,
  ],
  hostDirectives: [ScrollingHeader],
  templateUrl: './market-header.html',
  styleUrl: './market-header.scss',
})
export class MarketHeader {
  private readonly widgets = inject(WidgetRegistry);
  private readonly navigation = inject(Navigation);
  protected readonly signOut = inject(SignOut);
  protected readonly market = inject(MarketStore).configuration;

  /** Where things fly to when somebody adds them. */
  protected readonly bag = BAG;
  protected readonly tools = computed(() =>
    HEADER_TOOLS.filter(({ widget }) => this.widgets.find(widget)),
  );

  private readonly injector = inject(Injector);
  private readonly field = viewChild.required(SearchField);
  private readonly opener =
    viewChild.required<ElementRef<HTMLElement>>('opener');
  /** Where the field has no place of its own, it opens over the header. */
  protected readonly isSearching = signal(false);

  protected openSearch(): void {
    this.isSearching.set(true);
    afterNextRender(() => this.field().focus(), { injector: this.injector });
  }

  protected closeSearch(): void {
    if (!this.isSearching()) return;
    this.isSearching.set(false);
    afterNextRender(() => this.opener().nativeElement.focus(), {
      injector: this.injector,
    });
  }

  protected search(text: string): void {
    this.isSearching.set(false);
    const query = text ? `?${new URLSearchParams({ q: text })}` : '';
    void this.navigation.open(`search/results${query}`);
  }
}
