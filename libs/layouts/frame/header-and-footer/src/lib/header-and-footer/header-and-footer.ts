import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { LayoutSlots } from '@marketplace/core/layout/util';
import { TextPipe } from '@marketplace/core/localization/ui';
import { PhoneSheet } from '@marketplace/design-system/bottom-sheet';
import { Button } from '@marketplace/design-system/button';
import { Icon } from '@marketplace/design-system/icon';
import { SkipLink } from '@marketplace/design-system/link';
import { UniqueIds } from '@marketplace/toolkit/ids';
import { HEADER_AND_FOOTER_OPTIONS } from '../header-and-footer-options';

/**
 * The classic shop: everything in one centered measure, with the menu in the
 * header or in a row of its own. On a phone the menu comes in from the side.
 */
@Component({
  selector: 'layout-frame-header-and-footer',
  imports: [Button, Icon, NgTemplateOutlet, PhoneSheet, SkipLink, TextPipe],
  templateUrl: './header-and-footer.html',
  styleUrl: './header-and-footer.scss',
  host: {
    '[attr.data-width]': 'options().width',
    '[attr.data-navigation]': 'options().navigation',
    '[attr.data-header-look]': 'options().header',
    '[attr.data-footer]': 'options().footer',
  },
})
export class HeaderAndFooter {
  readonly slots = input.required<LayoutSlots>();
  readonly options = input(HEADER_AND_FOOTER_OPTIONS.standard, {
    transform: HEADER_AND_FOOTER_OPTIONS.read,
  });

  protected readonly menuId = inject(UniqueIds).next('layout-menu');
}
