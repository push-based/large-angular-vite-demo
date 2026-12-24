import {
  ApplicationRef,
  DOCUMENT,
  EnvironmentInjector,
  Injector,
  Service,
  createComponent,
  inject,
  outputBinding,
} from '@angular/core';
import { ActionHandler } from '@marketplace/core/actions/util';
import {
  CHAT_TO_OPEN,
  ChatDrawer,
  ChatToOpen,
} from './chat-drawer/chat-drawer';

/** Answers `message.start`: a conversation about `listingId`, over the page. Says `text` right away, if there is some. */
export const messageStart: ActionHandler = ({ text, ...subject }) =>
  inject(ChatOpener).open({ subject, text });

/** Answers `message.open`: goes on with `conversationId`. */
export const messageOpen: ActionHandler = (subject) =>
  inject(ChatOpener).open({ subject });

/** One conversation at a time: the next one takes its place. */
@Service()
class ChatOpener {
  private readonly app = inject(ApplicationRef);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(EnvironmentInjector);
  private closeOpenOne: (() => void) | undefined;

  open(chat: ChatToOpen): void {
    this.closeOpenOne?.();
    const drawer = createComponent(ChatDrawer, {
      environmentInjector: this.injector,
      // Not as inputs: it already loads while it is made.
      elementInjector: Injector.create({
        providers: [{ provide: CHAT_TO_OPEN, useValue: chat }],
      }),
      bindings: [outputBinding('closed', () => close())],
    });
    const close = () => {
      if (this.closeOpenOne === close) this.closeOpenOne = undefined;
      drawer.destroy();
    };
    this.closeOpenOne = close;
    this.document.body.append(drawer.location.nativeElement);
    this.app.attachView(drawer.hostView);
  }
}
