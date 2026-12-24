import { other, site } from '../../site.config.ts';

/** 站内路径（以 / 开头）加上子路径 */
export function href(path: string): string {
  return site.base + path.replace(/^\//, '');
}

/** 站内路径转成带域名的绝对地址。target 不写就是当前语言的站点 */
export function absoluteUrl(path: string, target: Pick<typeof site, 'origin' | 'base'> = site): string {
  return target.origin + target.base + path.replace(/^\//, '');
}

/** 另一种语言就放在这个站的子路径下（现在的 /en/）。两种语言各用各的域名后是 false */
export const holdsOther = other.origin === site.origin && other.base !== site.base && other.base.startsWith(site.base);
