import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import { QuickRepliesWidget } from '../quick-replies-widget/quick-replies-widget';

describe(QuickRepliesWidget, () => {
  it('names them all', async () => {
    mountQuickReplies();

    const all = await screen.findByRole('group', { name: 'Quick replies' });
    expect(all.querySelectorAll('ds-chip')).toHaveLength(4);
  });

  it('says what matters', async () => {
    mountQuickReplies();

    expect(
      (await screen.findAllByText('Yes, it is still there')).length,
    ).toBeGreaterThan(0);
  });

  function mountQuickReplies(placed: Partial<PlacedWidget> = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget(placed),
        provideRouter([{ path: '**', children: [] }]),
      ],
    });
    TestBed.createComponent(QuickRepliesWidget);
  }
});
