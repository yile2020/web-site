import { absoluteUrl } from '../lib/url.ts';

// 预览期也不写 Disallow：爬虫要能打开页面，才看得到 noindex。
export function GET() {
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl('/sitemap-index.xml')}\n`);
}
