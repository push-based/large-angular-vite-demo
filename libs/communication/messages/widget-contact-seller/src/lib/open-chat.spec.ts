import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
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
import { Notifications } from '@marketplace/core/notifications/util';
import {
  RealtimeFake,
  provideRealtimeFake,
} from '@marketplace/core/realtime/testing';
import { Conversation } from '@marketplace/entities/conversation/model';
import {
  ConversationRepositoryFake,
  conversationMother,
} from '@marketplace/entities/conversation/testing';
import { listingMother } from '@marketplace/entities/listing/testing';
import {
  OfferRepositoryFake,
  offerMother,
} from '@marketplace/entities/offer/testing';
import { sellerMother } from '@marketplace/entities/seller/testing';
import { messageOpen, messageStart } from './open-chat';

describe('a conversation over the page', () => {
  it('starts one about the listing', async () => {
    openPage({ conversations: [] });
    await start({ listingId: LISTING.id });

    await userEvent.type(await writing(), 'Is it blue?{Enter}');

    await expect
      .poll(() => conversations())
      .toMatchObject([
        {
          listingId: LISTING.id,
          startedById: ADA,
          messages: [{ text: 'Is it blue?' }],
        },
      ]);
    expect(await screen.findByText('Is it blue?')).toBeInstanceOf(HTMLElement);
  });

  it('says at once what was pressed', async () => {
    openPage({ conversations: [] });

    await start({ listingId: LISTING.id, text: 'Is it still available?' });

    await expect
      .poll(() => conversations())
      .toMatchObject([{ messages: [{ text: 'Is it still available?' }] }]);
  });

  it('goes on with the one there is', async () => {
    openPage();
    await start({ listingId: LISTING.id });
    await screen.findByText('Yes, it is.');

    await userEvent.type(await writing(), 'Great{Enter}');

    await expect
      .poll(() => conversations().map(({ messages }) => messages.length))
      .toEqual([2]);
  });

  it('shows what the other one writes, and that they do', async () => {
    openPage();
    await start({ listingId: LISTING.id });
    await screen.findByText('Yes, it is.');
    const realtime = TestBed.inject(RealtimeFake);

    realtime.emit('message.typing', { conversationId: TALK.id, name: 'Milo' });
    expect(await screen.findByText('Milo is typing')).toBeInstanceOf(
      HTMLElement,
    );

    TestBed.inject(ConversationRepositoryFake).setConversations([
      { ...TALK, messages: [...TALK.messages, say('2', 'And it works.')] },
    ]);
    realtime.emit('changed', { kind: 'conversation', id: TALK.id });

    expect(await screen.findByText('And it works.')).toBeInstanceOf(
      HTMLElement,
    );
    await expect.poll(() => screen.queryByText('Milo is typing')).toBeNull();
  });

  it('marks what was read', async () => {
    openPage({ conversations: [{ ...TALK, unread: 2 }] });
    await start({ listingId: LISTING.id });

    await expect.poll(() => conversations()).toMatchObject([{ unread: 0 }]);
  });

  it('keeps an open conversation out of the way of notifications', async () => {
    openPage();
    await open({ conversationId: TALK.id });
    await screen.findByText('Yes, it is.');
    const notifications = TestBed.inject(Notifications);

    notifications.push({
      topic: 'message.received',
      text: 'x',
      about: TALK.id,
    });
    notifications.push({
      topic: 'message.received',
      text: 'y',
      about: 'demo:99',
    });

    expect(notifications.open().map(({ show }) => show)).toEqual([
      'inbox',
      'toast',
    ]);
  });

  it('makes an offer right there', async () => {
    openPage();
    await start({ listingId: LISTING.id });

    await userEvent.click(
      await screen.findByRole('button', { name: 'Make an offer' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Send offer' }));

    const [offer] = await expectOffers();
    expect(offer).toMatchObject({ amount: { amount: 90 }, buyerId: ADA });
    await expect
      .poll(() => conversations()[0].messages.at(-1))
      .toMatchObject({ offerId: offer.id });
    expect(await screen.findByText('Waiting for an answer')).toBeInstanceOf(
      HTMLElement,
    );
    // One at a time.
    expect(screen.queryByRole('button', { name: 'Make an offer' })).toBeNull();
  });

  it('answers a counter-offer, and leads to paying', async () => {
    const offer = offerMother.build({
      id: 'demo:7',
      status: 'countered',
      buyerId: ADA,
      amount: { amount: 80, currency: 'EUR' },
      counterAmount: { amount: 92, currency: 'EUR' },
    });
    openPage({
      offers: [offer],
      conversations: [
        {
          ...TALK,
          messages: [
            { ...say('1', 'I can offer 80'), authorId: ADA, offerId: 'demo:7' },
          ],
        },
      ],
    });
    await start({ listingId: LISTING.id });

    await userEvent.click(
      await screen.findByRole('button', { name: 'Accept' }),
    );
    await userEvent.click(
      await screen.findByRole('button', { name: /Pay .*92/ }),
    );

    expect(TestBed.inject(ActionsFake).ran()).toMatchObject([
      { name: 'checkout.start', params: { offerId: 'demo:7' } },
    ]);
  });

  it('gives back what couldn’t be sent', async () => {
    openPage();
    await start({ listingId: LISTING.id });
    await screen.findByText('Yes, it is.');
    TestBed.inject(ConversationRepositoryFake).refuse(503);

    await userEvent.type(await writing(), 'Hello?{Enter}');

    expect(await screen.findByText(/That didn’t work/)).toBeInstanceOf(
      HTMLElement,
    );
    await expect
      .poll(async () => ((await writing()) as HTMLTextAreaElement).value)
      .toBe('Hello?');
  });

  it('closes when somebody goes to another page', async () => {
    openPage();
    await start({ listingId: LISTING.id });
    await screen.findByText('Yes, it is.');

    await TestBed.inject(Router).navigateByUrl('/elsewhere');

    await expect.poll(() => screen.queryByRole('dialog')).toBeNull();
  });

  const ADA = 'demo:1';
  const MILO = 'demo:2';
  const SELLER = sellerMother.build({ id: 'demo:3', userId: MILO });
  const LISTING = listingMother.build({
    id: 'demo:4',
    sellerId: SELLER.id,
    saleMode: 'offers',
    status: 'live',
    price: { amount: 100, currency: 'EUR' },
    quantity: 1,
  });
  const say = (id: string, text: string) => ({
    id,
    authorId: MILO,
    authorName: 'Milo',
    text,
    sentAt: '2026-03-09T10:00:00Z',
  });
  const TALK: Conversation = conversationMother.build({
    id: 'demo:20',
    kind: 'private',
    status: 'open',
    startedById: ADA,
    withId: MILO,
    withName: 'Milo',
    listingId: LISTING.id,
    messages: [say('1', 'Yes, it is.')],
    unread: 0,
  });

  const conversations = () =>
    TestBed.inject(ConversationRepositoryFake).getConversations();
  const writing = () => screen.findByRole('textbox', { name: 'Your message' });

  async function expectOffers() {
    const fake = TestBed.inject(OfferRepositoryFake);
    await expect.poll(() => fake.getOffers().length).toBe(1);
    return fake.getOffers();
  }

  function openPage(seed: MessagesSeed = {}): void {
    TestBed.configureTestingModule({
      providers: [
        provideMessagesFakes({
          conversations: [TALK],
          listings: [LISTING],
          sellers: [SELLER],
          ...seed,
        }),
        provideActionsFake(),
        provideRealtimeFake(),
        provideRouter([{ path: '**', children: [] }]),
      ],
    });
  }

  const run = (does: typeof messageStart, params: Record<string, string>) =>
    runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      does(params),
    );
  const start = (params: Record<string, string>) => run(messageStart, params);
  const open = (params: Record<string, string>) => run(messageOpen, params);
});
