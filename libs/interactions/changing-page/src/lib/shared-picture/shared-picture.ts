import {
  DestroyRef,
  Directive,
  ElementRef,
  Service,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Interactions } from '@marketplace/core/interactions/util';
import { changingPage } from '../changing-page';

/**
 * Knows which picture of a listing takes part. Two with the same name on one
 * page, such as in the results and under "seen before", would stop the browser
 * from moving anything.
 */
@Service()
export class SharedPictures {
  private readonly waiting = signal<
    readonly {
      readonly owner: object;
      readonly id: () => string | undefined;
      readonly element: HTMLElement;
    }[]
  >([]);
  /** In the address people leave, or in the one they go to. */
  private readonly involved = signal<ReadonlySet<string>>(new Set());

  private readonly moves = signal(0);
  /**
   * While a page changes. A picture that is replaced now stops the movement, so
   * whoever has a better one waits.
   */
  readonly isMoving = computed(() => this.moves() > 0);

  constructor() {
    const router = inject(Router);
    router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (!(event instanceof NavigationStart)) return;
      this.involved.set(
        new Set([...partsOf(router.url), ...partsOf(event.url)]),
      );
    });
  }

  /** Until it is over, however it ends. */
  moveDuring(movement: Promise<unknown>): void {
    this.moves.update((moves) => moves + 1);
    const end = () => this.moves.update((moves) => moves - 1);
    movement.then(end, end);
  }

  /**
   * Only the listing people go to or come from: each picture that takes part
   * costs the browser a copy. The first one on the page wins, until it goes away.
   */
  takesPart(owner: object, id: string): boolean {
    if (!this.involved().has(id)) return false;
    return this.waiting().find((other) => other.id() === id)?.owner === owner;
  }

  /** The picture of a listing on this page, for whatever starts from it. */
  find(id: string): HTMLElement | undefined {
    return this.waiting().find((other) => other.id() === id)?.element;
  }

  add(
    owner: object,
    id: () => string | undefined,
    element: HTMLElement,
  ): () => void {
    this.waiting.update((waiting) => [...waiting, { owner, id, element }]);
    return () =>
      this.waiting.update((waiting) =>
        waiting.filter((other) => other.owner !== owner),
      );
  }
}

/** The ids in an address are among its parts. */
const partsOf = (url: string) =>
  decodeURI(url)
    .replace(/[?#].*/, '')
    .split('/')
    .map((part) => part.replaceAll('%3A', ':'));

/**
 * For the picture on a card and the large one on the page it opens. With the
 * same id on both, the first grows into the second, where the market wants it:
 *
 * ```html
 * <img [interactionSharedPicture]="listing.id" … />
 * ```
 */
@Directive({
  selector: '[interactionSharedPicture]',
  host: { '[style.view-transition-name]': 'name()' },
})
export class SharedPicture {
  private readonly interactions = inject(Interactions);
  private readonly pictures = inject(SharedPictures);

  /** The listing's id, once it is known. */
  readonly interactionSharedPicture = input<string>();

  protected readonly name = computed(() => {
    const id = this.interactionSharedPicture();
    const grows =
      this.interactions.choice(changingPage) ===
      'picture-grows-into-the-next-page';
    return id && grows && this.pictures.takesPart(this, id)
      ? pictureName(id)
      : null;
  });

  constructor() {
    const { nativeElement } = inject<ElementRef<HTMLElement>>(ElementRef);
    inject(DestroyRef).onDestroy(
      this.pictures.add(this, this.interactionSharedPicture, nativeElement),
    );
  }
}

/**
 * A name CSS accepts for any id. Everything unusual becomes its number, so two
 * ids never end up with the same name.
 */
function pictureName(id: string): string {
  const safe = id.replace(
    /[^a-z\d-]/gi,
    (character) => `_${character.codePointAt(0)?.toString(16)}_`,
  );
  return `picture-${safe}`;
}
