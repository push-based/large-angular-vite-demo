import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { LayoutSlots, Only } from '@marketplace/core/layout/util';
import { TextPipe } from '@marketplace/core/localization/ui';
import { TWO_COLUMNS_OPTIONS } from '../two-columns-options';

/**
 * The one everybody knows: pictures on one side, everything to decide with on the
 * other. On a phone the pictures reach the edges, and what to do next waits in a
 * bar at the bottom.
 */
@Component({
  selector: 'layout-details-two-columns',
  imports: [NgTemplateOutlet, Only, TextPipe],
  templateUrl: './two-columns.html',
  styleUrl: './two-columns.scss',
  host: {
    '[attr.data-media]': 'options().media',
    '[attr.data-actions]': 'options().actions',
  },
})
export class TwoColumns {
  readonly slots = input.required<LayoutSlots>();
  readonly options = input(TWO_COLUMNS_OPTIONS.standard, {
    transform: TWO_COLUMNS_OPTIONS.read,
  });
}
