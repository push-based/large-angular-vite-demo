import { Injector, inject, resource } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Remembered, startWith } from './remembered';

describe(Remembered, () => {
  it('forgets the one nobody added for the longest time', () => {
    const remembered = new Remembered<number>(2);

    remembered.add('one', 1);
    remembered.add('two', 2);
    remembered.add('one', 11);
    remembered.add('three', 3);

    expect(remembered.get('one')).toBe(11);
    expect(remembered.get('two')).toBeUndefined();
    expect(remembered.get('three')).toBe(3);
  });
});

describe(startWith, () => {
  it('shows what is known at once, and the newest after that', async () => {
    const loaded = load(async () => 'newest');

    startWith(loaded, 'known');

    expect(loaded.value()).toBe('known');
    await expect.poll(() => loaded.value()).toBe('newest');
  });

  it('waits as usual when nothing is known', async () => {
    const loaded = load(async () => 'newest');

    startWith(loaded, undefined);

    expect(loaded.hasValue()).toBe(false);
    await expect.poll(() => loaded.value()).toBe('newest');
  });

  const load = (loader: () => Promise<string>) =>
    TestBed.runInInjectionContext(() =>
      resource<string, true>({
        params: () => true,
        loader,
        injector: inject(Injector),
      }),
    );
});
