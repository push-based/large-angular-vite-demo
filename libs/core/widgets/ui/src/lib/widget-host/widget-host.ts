import { NgComponentOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  Injector,
  Type,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  resource,
  untracked,
} from '@angular/core';
import {
  PersonalStore,
  WidgetPlacement,
} from '@marketplace/core/configuration/util';
import { Tracker } from '@marketplace/core/tracking/util';
import {
  PageContext,
  WidgetRegistry,
  provideWidget,
} from '@marketplace/core/widgets/util';
import { ReportFailure } from '../report-failure/report-failure';

interface Placed {
  readonly component: Type<unknown>;
  readonly placement: WidgetPlacement;
  readonly context: PageContext;
}

/**
 * Draws one widget by name, at once, so it has to be loaded before. When it is
 * missing, switched off or breaks, its `fallback` takes its place, if it has
 * one. A widget for one
 * kind of screen is always there, and hidden with CSS on the other one. One with
 * nothing to show puts `hidden` on itself, and the page closes the gap.
 */
@Component({
  selector: 'core-widget-host',
  imports: [NgComponentOutlet, ReportFailure],
  template: `
    @for (widget of widgets(); track widget.injector) {
      @boundary {
        <ng-container
          [ngComponentOutlet]="widget.component"
          [ngComponentOutletInjector]="widget.injector"
        />
      }
      @error {
        <ng-container
          [coreReportFailure]="'widget ' + widget.name"
          [error]="$error"
          (reported)="giveUp(widget.name)"
        />
      }
    }
  `,
  styles: `
    core-widget-host {
      display: block;
      min-width: 0;
    }
    /*
     * A size container has no width of its own. Where a template is only as wide
     * as what is in it, this is how wide that is.
     */
    core-widget-host > * {
      contain-intrinsic-inline-size: 12rem;
    }
    /*
     * Outside of a section a widget stands in a row, such as in a header, and
     * takes the room it needs there.
     */
    core-widget-host:not(core-section core-widget-host) > * {
      container-type: normal !important;
    }
    @media (width < 48rem) {
      core-widget-host.core-only-desktop {
        display: none;
      }
    }
    @media (width >= 48rem) {
      core-widget-host.core-only-phone {
        display: none;
      }
    }
  `,
  // For the element of the widget, which is somebody else's.
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class.core-only-desktop]': "placement().only === 'desktop'",
    '[class.core-only-phone]': "placement().only === 'phone'",
  },
})
export class WidgetHost {
  private readonly registry = inject(WidgetRegistry);
  private readonly injector = inject(Injector);
  private readonly tracker = inject(Tracker);
  private readonly personal = inject(PersonalStore);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly placement = input.required<WidgetPlacement>();
  readonly context = input<PageContext>({});

  /** Those that broke here. Another placement starts all over. */
  private readonly broken = linkedSignal<WidgetPlacement, readonly string[]>({
    source: this.placement,
    computation: () => [],
  });
  /** The widget and what stands in for it, without those that broke. */
  private readonly candidates = computed(() => {
    // Operators can switch a widget off for a group or a person.
    const { values: features } = this.personal.read('features');
    return withFallbacks(this.placement()).filter(
      ({ widget }) =>
        features[widget] !== false && !this.broken().includes(widget),
    );
  });

  private readonly placed = computed<Placed | undefined>(
    () => {
      for (const placement of this.candidates()) {
        const component = this.registry.find(placement.widget);
        if (component) return { component, placement, context: this.context() };
      }
      return undefined;
    },
    { equal: isSameWidget },
  );

  /**
   * Options the market, a group or the person set for this widget, over those of
   * the placement. As text, so only a real change starts the widget again. What
   * somebody chooses on the widget itself is under `choices`, and left to it.
   */
  private readonly overrides = computed(() => {
    const name = this.placed()?.placement.widget;
    if (!name) return '{}';
    const { choices: _, ...options } = this.personal.read(
      `widget:${name}`,
    ).values;
    return JSON.stringify(options);
  });

  /** One or none. A list, because a changed widget has to start all over. */
  protected readonly widgets = computed(() => {
    const placed = this.placed();
    if (!placed) return [];
    const { component, placement, context } = placed;
    const { widget: name, design } = placement;
    const label = placement.label ?? this.placement().label;
    const options = {
      // It is loaded, so this stays. Asking openly would start it again
      // each time another widget arrives.
      ...untracked(() => this.registry.optionsOf(name)),
      ...(label && SPOKEN_FOR),
      ...placement.options,
      ...(JSON.parse(this.overrides()) as object),
    };
    const injector = Injector.create({
      parent: this.injector,
      providers: [provideWidget({ name, design, options, context, label })],
    });
    return [{ name, component, injector }];
  });

  protected giveUp(name: string): void {
    this.broken.update((broken) => [...broken, name]);
  }

  constructor() {
    // The page loads what it needs. That a widget breaks shows only here.
    resource({
      params: () => {
        const isNeeded = this.broken().length > 0 && !this.placed();
        const names = this.candidates().map(({ widget }) => widget);
        return isNeeded && names.length ? names : undefined;
      },
      loader: ({ params }) => this.registry.preload(params),
    });
    afterRenderEffect((onCleanup) => {
      const placed = this.placed();
      if (!placed || typeof IntersectionObserver === 'undefined') return;
      const observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        this.tracker.track({
          type: 'widget-view',
          widget: placed.placement.widget,
          design: placed.placement.design,
        });
      });
      observer.observe(this.element.nativeElement);
      onCleanup(() => observer.disconnect());
    });
  }
}

const withFallbacks = (placement: WidgetPlacement): WidgetPlacement[] => [
  placement,
  ...(placement.fallback ? withFallbacks(placement.fallback) : []),
];

/**
 * A widget with a label has a tab or a title around it, which must not lead to
 * nothing. Others may hide while they have nothing to show.
 */
const SPOKEN_FOR = { whenEmpty: 'say' };

/** Pages often make a new context with the same values, which isn't a change. */
function isSameWidget(a: Placed | undefined, b: Placed | undefined): boolean {
  if (!a || !b) return a === b;
  const keys = Object.keys(a.context);
  return (
    a.component === b.component &&
    a.placement === b.placement &&
    keys.length === Object.keys(b.context).length &&
    keys.every((key) => a.context[key] === b.context[key])
  );
}
