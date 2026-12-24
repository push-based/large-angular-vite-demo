import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { screen } from '@testing-library/dom';
import {
  MessagesSeed,
  provideMessagesFakes,
} from '@marketplace/communication/messages/testing';
import { PlacedWidget, provideWidget } from '@marketplace/core/widgets/util';
import {
  RealtimeFake,
  provideRealtimeFake,
} from '@marketplace/core/realtime/testing';
import { Conversation } from '@marketplace/entities/conversation/model';
import {
  ConversationRepositoryFake,
  conversationMother,
} from '@marketplace/entities/conversation/testing';
import { UnreadMessagesWidget } from '../unread-messages-widget/unread-messages-widget';

describe(UnreadMessagesWidget, () => {
  it('counts what there is', async () => {
    mountUnreadMessages();
    const first = await screen.findByRole('link', { name: /Messages/ });

    await expect.poll(() => first.textContent).toContain('2');
    await expect
      .poll(() => first.getAttribute('href'))
      .toBe('/wheels/communication/messages');
  });

  it('says how many wait to who can’t see the dot', async () => {
    mountUnreadMessages();

    expect(
      await screen.findByRole('link', { name: /2 waiting/ }),
    ).toBeInstanceOf(HTMLElement);
  });

  it('leaves out what somebody wrote themselves', async () => {
    const [first, second] = waiting(2);
    const own = [{ ...first.messages[0], authorId: 'demo:1' }];
    mountUnreadMessages({
      seed: { conversations: [first, { ...second, messages: own }] },
    });

    expect(
      await screen.findByRole('link', { name: /1 waiting/ }),
    ).toBeInstanceOf(HTMLElement);
  });

  it('counts again when somebody writes', async () => {
    mountUnreadMessages({ seed: { conversations: waiting(1) } });
    await screen.findByRole('link', { name: /1 waiting/ });

    TestBed.inject(ConversationRepositoryFake).setConversations(waiting(3));
    TestBed.inject(RealtimeFake).emit('changed', {
      kind: 'conversation',
      id: 'demo:3',
    });

    expect(
      await screen.findByRole('link', { name: /3 waiting/ }),
    ).toBeInstanceOf(HTMLElement);
  });

  /** For Ada, with one message in each that she hasn't seen. */
  function waiting(count: number): readonly Conversation[] {
    return conversationMother.list(count).map((one) => ({
      ...one,
      startedById: 'demo:1',
      withId: 'demo:2',
      unread: 1,
      messages: [{ ...one.messages[0], authorId: 'demo:2' }],
    }));
  }

  function mountUnreadMessages({
    seed = { conversations: waiting(2) },
    ...placed
  }: Partial<PlacedWidget> & { readonly seed?: MessagesSeed } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideWidget(placed),
        provideMessagesFakes(seed),
        provideRealtimeFake(),
        provideRouter([{ path: '**', children: [] }]),
      ],
    });
    TestBed.createComponent(UnreadMessagesWidget);
  }
});
