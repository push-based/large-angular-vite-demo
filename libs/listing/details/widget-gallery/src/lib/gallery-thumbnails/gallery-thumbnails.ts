import { Component, input, model } from '@angular/core';
import { TextPipe } from '@marketplace/core/localization/ui';
import { MediaImage } from '@marketplace/core/media/ui';
import { Picture } from '@marketplace/core/media/util';

/** Small pictures to choose the large one with. */
@Component({
  selector: 'listing-gallery-thumbnails',
  imports: [MediaImage, TextPipe],
  template: `<ul>
    @for (picture of pictures(); track picture.src) {
      <li>
        <button
          type="button"
          [attr.aria-label]="'Picture {number}' | text: { number: $index + 1 }"
          [attr.aria-current]="$index === index() || null"
          (click)="index.set($index)"
        >
          <core-media-image
            ratio="1"
            [picture]="picture"
            [sizes]="{ phone: '20vw', desktop: '5rem' }"
          />
        </button>
      </li>
    }
  </ul>`,
  styles: `
    ul {
      display: flex;
      gap: calc(var(--space) * 2);
      margin: 0;
      padding: 2px;
      overflow: auto;
      list-style: none;
      scrollbar-width: thin;
    }
    li {
      flex: 0 0 4.5rem;
    }
    button {
      display: block;
      inline-size: 100%;
      overflow: hidden;
      padding: 0;
      border: 2px solid transparent;
      border-radius: var(--radius);
      transition: border-color var(--motion);
      background: var(--color-border);
      cursor: pointer;
    }
    [aria-current] {
      border-color: var(--color-primary);
    }
    @container (width >= 36rem) {
      ul {
        flex-direction: column;
        max-block-size: 34rem;
      }
    }
  `,
})
export class GalleryThumbnails {
  readonly pictures = input.required<readonly Picture[]>();
  readonly index = model(0);
}
