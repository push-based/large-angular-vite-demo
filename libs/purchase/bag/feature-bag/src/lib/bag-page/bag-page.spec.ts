import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import { provideBrowserStorageFake } from '@marketplace/core/storage/testing';
import { Listing } from '@marketplace/entities/listing/model';
import { listingMother } from '@marketplace/entities/listing/testing';
import { BagStore } from '@marketplace/purchase/bag/data-access';
import { provideBagFakes } from '@marketplace/purchase/bag/testing';
import { BagPage } from '../bag-page/bag-page';

describe(BagPage, () => {
  it('invites to look around while it is empty', async () => {
    openPage();

    expect(await screen.findByText('Your bag is empty')).toBeInstanceOf(
      HTMLElement,
    );
  });

  it('adds up what is in it', async () => {
    const store = openPage();

    store.add('demo:1', 2);

    expect(await screen.findByText('2 things')).toBeInstanceOf(HTMLElement);
    expect(screen.getByText('€40')).toBeInstanceOf(HTMLElement);
  });

  it('counts again when somebody wants one more', async () => {
    const store = openPage();
    store.add('demo:1');

    await userEvent.click(
      await screen.findByRole('button', { name: 'One more' }),
    );

    expect(await screen.findByText('2 things')).toBeInstanceOf(HTMLElement);
  });

  it('takes something out', async () => {
    const store = openPage();
    store.add('demo:1');

    await userEvent.click(
      await screen.findByRole('button', { name: 'Take Small lamp out' }),
    );

    expect(await screen.findByText('Your bag is empty')).toBeInstanceOf(
      HTMLElement,
    );
  });

  it('says which size each line is, and takes out the right one', async () => {
    const store = openPage({ variants: ['Size=M | 4', 'Size=L | 2'] });
    store.add('demo:1', 1, 'm');
    store.add('demo:1', 1, 'l');

    await userEvent.click(
      await screen.findByRole('button', { name: 'Take Small lamp, M out' }),
    );

    expect(await screen.findByText('One thing')).toBeInstanceOf(HTMLElement);
    expect(screen.getByText('L')).toBeInstanceOf(HTMLElement);
    expect(screen.queryByText('M')).toBeNull();
  });

  it('puts something aside and back', async () => {
    const store = openPage();
    store.add('demo:1');

    await userEvent.click(
      await screen.findByRole('button', { name: 'Keep for later' }),
    );
    await userEvent.click(
      await screen.findByRole('button', { name: 'Back into the bag' }),
    );

    expect(await screen.findByText('One thing')).toBeInstanceOf(HTMLElement);
  });

  function openPage(attributes: Listing['attributes'] = {}) {
    const lamp = listingMother.build({
      id: 'demo:1',
      title: 'Small lamp',
      price: { amount: 20, currency: 'EUR' },
      quantity: 5,
      attributes,
    });
    TestBed.configureTestingModule({
      providers: [
        provideBagFakes({ listings: [lamp] }),
        provideBrowserStorageFake(),
        provideRouter([]),
      ],
    });
    TestBed.createComponent(BagPage);
    return TestBed.inject(BagStore);
  }
});
