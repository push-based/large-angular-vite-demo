import { TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import { of } from 'rxjs';
import {
  ActionsFake,
  provideActionsFake,
} from '@marketplace/core/actions/testing';
import { useMarket } from '@marketplace/core/configuration/testing';
import { provideConsentFake } from '@marketplace/core/consent/testing';
import { BrowserStorageFake } from '@marketplace/core/storage/testing';
import { Listing, listingTitle } from '@marketplace/entities/listing/model';
import {
  ListingRepositoryFake,
  listingMother,
} from '@marketplace/entities/listing/testing';
import { provideDetailsFakes } from '@marketplace/listing/details/testing';
import { ListingDetailsPage } from '../listing-details-page/listing-details-page';

describe(ListingDetailsPage, () => {
  it('shows the one from the address', async () => {
    openPage();

    expect(
      (await screen.findAllByText(listingTitle(ONE))).length,
    ).toBeGreaterThan(0);
    await expect.poll(() => document.title).toContain(listingTitle(ONE));
  });

  it('remembers what somebody opened, for suggestions', async () => {
    openPage();
    await screen.findAllByText(listingTitle(ONE));

    await expect
      .poll(() => TestBed.inject(BrowserStorageFake).get('seen:wheels'))
      .toEqual([ONE.id]);
  });

  it('doesn’t remember what is gone', async () => {
    openPage({ id: 'demo:404' });
    await screen.findByText('This isn’t here any more');

    expect(
      TestBed.inject(BrowserStorageFake).get('seen:wheels'),
    ).toBeUndefined();
  });

  it('says so when it is gone', async () => {
    openPage({ id: 'demo:404' });

    expect(await screen.findByText('This isn’t here any more')).toBeInstanceOf(
      HTMLElement,
    );
  });

  it('can be tried again when it fails', async () => {
    const fake = openPage({ refusal: 503 });
    const again = await screen.findByRole('button', { name: 'Try again' });

    fake.refuse(undefined);
    await userEvent.click(again);

    expect(
      (await screen.findAllByText(listingTitle(ONE))).length,
    ).toBeGreaterThan(0);
  });

  it('leaves the record of it to those who work with it', async () => {
    openPage();

    await screen.findAllByText(listingTitle(ONE));
    expect(screen.queryByText('Type')).toBeNull();
  });

  it('offers only what this market can do', async () => {
    openPage({
      unavailable: [
        'offer.start',
        'message.start',
        'saved.toggle',
        'compare.add',
        'report.start',
      ],
    });

    await userEvent.click(
      await screen.findByRole('button', { name: 'Add to bag' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'More' }));

    expect(TestBed.inject(ActionsFake).ran()).toEqual([
      { name: 'bag.add', params: { listingId: ONE.id } },
    ]);
    expect(
      screen.queryByRole('menuitem', { name: 'Make an offer' }),
    ).toBeNull();
  });

  it('asks people to write where a price tag isn’t enough', async () => {
    openPage({ listing: { ...ONE, saleMode: 'contact' } });

    expect(
      await screen.findByRole('button', { name: 'Write a message' }),
    ).toBeInstanceOf(HTMLElement);
    expect(screen.queryByRole('button', { name: 'Add to bag' })).toBeNull();
  });

  it('leaves buying to the widget that does it', async () => {
    openPage();
    await screen.findByRole('button', { name: 'Add to bag' });

    useMarket({
      market: 'wheels',
      pages: {
        'listing/details/listing-details': {
          template: 'listing/classic',
          slots: {
            summary: [
              {
                arrange: 'stack',
                widgets: [{ widget: 'purchase/bag/buy-box' }],
              },
            ],
          },
        },
      },
    });

    await expect
      .poll(() => screen.queryByRole('button', { name: 'Add to bag' }))
      .toBeNull();
  });

  const ONE = listingMother.build({
    id: 'demo:4',
    status: 'live',
    quantity: 1,
    saleMode: 'offers',
  });

  function openPage({
    id = ONE.id,
    refusal,
    listing = ONE,
    unavailable = [],
  }: {
    readonly id?: string;
    readonly refusal?: number;
    readonly listing?: Listing;
    readonly unavailable?: readonly string[];
  } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideDetailsFakes({ listings: [listing] }),
        provideActionsFake(),
        provideConsentFake(['suggestions']),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id })) },
        },
      ],
    });
    TestBed.inject(ActionsFake).setUnavailable(...unavailable);
    const fake = TestBed.inject(ListingRepositoryFake);
    fake.refuse(refusal);
    TestBed.createComponent(ListingDetailsPage);
    return fake;
  }
});
