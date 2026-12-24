import { TestBed } from '@angular/core/testing';
import {
  Router,
  provideRouter,
  withComponentInputBinding,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import {
  CollectionsSeed,
  provideCollectionsFakes,
} from '@marketplace/discovery/collections/testing';
import { collectionTitle } from '@marketplace/entities/collection/model';
import {
  CollectionRepositoryFake,
  collectionMother,
} from '@marketplace/entities/collection/testing';
import { CollectionIndexPage } from '../collection-index-page/collection-index-page';

describe(CollectionIndexPage, () => {
  it('shows what there is', async () => {
    const collections = collectionMother.list(3, { status: 'published' });
    await openPage({ collections });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Collections' }),
    ).toBeInstanceOf(HTMLElement);
    expect(
      (await screen.findAllByText(collectionTitle(collections[0]))).length,
    ).toBeGreaterThan(0);
  });

  it('finds by words, and keeps them in the address', async () => {
    await openPage({
      collections: [
        collectionMother.build({
          id: 'demo:1',
          name: 'Lantern',
          status: 'published',
        }),
        collectionMother.build({
          id: 'demo:2',
          name: 'Compass',
          status: 'published',
        }),
      ],
    });
    await screen.findAllByText('Compass');

    await userEvent.type(screen.getByRole('searchbox'), 'lantern{Enter}');

    await expect.poll(() => screen.queryAllByText('Compass')).toEqual([]);
    expect((await screen.findAllByText('Lantern')).length).toBeGreaterThan(0);
    expect(TestBed.inject(Router).url).toContain('q=lantern');
  });

  it('says so when nothing fits, and shows everything again', async () => {
    await openPage(
      { collections: collectionMother.list(2, { status: 'published' }) },
      '?q=xyzzy',
    );

    await userEvent.click(
      await screen.findByRole('button', { name: 'Show everything' }),
    );

    await expect.poll(() => screen.queryByText('Nothing fits')).toBeNull();
    expect(TestBed.inject(Router).url).not.toContain('q=');
  });

  it('can be tried again when it fails', async () => {
    const collections = collectionMother.list(1, { status: 'published' });
    await openPage({ collections }, '', 503);
    const again = await screen.findByRole('button', { name: 'Try again' });

    TestBed.inject(CollectionRepositoryFake).refuse(undefined);
    await userEvent.click(again);

    expect(
      (await screen.findAllByText(collectionTitle(collections[0]))).length,
    ).toBeGreaterThan(0);
  });

  async function openPage(seed: CollectionsSeed, query = '', refusal?: number) {
    TestBed.configureTestingModule({
      providers: [
        provideCollectionsFakes(seed),
        provideRouter(
          [{ path: 'page', component: CollectionIndexPage }],
          withComponentInputBinding(),
        ),
      ],
    });
    TestBed.inject(CollectionRepositoryFake).refuse(refusal);
    await RouterTestingHarness.create(`/page${query}`);
  }
});
