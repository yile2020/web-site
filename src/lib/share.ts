import titles from '../../logo/social/pages/titles.json';
import { lang, site } from '../../site.config.ts';
import { absoluteUrl } from './url.ts';

/** 有专用分享图的页面：路径和图上的字。由 npm run share 生成，目前只有中文的案例和指南 */
const own: Record<string, string> = lang === 'zh' ? titles : {};
const name = (path: string) => path.split('/').filter(Boolean).join('-');

/** 专用图的文件，左边是网站上的名字，右边是 logo/ 里的位置 */
export const shareFiles = Object.fromEntries(Object.keys(own).map((path) => [`share-${name(path)}.png`, `social/pages/${name(path)}.png`]));

/** 这一页用哪张分享图。没有专用图的，用全站那张 */
export function shareImage(path?: string) {
  const text = path && own[path];
  return text
    ? { url: absoluteUrl(`/share-${name(path)}.png`), alt: `${text} - ${site.name}` }
    : { url: absoluteUrl('/share-1200x630.png'), alt: site.name };
}
