import type { GetStaticPaths } from 'astro';
import { site, sites } from '../../site.config.ts';
import { absoluteUrl } from '../lib/url.ts';

// 爬虫只读域名根目录的 robots.txt，所以放在子路径下的那种语言不出这个文件
export const getStaticPaths = (() => (site.base === '/' ? [{ params: { robots: 'robots' } }] : [])) satisfies GetStaticPaths;

// 不写 Disallow：不收录的页面靠 noindex，爬虫要能打开页面才看得到。
// 网站地图只列同一个域名下已经放开收录的
const maps = Object.values(sites).filter((item) => item.origin === site.origin && !item.preview);

export function GET() {
  return new Response(`User-agent: *\nAllow: /\n${maps.map((item) => `\nSitemap: ${absoluteUrl('/sitemap-index.xml', item)}\n`).join('')}`);
}
