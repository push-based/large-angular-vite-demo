import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import { MediaTurntable } from './media-turntable';

describe(MediaTurntable, () => {
  it('turns with the arrow keys, and all the way around', async () => {
    mountTurntable();
    const slider = screen.getByRole('slider', { name: 'Turn it around' });

    slider.focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(slider.getAttribute('aria-valuenow')).toBe('30');

    await userEvent.keyboard('{Home}{ArrowLeft}');
    expect(slider.getAttribute('aria-valuenow')).toBe('345');
  });

  it('shows the side the page asks for', async () => {
    const page = mountTurntable({ fixed: true });
    const sheet = () => document.querySelector('img')?.style.translate;
    expect(sheet()).toBe('0% 0%');

    // A quarter of 24 sides is the first one in the second row.
    page.degrees.set(90);

    await expect.poll(sheet).toBe('0% -25%');
  });

  it('is only a picture where the page turns it', () => {
    mountTurntable({ fixed: true });

    expect(screen.queryByRole('slider')).toBeNull();
    expect(screen.getByRole('img', { name: 'Turn it around' })).toBeInstanceOf(
      HTMLElement,
    );
  });

  function mountTurntable({ fixed = false } = {}) {
    @Component({
      imports: [MediaTurntable],
      template: `<core-media-turntable
        label="Turn it around"
        [picture]="shoe"
        [fixed]="fixed"
        [(degrees)]="degrees"
      />`,
    })
    class Page {
      readonly fixed = fixed;
      readonly degrees = signal(0);
      readonly shoe = {
        src: '/shoe.avif',
        alt: 'A shoe',
        width: 1200,
        height: 960,
        turntable: { src: '/shoe-turn.avif', columns: 6, rows: 4 },
      };
    }
    const page = TestBed.createComponent(Page);
    TestBed.tick();
    return page.componentInstance;
  }
});
