import { other } from '../../site.config.ts';
import { absoluteUrl, holdsOther } from '../lib/url.ts';

// 预览期也不写 Disallow：爬虫要能打开页面，才看得到 noindex。
// 爬虫只读域名根目录的 robots.txt，放在子路径下的另一种语言，网站地图也写在这里
const maps = [absoluteUrl('/sitemap-index.xml'), ...(holdsOther ? [absoluteUrl('/sitemap-index.xml', other)] : [])];

export function GET() {
  return new Response(`User-agent: *\nAllow: /\n\n${maps.map((map) => `Sitemap: ${map}\n`).join('')}`);
}
