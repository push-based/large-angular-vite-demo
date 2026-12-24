import { Component, computed, inject, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { TextPipe } from '@marketplace/core/localization/ui';
import { Modules } from '@marketplace/core/modules/util';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { Permissions } from '@marketplace/core/permissions/util';
import { Session } from '@marketplace/core/session/util';
import { Button } from '@marketplace/design-system/button';
import { Dropdown } from '@marketplace/design-system/dropdown';
import { Icon, IconName } from '@marketplace/design-system/icon';
import { MenuItem } from '@marketplace/design-system/menu';
import { filter, map } from 'rxjs';

interface Place {
  readonly label: string;
  readonly path: string;
  readonly icon: IconName;
  readonly module: string;
  readonly permission?: string;
}

const PLACES: readonly Place[] = [
  {
    label: 'My purchases',
    path: 'orders/overview',
    icon: 'package',
    module: 'orders/overview',
  },
  {
    label: 'Messages',
    path: 'communication/messages',
    icon: 'message',
    module: 'communication/messages',
  },
  {
    label: 'Favourites',
    path: 'discovery/saved',
    icon: 'heart',
    module: 'discovery/saved',
  },
  {
    label: 'Sell',
    path: 'selling/overview',
    icon: 'store',
    module: 'selling/overview',
    permission: 'selling.overview.view',
  },
  {
    label: 'Studio',
    path: 'studio/markets',
    icon: 'settings',
    module: 'studio/markets',
    permission: 'studio.markets.view',
  },
  {
    label: 'My account',
    path: 'account/profile',
    icon: 'user',
    module: 'account/profile',
  },
];

/** Signing in, or the places that belong to whoever is signed in. */
@Component({
  selector: 'mkt-account-menu',
  imports: [Button, Dropdown, Icon, MarketLink, MenuItem, TextPipe],
  templateUrl: './account-menu.html',
  styleUrl: './account-menu.scss',
})
export class AccountMenu {
  private readonly modules = inject(Modules);
  private readonly permissions = inject(Permissions);
  private readonly router = inject(Router);
  protected readonly user = inject(Session).user;
  readonly signOut = output<void>();
  /** Where to come back to after signing in. */
  protected readonly returnTo = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(({ urlAfterRedirects }) => urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly places = computed(() =>
    PLACES.filter(
      ({ module, permission }) =>
        this.modules.isOn(module) &&
        (!permission || this.permissions.can(permission)),
    ),
  );
}
