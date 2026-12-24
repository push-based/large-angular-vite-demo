import {
  DOCUMENT,
  Directive,
  computed,
  inject,
  input,
  numberAttribute,
  output,
} from '@angular/core';
import { Interactions } from '@marketplace/core/interactions/util';
import { Movement } from '@marketplace/core/motion/ui';
import { overlapOf } from '@marketplace/toolkit/geometry';
import {
  AddingChoice,
  AddingResponse,
  addingToTheBag,
} from '../adding-to-the-bag';
import { BagTargets } from '../bag-target/bag-target';

/**
 * For the button that adds something. Tell it once that really is in the bag,
 * and it does what the market chose. What it can't do itself comes out of
 * `responded`:
 *
 * ```html
 * <img #picture … />
 * <button
 *   interactionAdding
 *   #adding="interactionAdding"
 *   [picture]="picture"
 *   [quantity]="inBag()"
 *   (click)="add().then(() => adding.celebrate())"
 *   (responded)="respond($event)"
 * >
 *   Add to bag @if (adding.count(); as count) { <ds-badge>{{ count }}</ds-badge> }
 * </button>
 * ```
 *
 * Pictures fly to the element with `interactionBagTarget`.
 */
@Directive({
  selector: 'button[interactionAdding]',
  exportAs: 'interactionAdding',
  hostDirectives: [Movement],
})
export class Adding {
  private readonly interactions = inject(Interactions);
  private readonly movement = inject(Movement, { self: true });
  private readonly bags = inject(BagTargets);
  private readonly document = inject(DOCUMENT);

  /** Overrules what the market chose, for this button only. */
  readonly interactionAdding = input<AddingChoice | ''>('');
  /** What flies to the bag. */
  readonly picture = input<HTMLElement>();
  /** How many of this are in the bag already. */
  readonly quantity = input(0, { transform: numberAttribute });

  readonly responded = output<AddingResponse>();

  readonly choice = computed(
    () => this.interactionAdding() || this.interactions.choice(addingToTheBag),
  );
  /** To show on the button. Empty unless the market wants that and there is one. */
  readonly count = computed(() => {
    const quantity = this.quantity();
    if (this.choice() !== 'count-on-the-button' || quantity < 1) return '';
    return quantity > 99 ? '99+' : String(quantity);
  });

  /** Call it when the bag has said yes. */
  async celebrate(): Promise<void> {
    this.responded.emit(await this.respond());
  }

  private async respond(): Promise<AddingResponse> {
    switch (this.choice()) {
      case 'message':
        return 'show-message';
      case 'open-the-bag':
        return 'open-bag';
      case 'go-to-checkout':
        return 'go-to-checkout';
      case 'count-on-the-button':
        return 'announce';
      case 'fly-to-the-bag':
        return (await this.fly()) ? 'announce' : 'show-message';
    }
  }

  /** Does nothing when nobody would see it, or somebody asked for less movement. */
  private async fly(): Promise<boolean> {
    const picture = this.picture();
    if (!picture || !this.isVisible(picture)) return false;
    const bag = this.bags.findVisible((bag) => this.isVisible(bag));
    const duration = this.movement.duration() * 2.5;
    if (!bag || !duration || !picture.animate) return false;

    const from = picture.getBoundingClientRect();
    const to = bag.getBoundingClientRect();
    const copy = this.copyOf(picture, from);
    const x = to.x + to.width / 2 - (from.x + from.width / 2);
    const y = to.y + to.height / 2 - (from.y + from.height / 2);
    try {
      await copy.animate(
        [
          { transform: 'none', opacity: 1 },
          // Up a little and small first, so it doesn't cover the whole page.
          {
            transform: `translate(${x * 0.35}px, ${y * 0.35 - 24}px) scale(0.45)`,
            opacity: 1,
            offset: 0.45,
          },
          { transform: `translate(${x}px, ${y}px) scale(0.05)`, opacity: 0.6 },
        ],
        { duration, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' },
      ).finished;
    } catch {
      // Cancelled halfway, such as by leaving the page. It was still added.
    } finally {
      copy.remove();
    }
    return true;
  }

  private copyOf(picture: HTMLElement, place: DOMRect): HTMLElement {
    const copy = picture.cloneNode(true) as HTMLElement;
    copy.removeAttribute('id');
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    Object.assign(copy.style, {
      position: 'fixed',
      left: `${place.x}px`,
      top: `${place.y}px`,
      width: `${place.width}px`,
      height: `${place.height}px`,
      margin: '0',
      pointerEvents: 'none',
      viewTransitionName: 'none',
      zIndex: '1000',
    });
    this.document.body.append(copy);
    return copy;
  }

  private isVisible(element: HTMLElement): boolean {
    const { innerWidth: width = 0, innerHeight: height = 0 } =
      this.document.defaultView ?? {};
    const page = { x: 0, y: 0, width, height };
    return !!overlapOf(element.getBoundingClientRect(), page);
  }
}
