import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { provideBrowserStorageFake } from '@marketplace/core/storage/testing';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import { BagStore } from '@marketplace/purchase/bag/data-access';
import { BagSeed, provideBagFakes } from '@marketplace/purchase/bag/testing';
import { BagButtonWidget } from '../bag-button-widget/bag-button-widget';

describe(BagButtonWidget, () => {
  it('counts what there is', async () => {
    mountBagButton();
    const first = await screen.findByRole('link', { name: /Bag/ });

    await expect.poll(() => first.textContent).toContain('3');
    await expect
      .poll(() => first.getAttribute('href'))
      .toBe('/wheels/purchase/bag');
  });

  it('says how many wait to who can’t see the dot', async () => {
    mountBagButton();

    expect(
      await screen.findByRole('link', { name: /3 waiting/ }),
    ).toBeInstanceOf(HTMLElement);
  });

  it('says what it is where there is only room for the picture', async () => {
    mountBagButton({ design: 'compact' });

    expect(
      await screen.findByRole('link', { name: 'Bag 3 waiting' }),
    ).toBeInstanceOf(HTMLElement);
  });

  function mountBagButton({
    seed = {},
    ...placed
  }: Partial<PlacedWidget> & { readonly seed?: BagSeed } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget(placed),
        provideBagFakes(seed),
        provideRouter([{ path: '**', children: [] }]),
        provideBrowserStorageFake(),
      ],
    });
    const bag = TestBed.inject(BagStore);
    bag.add('demo:1', 2);
    bag.add('demo:2');
    TestBed.createComponent(BagButtonWidget);
  }
});
