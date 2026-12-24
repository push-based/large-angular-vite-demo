import { Component, input, linkedSignal, output, signal } from '@angular/core';
import { TextPipe } from '@marketplace/core/localization/ui';
import { MediaImage, MediaTurntable } from '@marketplace/core/media/ui';
import { Picture } from '@marketplace/core/media/util';
import { Button } from '@marketplace/design-system/button';
import { Icon } from '@marketplace/design-system/icon';
import { SharedPicture } from '@marketplace/interactions/changing-page';
import {
  Magnifier,
  ViewedPicture,
  Viewing,
} from '@marketplace/interactions/viewing-images';

/** One large picture. How people look closer is what the market chose. */
@Component({
  selector: 'listing-gallery-stage',
  imports: [
    Button,
    Icon,
    Magnifier,
    MediaImage,
    MediaTurntable,
    SharedPicture,
    TextPipe,
    ViewedPicture,
    Viewing,
  ],
  template: `<div
      class="frame"
      tabindex="0"
      role="group"
      interactionViewing
      [interactionSharedPicture]="listingId()"
      [attr.aria-label]="picture().alt"
      (opened)="opened.emit()"
    >
      <core-media-image
        interactionViewedPicture
        quick
        [picture]="picture()"
        [priority]="true"
        [ratio]="ratio()"
        [sizes]="{ phone: '100vw', desktop: '50vw' }"
      />
      <span [interactionMagnifier]="picture().src"></span>
    </div>
    @if (isTurning()) {
      <core-media-turntable
        animate.enter="appears"
        [label]="'Turn it around' | text"
        [picture]="picture()"
        [(degrees)]="degrees"
      />
    }
    @if (picture().turntable) {
      <button
        type="button"
        dsButton
        class="turn"
        variant="secondary"
        size="small"
        [attr.aria-pressed]="isTurning()"
        (click)="isTurning.set(!isTurning())"
      >
        <ds-icon name="refresh" />
        {{ (isTurning() ? 'Stop turning' : 'Turn it around') | text }}
      </button>
    }
    <button
      type="button"
      dsButton
      iconOnly
      class="expand"
      variant="secondary"
      size="small"
      [attr.aria-label]="'Show in full screen' | text"
      (click)="opened.emit()"
    >
      <ds-icon name="expand" />
    </button>`,
  styles: `
    :host {
      position: relative;
      display: block;
    }
    .frame {
      position: relative;
      overflow: hidden;
      border-radius: var(--radius-card, var(--radius));
      background: var(--color-border);
      cursor: zoom-in;
    }
    core-media-turntable {
      position: absolute;
      inset: 0;
      z-index: 1;
      border-radius: var(--radius-card, var(--radius));
    }
    .appears {
      animation: appears var(--motion);
    }
    @keyframes appears {
      from {
        opacity: 0;
      }
    }
    button {
      position: absolute;
      z-index: 2;
      inset-block-end: calc(var(--space) * 4);
    }
    .turn {
      inset-inline-start: calc(var(--space) * 4);
    }
    .expand {
      inset-inline-end: calc(var(--space) * 4);
    }
  `,
})
export class GalleryStage {
  readonly picture = input.required<Picture>();
  readonly ratio = input('4 / 3');
  /** The card somebody came from shows the same picture, which then moves here. */
  readonly listingId = input('');
  readonly opened = output<void>();

  /** All sides are one large file, so it only comes to those who want it. */
  protected readonly isTurning = linkedSignal<Picture, boolean>({
    source: this.picture,
    computation: () => false,
  });
  protected readonly degrees = signal(0);
}
