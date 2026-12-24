import { ApplicationRef, Component, inputBinding, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import { WidgetPlacement } from '@marketplace/core/configuration/util';
import { ErrorReporter, messageOf } from '@marketplace/core/errors/util';
import {
  TrackerFake,
  provideTrackerFake,
} from '@marketplace/core/tracking/testing';
import { PageContext, injectWidget } from '@marketplace/core/widgets/util';
import {
  WidgetRegistryFake,
  provideWidgetRegistryFake,
} from '@marketplace/core/widgets/testing';
import { WidgetHost } from './widget-host';

describe(WidgetHost, () => {
  afterEach(() => vi.unstubAllGlobals());

  it('gives the widget its design and what the page is about', async () => {
    mountHost({
      widget: 'listing/details/gallery',
      design: 'grid',
    });

    await expect.poll(readPage).toBe('grid of demo:1, opened 0 times');
  });

  it('starts a new widget when the page is about something else', async () => {
    const { context } = mountHost({ widget: 'listing/details/gallery' });
    await userEvent.click(await screen.findByRole('button'));
    await expect.poll(readPage).toContain('demo:1, opened 1 times');

    context.set({ listingId: 'demo:2' });

    await expect.poll(readPage).toContain('demo:2, opened 0 times');
  });

  it('keeps the widget when nothing really changed', async () => {
    const { context } = mountHost({ widget: 'listing/details/gallery' });
    await userEvent.click(await screen.findByRole('button'));

    context.set({ listingId: 'demo:1' });

    await userEvent.click(await screen.findByRole('button'));
    await expect.poll(readPage).toContain('demo:1, opened 2 times');
  });

  it('keeps the widget while others load', async () => {
    mountHost({ widget: 'listing/details/gallery' });
    await userEvent.click(await screen.findByRole('button'));
    await expect.poll(readPage).toContain('opened 1 times');
    const button = screen.getByRole('button');

    const registry = TestBed.inject(WidgetRegistryFake);
    registry.setOptions('listing/details/late', { size: 'large' });
    await TestBed.inject(ApplicationRef).whenStable();

    expect(screen.getByRole('button')).toBe(button);
    expect(readPage()).toContain('opened 1 times');
  });

  it('says which screen it is for, for the CSS to hide it on the other one', async () => {
    mountHost({ widget: 'listing/details/gallery', only: 'phone' });

    await expect.poll(readPage).toContain('demo:1');
    expect(screen.getByTestId('page').className).toBe('core-only-phone');
  });

  it('tells a widget what announces it, which must not lead to nothing', async () => {
    mountHost({ widget: 'listing/details/documents', label: 'Papers' });

    await expect.poll(readPage).toBe('Papers: none');
  });

  it('starts a preset with its options, and a placement can say otherwise', async () => {
    mountHost({
      widget: 'listing/details/papers',
      options: { empty: 'nothing signed' },
    });

    await expect.poll(readPage).toBe('Contracts: nothing signed');
  });

  it('reports a widget that breaks and shows nothing instead', async () => {
    const { reported } = mountHost({ widget: 'listing/details/broken' });

    await expect
      .poll(() => reported)
      .toEqual(['widget listing/details/broken: No pictures']);
    expect(readPage()).toBe('');
  });

  it('draws what stands in for a widget that is missing or breaks', async () => {
    const { reported } = mountHost({
      widget: 'listing/details/gone',
      label: 'Papers',
      fallback: {
        widget: 'listing/details/broken',
        fallback: { widget: 'listing/details/documents' },
      },
    });

    await expect.poll(readPage).toBe('Papers: none');
    expect(reported).toEqual(['widget listing/details/broken: No pictures']);
  });

  it('loads what stands in only once it is needed', async () => {
    mountHost({
      widget: 'listing/details/broken',
      fallback: { widget: 'listing/details/late' },
    });
    const registry = TestBed.inject(WidgetRegistryFake);

    await expect.poll(() => registry.getPreloaded()).toHaveLength(1);
    registry.setWidgets({ 'listing/details/late': Late });

    await expect.poll(readPage).toBe('Here I am');
  });

  it('counts a view once somebody can see it', async () => {
    const scrollIntoView = stubVisibility();
    mountHost({ widget: 'listing/details/gallery', design: 'grid' });
    const { events } = TestBed.inject(TrackerFake);

    await expect.poll(scrollIntoView).toBe(true);

    expect(events()).toEqual([
      {
        type: 'widget-view',
        widget: 'listing/details/gallery',
        design: 'grid',
      },
    ]);
  });

  function readPage() {
    return screen.getByTestId('page').textContent.trim();
  }

  function mountHost(placement: WidgetPlacement) {
    const reported: string[] = [];
    TestBed.configureTestingModule({
      rethrowApplicationErrors: false,
      providers: [
        provideWidgetRegistryFake(),
        provideTrackerFake(),
        {
          provide: ErrorReporter,
          useValue: {
            report: (error: unknown, where: string) =>
              reported.push(`${where}: ${messageOf(error)}`),
          },
        },
      ],
    });
    TestBed.inject(WidgetRegistryFake).setWidgets({
      'listing/details/gallery': Gallery,
      'listing/details/broken': Broken,
      'listing/details/documents': Documents,
      'listing/details/papers': Papers,
    });
    TestBed.inject(WidgetRegistryFake).setOptions('listing/details/papers', {
      title: 'Contracts',
      empty: 'none',
    });
    const context = signal<PageContext>({ listingId: 'demo:1' });
    const { nativeElement } = TestBed.createComponent(WidgetHost, {
      bindings: [
        inputBinding('placement', () => placement),
        inputBinding('context', context),
      ],
    });
    nativeElement.dataset['testid'] = 'page';
    return { context, reported };
  }

  /** jsdom has no layout, so the test says when something is visible. */
  function stubVisibility() {
    let show: (() => void) | undefined;
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(tell: (entries: unknown[]) => void) {
          show = () => tell([{ isIntersecting: true }]);
        }
        observe = () => undefined;
        disconnect = () => undefined;
      },
    );
    return () => {
      show?.();
      return show !== undefined;
    };
  }
});

@Component({
  selector: 'core-gallery',
  template: `<button type="button" (click)="opened.set(opened() + 1)">
    {{ widget.design }} of {{ widget.context['listingId'] }}, opened
    {{ opened() }} times
  </button>`,
})
class Gallery {
  protected readonly widget = injectWidget();
  protected readonly opened = signal(0);
}

@Component({ selector: 'core-broken', template: '' })
class Broken {
  constructor() {
    throw new Error('No pictures');
  }
}

@Component({ selector: 'core-late', template: 'Here I am' })
class Late {}

@Component({
  selector: 'core-documents',
  template: `{{ widget.label }}:
    {{ widget.options['whenEmpty'] === 'say' ? 'none' : '' }}`,
})
class Documents {
  protected readonly widget = injectWidget();
}

@Component({
  selector: 'core-papers',
  template: "{{ widget.options['title'] }}: {{ widget.options['empty'] }}",
})
class Papers {
  protected readonly widget = injectWidget();
}
