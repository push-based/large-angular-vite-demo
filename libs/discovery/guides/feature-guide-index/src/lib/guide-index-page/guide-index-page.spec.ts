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
  GuidesSeed,
  provideGuidesFakes,
} from '@marketplace/discovery/guides/testing';
import { guideTitle } from '@marketplace/entities/guide/model';
import {
  GuideRepositoryFake,
  guideMother,
} from '@marketplace/entities/guide/testing';
import { GuideIndexPage } from '../guide-index-page/guide-index-page';

describe(GuideIndexPage, () => {
  it('shows what there is', async () => {
    const guides = guideMother.list(3, { status: 'published' });
    await openPage({ guides });

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Guides and advice',
      }),
    ).toBeInstanceOf(HTMLElement);
    expect(
      (await screen.findAllByText(guideTitle(guides[0]))).length,
    ).toBeGreaterThan(0);
  });

  it('finds by words, and keeps them in the address', async () => {
    await openPage({
      guides: [
        guideMother.build({
          id: 'demo:1',
          title: 'Lantern',
          status: 'published',
        }),
        guideMother.build({
          id: 'demo:2',
          title: 'Compass',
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
      { guides: guideMother.list(2, { status: 'published' }) },
      '?q=xyzzy',
    );

    await userEvent.click(
      await screen.findByRole('button', { name: 'Show everything' }),
    );

    await expect.poll(() => screen.queryByText('Nothing fits')).toBeNull();
    expect(TestBed.inject(Router).url).not.toContain('q=');
  });

  it('can be tried again when it fails', async () => {
    const guides = guideMother.list(1, { status: 'published' });
    await openPage({ guides }, '', 503);
    const again = await screen.findByRole('button', { name: 'Try again' });

    TestBed.inject(GuideRepositoryFake).refuse(undefined);
    await userEvent.click(again);

    expect(
      (await screen.findAllByText(guideTitle(guides[0]))).length,
    ).toBeGreaterThan(0);
  });

  async function openPage(seed: GuidesSeed, query = '', refusal?: number) {
    TestBed.configureTestingModule({
      providers: [
        provideGuidesFakes(seed),
        provideRouter(
          [{ path: 'page', component: GuideIndexPage }],
          withComponentInputBinding(),
        ),
      ],
    });
    TestBed.inject(GuideRepositoryFake).refuse(refusal);
    await RouterTestingHarness.create(`/page${query}`);
  }
});
