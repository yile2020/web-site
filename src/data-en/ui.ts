import type * as zh from '../data/ui';

export const common: typeof zh.common = {
  skip: 'Skip to content',
  home: 'Home',
  crumbs: 'Breadcrumb',
  pending: 'To be agreed',
  updated: 'Updated',
  tell: 'Tell us about your project',
};

export const header: typeof zh.header = {
  logoAlt: 'Qihang Labs home',
  nav: 'Main',
  more: 'More',
  switchTo: 'Switch to Chinese',
};
export const menu: typeof zh.menu = { open: 'Menu', close: 'Close' };

export const footerText: typeof zh.footerText = {
  logoAlt: 'Qihang Labs',
  about: 'AI applications, custom software, system integration and data work. Based in Shenzhen, China.',
  rights: 'All rights reserved',
  copyright: 'Copyright',
  privacy: 'Privacy',
};

export const dock: typeof zh.dock = {
  label: 'Quick contact',
  first: 'email',
  reach: 'Email',
  panel: 'Email us',
  ask: 'Message',
  askHint: 'Write to us',
};

export const reachNames: typeof zh.reachNames = { phone: 'Phone', email: 'Email', wecom: 'WeCom', address: 'Office' };
export const reachOrder: typeof zh.reachOrder = ['email', 'phone'];
export const copyText: typeof zh.copyText = {
  label: (name) => `Copy ${name.toLowerCase()}`,
  tip: 'Copy',
  ok: 'Copied',
  failed: 'Copy it by hand',
};
export const copyStatus: typeof zh.copyStatus = { ok: 'Copied', failed: 'Your browser blocked copying. The text is selected, so you can copy it yourself.' };

export const band: typeof zh.band = {
  title: 'Tell us about your project',
  text: 'How do you do it today, and where does the time go? That is enough to start.',
  button: 'Get in touch',
  company: 'Company',
};

export const player: typeof zh.player = {
  heading: 'See it in 30 seconds',
  note: 'Client systems are confidential, so the screens here are demonstrations.',
  hint: { title: 'No sound, about 30 seconds', text: 'Tap any line below to jump to that part.' },
  label: (picture) => `Animation: ${picture}`,
};
export const playerButton: typeof zh.playerButton = { play: 'Play', pause: 'Pause', again: 'Watch again' };
