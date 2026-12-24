import {
  Component,
  booleanAttribute,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import {
  Picture,
  PictureSizes,
  backdropOf,
  focusOf,
  sizesOf,
  srcsetOf,
} from '@marketplace/core/media/util';

/** An image in the size the screen needs. Its place is free from the start. */
@Component({
  selector: 'core-media-image',
  template: `
    @let one = picture();
    @if (isBroken()) {
      <span role="img" [attr.aria-label]="one.alt">{{ one.alt }}</span>
    } @else {
      <!-- The sizes come before the address, or the browser loads it first. -->
      <img
        decoding="async"
        [alt]="one.alt"
        [width]="one.width"
        [height]="one.height"
        [attr.loading]="priority() ? 'eager' : 'lazy'"
        [attr.fetchpriority]="priority() ? 'high' : null"
        [attr.sizes]="sizesText()"
        [attr.srcset]="srcset()"
        [src]="one.src"
        [style.object-position]="position()"
        (error)="isBroken.set(true)"
      />
    }
  `,
  styleUrl: './media-image.scss',
  host: {
    '[style.aspect-ratio]': 'ratio() ?? picture().width / picture().height',
    '[class.whole]': 'whole() || picture().isCutOut',
    '[style.background]': 'backdrop()',
  },
})
export class MediaImage {
  readonly picture = input.required<Picture>();
  readonly sizes = input<PictureSizes>({ phone: '100vw', desktop: '50vw' });
  /** For the one image people see first. The others wait until they are near. */
  readonly priority = input(false, { transform: booleanAttribute });
  /** Such as `4 / 3`, to make images of a list alike. */
  readonly ratio = input<string>();
  /** Shows all of it with space around, instead of cutting the edges off. */
  readonly whole = input(false, { transform: booleanAttribute });

  /** A cut-out stands in front of its color, unless the page has a scene for it. */
  readonly bare = input(false, { transform: booleanAttribute });

  protected readonly backdrop = computed(() =>
    this.bare() ? 'none' : backdropOf(this.picture()),
  );
  protected readonly srcset = computed(() => srcsetOf(this.picture()));
  protected readonly sizesText = computed(() =>
    this.srcset() ? sizesOf(this.sizes()) : undefined,
  );
  /** What matters stays in view when a frame cuts off the rest. */
  protected readonly position = computed(() => {
    const { x, y } = focusOf(this.picture());
    return x === 0.5 && y === 0.5 ? undefined : `${x * 100}% ${y * 100}%`;
  });
  protected readonly isBroken = linkedSignal<Picture, boolean>({
    source: this.picture,
    computation: () => false,
  });
}
