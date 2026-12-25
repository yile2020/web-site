export type NavItem = { name: string; path: string };

/** 页头直接摆出来的栏目 */
export const columns: NavItem[] = [
  { name: '服务', path: '/services/' },
  { name: '场景方案', path: '/scenarios/' },
  { name: '项目', path: '/projects/' },
  { name: '实验室', path: '/labs/' },
  { name: '合作方式', path: '/cooperation/' },
  { name: '关于', path: '/about/' },
];

const guides: NavItem = { name: '指南', path: '/guides/' };
const contact: NavItem = { name: '联系我们', path: '/contact/' };

/** 页头「更多」里的 */
export const more: NavItem[] = [guides, { name: '常见问答', path: '/faq/' }, contact];

/** 404 页平铺的栏目 */
export const nav: NavItem[] = [
  { name: '服务', path: '/services/' },
  { name: '场景方案', path: '/scenarios/' },
  { name: '项目', path: '/projects/' },
  { name: '合作方式', path: '/cooperation/' },
  guides,
  { name: '关于', path: '/about/' },
  contact,
];
