import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import {
  MessagesSeed,
  provideMessagesFakes,
} from '@marketplace/communication/messages/testing';
import {
  ActionsFake,
  provideActionsFake,
} from '@marketplace/core/actions/testing';
import { fillInForm } from '@marketplace/core/forms/testing';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import { ContactSellerWidget } from '../contact-seller-widget/contact-seller-widget';

describe(ContactSellerWidget, () => {
  it('sends the answers, and thanks for them', async () => {
    mountContactSeller();
    await screen.findByLabelText(/^Your message/);

    await fillInForm({ 'Your message': 'Is it still for sale?' });
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(
      await screen.findByText('Your message is on its way'),
    ).toBeInstanceOf(HTMLElement);
  });

  it('sends nothing before it has what it needs', async () => {
    mountContactSeller();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Send message' }),
    );

    expect(
      await screen.findByLabelText(/^Your message/, {
        selector: '[aria-invalid="true"]',
      }),
    ).toBeInstanceOf(HTMLElement);
    expect(screen.queryByText('Your message is on its way')).toBeNull();
  });

  it('opens the conversation with what others often ask', async () => {
    mountContactSeller({ design: 'chat' });

    await userEvent.click(
      await screen.findByRole('button', {
        name: /How long does delivery take/,
      }),
    );

    expect(TestBed.inject(ActionsFake).ran()).toEqual([
      {
        name: 'message.start',
        params: { listingId: 'demo:1', text: 'How long does delivery take?' },
      },
    ]);
  });

  it('needs a page that is about one', async () => {
    mountContactSeller({ context: {} });

    expect(
      await screen.findByText('Open a listing to see this'),
    ).toBeInstanceOf(HTMLElement);
  });

  function mountContactSeller({
    seed = {},
    ...placed
  }: Partial<PlacedWidget> & { readonly seed?: MessagesSeed } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget({ context: { listingId: 'demo:1' }, ...placed }),
        provideMessagesFakes(seed),
        provideActionsFake(),
        provideRouter([{ path: '**', children: [] }]),
      ],
    });
    TestBed.createComponent(ContactSellerWidget);
  }
});
