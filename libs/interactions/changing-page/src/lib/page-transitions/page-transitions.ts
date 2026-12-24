import { DOCUMENT, inject } from '@angular/core';
import {
  Router,
  UrlTree,
  ViewTransitionInfo,
  ViewTransitionsFeature,
  withViewTransitions,
} from '@angular/router';
import { Interactions } from '@marketplace/core/interactions/util';
import { changingPage } from '../changing-page';
import { SharedPictures } from '../shared-picture/shared-picture';

const DURATION = 250;
const DISTANCE = '4rem';

/**
 * Moves between pages the way the market chose. A feature of the app's router:
 *
 * ```ts
 * provideRouter(routes, withPageTransitions())
 * ```
 *
 * Browsers without view transitions change the page at once. So do people who
 * asked for less movement.
 */
export function withPageTransitions(): ViewTransitionsFeature {
  return withViewTransitions({
    skipInitialTransition: true,
    onViewTransitionCreated: playPageTransition,
  });
}

function playPageTransition({ transition }: ViewTransitionInfo): void {
  const { defaultView: view, documentElement: root } = inject(DOCUMENT);
  const choice = inject(Interactions).choice(changingPage);
  const navigation = inject(Router).currentNavigation();
  const wantsLessMotion = view?.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  // Only filters or a tab changed: the page itself is still the same one.
  const staysOnPage =
    pathOf(navigation?.previousNavigation?.finalUrl) ===
    pathOf(navigation?.finalUrl);

  if (choice === 'nothing' || wantsLessMotion || staysOnPage) {
    transition.skipTransition();
    return;
  }
  inject(SharedPictures).moveDuring(transition.finished);
  // The browser fades by itself, and lets pictures with the same name grow.
  if (choice !== 'slide') return;

  const isGoingBack = navigation?.trigger === 'popstate';
  const [before, after] = isGoingBack
    ? [DISTANCE, `-${DISTANCE}`]
    : [`-${DISTANCE}`, DISTANCE];
  const move = (part: 'old' | 'new', keyframes: Keyframe[]) =>
    root.animate(keyframes, {
      duration: DURATION,
      easing: 'ease-out',
      fill: 'both',
      pseudoElement: `::view-transition-${part}(root)`,
    });
  transition.ready.then(
    () => {
      move('old', [{ translate: '0' }, { translate: before }]);
      move('new', [{ translate: after }, { translate: '0' }]);
    },
    // Skipped, because the next page came in between.
    () => undefined,
  );
}

function pathOf(url: UrlTree | undefined): string | undefined {
  return url?.toString().replace(/[?#].*/, '');
}
