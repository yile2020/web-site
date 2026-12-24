import type * as zh from '../data/footer';

export const footer: typeof zh.footer = [
  {
    title: 'Services',
    path: '/services/',
    links: [
      { name: 'AI apps and agents', path: '/services/ai/' },
      { name: 'Business software', path: '/services/software/' },
      { name: 'Mobile and desktop apps', path: '/services/app/' },
      { name: 'System integration', path: '/services/integration/' },
      { name: 'Data and reporting', path: '/services/data/' },
      { name: 'Legacy systems', path: '/services/legacy/' },
    ],
  },
  {
    title: 'Use cases',
    path: '/scenarios/',
    links: [
      { name: 'Repeat support questions', path: '/scenarios/customer-service/' },
      { name: 'Paperwork entry', path: '/scenarios/document-entry/' },
      { name: 'Contract review', path: '/scenarios/contract-review/' },
      { name: 'Approvals', path: '/scenarios/approval-flow/' },
      { name: 'Stock that never matches', path: '/scenarios/inventory/' },
      { name: 'Reconciling systems', path: '/scenarios/multi-system/' },
    ],
  },
  {
    title: 'Guides',
    path: '/guides/',
    links: [
      { name: 'Running an AI pilot', path: '/guides/ai-pilot/' },
      { name: 'Writing requirements', path: '/guides/requirements-checklist/' },
      { name: 'Estimating a budget', path: '/guides/budget-estimate/' },
      { name: 'Testing before sign-off', path: '/guides/acceptance-checklist/' },
      { name: 'Choosing a developer', path: '/guides/choose-vendor/' },
    ],
  },
  {
    title: 'Company',
    links: [
      { name: 'Projects', path: '/projects/' },
      { name: 'How we work', path: '/cooperation/' },
      { name: 'Experiments', path: '/labs/' },
      { name: 'FAQ', path: '/faq/' },
      { name: 'About', path: '/about/' },
      { name: 'Contact', path: '/contact/' },
    ],
  },
];
