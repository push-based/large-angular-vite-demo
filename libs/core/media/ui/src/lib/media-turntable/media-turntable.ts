import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  output,
} from '@angular/core';
import { Picture, backdropOf } from '@marketplace/core/media/util';

const ROUND = 360;
/** Across the whole width, it turns this far. */
const PER_WIDTH = 300;
/** What is left of its speed after each frame, once let go. */
const FRICTION = 0.94;
const SLOWEST = 0.15;

/**
 * Something seen from all around. People turn it with a finger, the mouse or the
 * arrow keys, and it runs out slowly. A page can turn it as well, with `degrees`.
 */
@Component({
  selector: 'core-media-turntable',
  template: `@if (picture().turntable; as sheet) {
    <div [style.aspect-ratio]="picture().width / picture().height">
      <img
        alt=""
        draggable="false"
        [src]="sheet.src"
        [style.inline-size.%]="sheet.columns * 100"
        [style.block-size.%]="sheet.rows * 100"
        [style.translate]="place()"
        (load)="isLoaded.set(true); loaded.emit()"
      />
    </div>
  }`,
  styles: `
    :host {
      display: grid;
      align-items: center;
      opacity: 0;
      user-select: none;
    }
    :host(.loaded) {
      opacity: 1;
    }
    :host(.fixed) {
      pointer-events: none;
    }
    :host(:not(.fixed)) {
      cursor: grab;
      /* Up and down still scrolls the page. */
      touch-action: pan-y;
    }
    :host(:not(.fixed):active) {
      cursor: grabbing;
    }
    div {
      position: relative;
      overflow: clip;
    }
    img {
      position: absolute;
      inset: 0;
      max-inline-size: none;
    }
  `,
  host: {
    '[class.loaded]': 'isLoaded()',
    '[class.fixed]': 'fixed()',
    '[style.background]': 'backdrop()',
    '[attr.role]': "fixed() ? 'img' : 'slider'",
    '[attr.tabindex]': 'fixed() ? null : 0',
    '[attr.aria-label]': 'label()',
    '[attr.aria-valuemin]': 'fixed() ? null : 0',
    '[attr.aria-valuemax]': 'fixed() ? null : 359',
    '[attr.aria-valuenow]': 'fixed() ? null : angle()',
    '[attr.aria-valuetext]': "fixed() ? null : angle() + '°'",
    '(pointerdown)': 'take($event)',
    '(pointermove)': 'turn($event)',
    '(pointerup)': 'letGo()',
    '(pointercancel)': 'letGo()',
    '(keydown)': 'press($event)',
  },
})
export class MediaTurntable {
  private readonly view = inject(DOCUMENT).defaultView;
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly picture = input.required<Picture>();
  /** What people can do here, for screen readers: "Turn it around". */
  readonly label = input.required<string>();
  /** How far it is turned. Any number: after a whole round it starts over. */
  readonly degrees = model(0);
  /** Only the page turns it. */
  readonly fixed = input(false, { transform: booleanAttribute });
  /** Without the wall in its color, for pages with a scene of their own. */
  readonly bare = input(false, { transform: booleanAttribute });
  /** All sides are here. */
  readonly loaded = output<void>();

  protected readonly isLoaded = linkedSignal<string | undefined, boolean>({
    source: () => this.picture().turntable?.src,
    computation: () => false,
  });
  protected readonly backdrop = computed(() =>
    this.bare() ? undefined : backdropOf(this.picture()),
  );
  protected readonly angle = computed(
    () => ((Math.round(this.degrees()) % ROUND) + ROUND) % ROUND,
  );
  protected readonly place = computed(() => {
    const { columns, rows } = this.picture().turntable ?? {
      columns: 1,
      rows: 1,
    };
    const sides = columns * rows;
    const side = Math.round((this.angle() / ROUND) * sides) % sides;
    const x = ((side % columns) * -100) / columns;
    const y = (Math.floor(side / columns) * -100) / rows;
    return `${x}% ${y}%`;
  });

  private from?: number;
  private speed = 0;
  private frame?: number;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected take(event: PointerEvent): void {
    if (this.fixed() || event.button !== 0) return;
    this.stop();
    this.from = event.clientX;
    this.element.setPointerCapture?.(event.pointerId);
  }

  protected turn({ clientX }: PointerEvent): void {
    if (this.from === undefined) return;
    const width = this.element.clientWidth || 1;
    this.speed = ((clientX - this.from) / width) * PER_WIDTH;
    this.from = clientX;
    this.degrees.update((degrees) => degrees + this.speed);
  }

  protected letGo(): void {
    if (this.from === undefined) return;
    this.from = undefined;
    const wantsLessMotion = this.view?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (!wantsLessMotion) this.runOut();
  }

  protected press(event: KeyboardEvent): void {
    if (this.fixed()) return;
    const step = {
      ArrowRight: 15,
      ArrowUp: 15,
      ArrowLeft: -15,
      ArrowDown: -15,
    }[event.key];
    if (step === undefined && event.key !== 'Home') return;
    event.preventDefault();
    this.stop();
    this.degrees.update((degrees) => (step === undefined ? 0 : degrees + step));
  }

  private runOut(): void {
    if (Math.abs(this.speed) < SLOWEST) return;
    this.degrees.update((degrees) => degrees + this.speed);
    this.speed *= FRICTION;
    this.frame = this.view?.requestAnimationFrame(() => this.runOut());
  }

  private stop(): void {
    this.speed = 0;
    if (this.frame !== undefined) this.view?.cancelAnimationFrame(this.frame);
  }
}
