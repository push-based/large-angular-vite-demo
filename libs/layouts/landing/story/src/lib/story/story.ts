import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { LayoutSlots, Only } from '@marketplace/core/layout/util';
import { STORY_OPTIONS } from '../story-options';

/**
 * One part after the other with a lot of air, for pages people read from top to
 * bottom, such as who a company is. The last part goes from edge to edge in a
 * color of its own, so the page has an end.
 */
@Component({
  selector: 'layout-landing-story',
  imports: [NgTemplateOutlet, Only],
  templateUrl: './story.html',
  styleUrl: './story.scss',
  host: {
    '[attr.data-start]': 'options().start',
    '[attr.data-rhythm]': 'options().rhythm',
    '[attr.data-extra]': 'options().extra',
  },
})
export class Story {
  readonly slots = input.required<LayoutSlots>();
  readonly options = input(STORY_OPTIONS.standard, {
    transform: STORY_OPTIONS.read,
  });
}
