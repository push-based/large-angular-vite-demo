import {
  Component,
  ElementRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { MoneyPipe, TextPipe } from '@marketplace/core/localization/ui';
import { MediaImage } from '@marketplace/core/media/ui';
import { MarketLink } from '@marketplace/core/navigation/ui';
import { Button } from '@marketplace/design-system/button';
import { Icon } from '@marketplace/design-system/icon';
import { Turns } from '@marketplace/design-system/turns';
import { Listing } from '@marketplace/entities/listing/model';
import { ListingTitlePipe } from '@marketplace/entities/listing/ui';
import { SharedPicture } from '@marketplace/interactions/changing-page';
import { mix } from '@marketplace/toolkit/colors';
import { ProductHeroOptions } from '../product-hero-options';

/** Light enough for dark words on it, whatever the color. */
const LIGHT = 0.42;
const PLACES = 4;

/** The first of each color, so the room looks different each time. */
export function inDifferentColors(
  listings: readonly Listing[],
): readonly Listing[] {
  const colorOf = ({ id, pictures }: Listing) => pictures[0]?.color ?? id;
  const colors = listings.map(colorOf);
  return listings
    .filter((one, index) => colors.indexOf(colorOf(one)) === index)
    .slice(0, PLACES);
}

/**
 * A studio in the color of what stands in it. Several things take turns, and
 * the whole room changes its color with them.
 */
@Component({
  selector: 'blocks-product-hero-stage',
  imports: [
    Button,
    Icon,
    ListingTitlePipe,
    MarketLink,
    MediaImage,
    MoneyPipe,
    SharedPicture,
    TextPipe,
    Turns,
  ],
  templateUrl: './product-hero-stage.html',
  styleUrl: './product-hero-stage.scss',
  host: {
    '[style.--scene]': 'scene()',
    '(pointermove)': 'look($event)',
    '(pointerleave)': 'gaze.set({ x: 0, y: 0 })',
  },
})
export class ProductHeroStage {
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly options = input.required<ProductHeroOptions>();
  readonly listings = input.required<readonly Listing[]>();

  protected readonly at = signal(0);
  protected readonly current = computed(() => this.listings()[this.at()]);
  /** One long word behind it: the first one of its name. */
  protected readonly word = computed(() => this.current().title.split(' ')[0]);
  protected readonly scene = computed(() => lightOf(this.current()));
  /** From -1 to 1: where the mouse is, seen from the middle. */
  protected readonly gaze = signal({ x: 0, y: 0 });

  protected colorOf(listing: Listing): string {
    return listing.pictures[0]?.color ?? 'var(--color-border)';
  }

  /** Those that already had their turn leave to the left, the others wait on the right. */
  protected placeOf(index: number): 'now' | 'gone' | 'next' {
    const count = this.listings().length;
    const ahead = (index - this.at() + count) % count;
    if (ahead === 0) return 'now';
    return ahead <= count / 2 ? 'next' : 'gone';
  }

  protected look({ pointerType, clientX, clientY }: PointerEvent): void {
    if (pointerType !== 'mouse') return;
    const { left, top, width, height } = this.element.getBoundingClientRect();
    if (!width || !height) return;
    this.gaze.set({
      x: ((clientX - left) / width) * 2 - 1,
      y: ((clientY - top) / height) * 2 - 1,
    });
  }
}

function lightOf(listing: Listing): string | null {
  const color = listing.pictures[0]?.color;
  return color ? mix(color, '#ffffff', LIGHT) : null;
}
