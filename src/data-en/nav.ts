import type { NavItem } from '../data/nav';

export const columns: NavItem[] = [
  { name: 'Services', path: '/services/' },
  { name: 'Use cases', path: '/scenarios/' },
  { name: 'Projects', path: '/projects/' },
  { name: 'How we work', path: '/cooperation/' },
  { name: 'Guides', path: '/guides/' },
  { name: 'About', path: '/about/' },
];

const contact: NavItem = { name: 'Contact', path: '/contact/' };

export const more: NavItem[] = [{ name: 'FAQ', path: '/faq/' }, { name: 'Experiments', path: '/labs/' }, contact];
export const nav: NavItem[] = [...columns, contact];
