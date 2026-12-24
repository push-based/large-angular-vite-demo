import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { screen } from '@testing-library/dom';
import { AgoPipe } from './ago-pipe';

describe(AgoPipe, () => {
  it('says how long ago something was', async () => {
    TestBed.createComponent(Bids);

    await expect
      .poll(() => screen.getByRole('article').textContent?.trim())
      .toBe('now|3 minutes ago|yesterday|');
  });

  @Component({
    imports: [AgoPipe],
    template: `<article>
      {{ before(5) | ago }}|{{ before(200) | ago }}|{{
        before(90_000) | ago
      }}|{{ undefined | ago }}
    </article>`,
    preserveWhitespaces: false,
  })
  class Bids {
    private readonly now = Date.now();
    protected before(seconds: number): string {
      return new Date(this.now - seconds * 1000).toISOString();
    }
  }
});
