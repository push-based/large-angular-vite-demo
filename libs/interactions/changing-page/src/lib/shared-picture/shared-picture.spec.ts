import { Component, input, inputBinding, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  MarketStore,
  mergeConfiguration,
} from '@marketplace/core/configuration/util';
import { screen } from '@testing-library/dom';
import { ChangingPageChoice } from '../changing-page';
import { SharedPicture, SharedPictures } from './shared-picture';

describe(SharedPicture, () => {
  it('names the one people open, once, however often it is on the page', async () => {
    const { ids } = mountPictures('picture-grows-into-the-next-page');
    await expect.poll(readNames).toEqual(['', '', '']);

    await TestBed.inject(Router).navigateByUrl('/shoes/details/shop:1?size=41');
    await expect.poll(readNames).toEqual(['picture-shop_3a_1', '', '']);

    ids.set(['shop:2', 'shop:1']);
    await expect.poll(readNames).toEqual(['', 'picture-shop_3a_1']);
  });

  it('names the one people come back from', async () => {
    mountPictures('picture-grows-into-the-next-page');
    await expect.poll(readNames).toEqual(['', '', '']);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/shoes/details/shop:2');
    await router.navigateByUrl('/shoes');

    await expect.poll(readNames).toEqual(['', '', 'picture-shop_3a_2']);
  });

  it('names nothing when the market wants something else', async () => {
    mountPictures('fade');
    await TestBed.inject(Router).navigateByUrl('/shoes/details/shop:1');

    await expect.poll(readNames).toEqual(['', '', '']);
  });

  it('finds the picture of a listing', async () => {
    mountPictures('fade');
    await expect.poll(readNames).toEqual(['', '', '']);
    const pictures = TestBed.inject(SharedPictures);

    expect(pictures.find('shop:2')).toBe(screen.getByAltText('shop:2'));
    expect(pictures.find('shop:9')).toBeUndefined();
  });

  const readNames = () =>
    screen
      .queryAllByRole('img')
      .map((picture) => picture.style.getPropertyValue('view-transition-name'));

  function mountPictures(choice: ChangingPageChoice) {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }])],
    });
    TestBed.inject(MarketStore).use(
      mergeConfiguration({ interactions: { 'changing-page': choice } }),
    );
    const ids = signal(['shop:1', 'shop:1', 'shop:2']);
    TestBed.createComponent(Pictures, { bindings: [inputBinding('ids', ids)] });
    return { ids };
  }
});

@Component({
  selector: 'interaction-pictures',
  imports: [SharedPicture],
  template: `@for (id of ids(); track $index) {
    <img [interactionSharedPicture]="id" [alt]="id" />
  }`,
})
class Pictures {
  readonly ids = input.required<string[]>();
}
