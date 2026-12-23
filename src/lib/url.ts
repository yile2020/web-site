import { site } from '../../site.config.ts';

/** 站内路径（以 / 开头）加上子路径 */
export function href(path: string): string {
  return site.base + path.replace(/^\//, '');
}

/** 站内路径转成带域名的绝对地址 */
export function absoluteUrl(path: string): string {
  return site.origin + href(path);
}
