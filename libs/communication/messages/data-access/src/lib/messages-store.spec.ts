import { TestBed } from '@angular/core/testing';
import { provideMarket } from '@marketplace/core/configuration/testing';
import {
  ConversationRepositoryFake,
  conversationMother,
  provideConversationRepositoryFake,
} from '@marketplace/entities/conversation/testing';
import { provideListingRepositoryFake } from '@marketplace/entities/listing/testing';
import { provideSellerRepositoryFake } from '@marketplace/entities/seller/testing';
import { MessagesStore } from './messages-store';

describe(MessagesStore, () => {
  it('lists again after something was removed', async () => {
    const { store, conversationFake } = createStore();
    conversationFake.setConversations(conversationMother.list(3));
    const page = TestBed.runInInjectionContext(() => store.list());
    await expect.poll(() => page.value()?.total).toBe(3);

    await store.remove(['demo:1', 'demo:3']);

    await expect
      .poll(() => page.value()?.items.map(({ id }) => id))
      .toEqual(['demo:2']);
  });

  it('offers only the steps that make sense now', () => {
    const { store } = createStore();

    expect(
      store.steps(conversationMother.build({ status: 'open' })),
    ).toContainEqual({ value: 'archived', label: 'Archive' });
  });

  it('takes a step', async () => {
    const { store, conversationFake } = createStore();
    const conversation = conversationMother.build({ status: 'open' });
    conversationFake.setConversations([conversation]);

    await expect(store.move(conversation, 'archived')).resolves.toMatchObject({
      status: 'archived',
    });

    expect(conversationFake.getConversations()).toMatchObject([
      { status: 'archived' },
    ]);
  });

  function createStore() {
    TestBed.configureTestingModule({
      providers: [
        provideMarket({ market: 'wheels' }),
        provideConversationRepositoryFake(),
        provideListingRepositoryFake(),
        provideSellerRepositoryFake(),
      ],
    });
    return {
      store: TestBed.inject(MessagesStore),
      conversationFake: TestBed.inject(ConversationRepositoryFake),
    };
  }
});
