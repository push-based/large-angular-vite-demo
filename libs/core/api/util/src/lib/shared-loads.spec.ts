import {
  EnvironmentInjector,
  createEnvironmentInjector,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SharedLoads } from './shared-loads';

describe(SharedLoads, () => {
  it('asks once for what several widgets show', async () => {
    const { mountWidget, asked } = createPage();
    const [one, other] = [mountWidget('demo:1'), mountWidget('demo:1')];

    await expect.poll(() => one.shown()).toBe('demo:1, version 1');
    expect(other.shown()).toBe('demo:1, version 1');
    expect(asked).toEqual(['demo:1']);
  });

  it('has it at once for a widget that comes later', async () => {
    const { mountWidget, asked } = createPage();
    const first = mountWidget('demo:1');
    await expect.poll(() => first.shown()).toBeDefined();

    expect(mountWidget('demo:1').shown()).toBe('demo:1, version 1');
    expect(asked).toEqual(['demo:1']);
  });

  it('shows everybody what one of them loaded again', async () => {
    const { mountWidget } = createPage();
    const [one, other] = [mountWidget('demo:1'), mountWidget('demo:1')];
    await expect.poll(() => one.shown()).toBeDefined();

    one.loaded.reload();

    await expect.poll(() => other.shown()).toBe('demo:1, version 2');
  });

  it('follows to another one, without taking the others along', async () => {
    const { mountWidget } = createPage();
    const [one, other] = [mountWidget('demo:1'), mountWidget('demo:1')];

    one.id.set('demo:2');

    await expect.poll(() => one.shown()).toBe('demo:2, version 1');
    expect(other.shown()).toBe('demo:1, version 1');
  });

  it('forgets what nobody shows any more', async () => {
    const { mountWidget, asked } = createPage();
    const widget = mountWidget('demo:1');
    await expect.poll(() => widget.shown()).toBeDefined();

    widget.leave();
    const next = mountWidget('demo:1');

    await expect.poll(() => next.shown()).toBe('demo:1, version 2');
    expect(asked).toEqual(['demo:1', 'demo:1']);
  });

  it('shows what a list knew already, until the newest is here', async () => {
    const { mountWidget } = createPage();

    const { shown } = mountWidget('demo:1', 'demo:1, from a list');

    expect(shown()).toBe('demo:1, from a list');
    await expect.poll(shown).toBe('demo:1, version 1');
  });

  it('hears once from elsewhere that it changed, while somebody shows it', async () => {
    const { mountWidget, changed } = createPage();
    const [one, other] = [mountWidget('demo:1'), mountWidget('demo:1')];
    await expect.poll(() => one.shown()).toBe('demo:1, version 1');
    expect(changed.size).toBe(1);

    changed.forEach((reload) => reload());
    await expect.poll(() => other.shown()).toBe('demo:1, version 2');

    one.leave();
    expect(changed.size).toBe(1);
    other.leave();
    expect(changed.size).toBe(0);
  });

  it('loads nothing without knowing what', () => {
    const { mountWidget, asked } = createPage();

    const { loaded } = mountWidget(undefined);

    TestBed.tick();
    expect(loaded.status()).toBe('idle');
    expect(asked).toEqual([]);
  });

  function createPage() {
    const asked: string[] = [];
    const changed = new Set<() => void>();
    const mountWidget = (start: string | undefined, known?: string) => {
      const id = signal(start);
      const injector = createEnvironmentInjector(
        [],
        TestBed.inject(EnvironmentInjector),
      );
      const loaded = injector.runInContext(() =>
        TestBed.inject(SharedLoads).follow(() => {
          const one = id();
          return one === undefined
            ? undefined
            : {
                id: one,
                known: () => known,
                whenChanged: (reload: () => void) => {
                  changed.add(reload);
                  return () => changed.delete(reload);
                },
                loader: async () => {
                  asked.push(one);
                  const version = asked.filter((other) => other === one).length;
                  return `${one}, version ${version}`;
                },
              };
        }),
      );
      return {
        id,
        loaded,
        shown: () => (loaded.hasValue() ? loaded.value() : undefined),
        leave: () => injector.destroy(),
      };
    };
    return { mountWidget, asked, changed };
  }
});
