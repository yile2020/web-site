import type { NavItem } from '../data/nav';

export const columns: NavItem[] = [
  { name: 'Services', path: '/services/' },
  { name: 'Use cases', path: '/scenarios/' },
  { name: 'Projects', path: '/projects/' },
  { name: 'Labs', path: '/labs/' },
  { name: 'How we work', path: '/cooperation/' },
  { name: 'About', path: '/about/' },
];

const guides: NavItem = { name: 'Guides', path: '/guides/' };
const contact: NavItem = { name: 'Contact', path: '/contact/' };

export const more: NavItem[] = [guides, { name: 'FAQ', path: '/faq/' }, contact];
export const nav: NavItem[] = [
  { name: 'Services', path: '/services/' },
  { name: 'Use cases', path: '/scenarios/' },
  { name: 'Projects', path: '/projects/' },
  { name: 'How we work', path: '/cooperation/' },
  guides,
  { name: 'About', path: '/about/' },
  contact,
];
