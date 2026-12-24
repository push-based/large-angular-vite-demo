// Written by `npm run libraries` from the plan. Changes are overwritten.
import { AreaRegistration, widgetsOf } from '@marketplace/core/areas/util';

export const communicationArea: AreaRegistration = {
  path: 'communication',
  isForStaff: false,
  domains: [
    'messages',
    'inbox',
    'announcements',
    'help',
    'cases',
    'assistant',
    'abuse-reports',
    'feedback',
  ],
  load: () => import('./routes').then((m) => m.domains),
  widgets: widgetsOf(
    'communication',
    {
      messages: ['contact-seller', 'unread-messages', 'quick-replies'],
      inbox: ['notification-bell', 'latest-notifications'],
      announcements: ['announcement-bar'],
      help: ['help-search', 'suggested-articles'],
      cases: ['case-status'],
      assistant: ['chat-button'],
      'abuse-reports': ['report-button'],
      feedback: ['feedback-prompt'],
    },
    () => import('./widgets').then((m) => m.loads),
  ),
  actions: [
    {
      name: 'message.open',
      module: 'communication/messages',
      signedIn: true,
      load: () =>
        import(
          '@marketplace/communication/messages/widget-contact-seller'
        ).then((m) => m.messageOpen),
    },
    {
      name: 'message.start',
      module: 'communication/messages',
      signedIn: true,
      load: () =>
        import(
          '@marketplace/communication/messages/widget-contact-seller'
        ).then((m) => m.messageStart),
    },
    {
      name: 'report.start',
      module: 'communication/abuse-reports',
      load: () =>
        import('@marketplace/communication/abuse-reports/data-access').then(
          (m) => m.reportStart,
        ),
    },
  ],
  loadBlocks: () => import('./blocks').then((m) => m.blocks),
};
