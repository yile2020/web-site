// 搬家前发布过的地址，构建后各放一个跳转页。GitHub Pages 做不了 301。
// 这是历史记录：以后加的页面不用写进来；这里的新地址要是改了名，npm run check 会报错，把 to 改成新的。
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { sites } from '../site.config.ts';
import { absoluteUrl } from '../src/lib/url.ts';

/** 英文 2026-12-24 以前在 /en/ 下 */
const english = [
  '/', '/about/', '/contact/', '/cooperation/', '/copyright/', '/faq/', '/privacy/',
  '/guides/', ...['acceptance-checklist', 'ai-pilot', 'budget-estimate', 'choose-vendor', 'first-ai-project', 'requirements-checklist'].map((id) => `/guides/${id}/`),
  '/labs/', '/labs/ontology/',
  '/projects/', ...['ai-agent', 'essay', 'fastapi-react-admin', 'industry-platform', 'power-market', 'smart-community'].map((id) => `/projects/${id}/`),
  '/scenarios/', ...['approval-flow', 'contract-review', 'customer-service', 'device-data', 'document-entry', 'inventory', 'legacy-system', 'multi-system', 'report-automation'].map((id) => `/scenarios/${id}/`),
  '/services/', ...['ai', 'app', 'data', 'integration', 'legacy', 'software'].map((id) => `/services/${id}/`),
];
/** 只有中文才有的两篇，以前在根目录。其他旧中文地址现在是英文的同一页 */
const chinese = ['/guides/data-outsourcing/', '/guides/source-code-copyright/'];

/** from 是根目录那个站的站内路径，to 是新的完整地址 */
export const redirects = [
  ...english.map((path) => ({ from: `/en${path}`, to: absoluteUrl(path, sites.en), site: sites.en, text: 'This page has moved' })),
  ...chinese.map((path) => ({ from: path, to: absoluteUrl(path, sites.zh), site: sites.zh, text: '这一页搬到了新地址' })),
];

/** 同一个域名下跳转用相对域名的地址，本地打开构建结果时也能跳对 */
export const jump = (to: string) => (to.startsWith(`${sites.en.origin}/`) ? to.slice(sites.en.origin.length) : to);

// 地址里带 # 时由脚本带着它跳，并把后面的 meta 收进 template 里不让它生效，不然两个跳转会抢，# 可能丢掉
const page = ({ to, site, text }: (typeof redirects)[number]) => `<!doctype html>
<html lang="${site.tag}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${text} - ${site.name}</title>
    <link rel="canonical" href="${to}" />
    <script>if (location.hash) { document.write('<template>'); location.replace(${JSON.stringify(jump(to))} + location.hash); }</script>
    <meta http-equiv="refresh" content="0; url=${jump(to)}" />
    </template>
  </head>
  <body>
    <p>${text}${site === sites.zh ? '：' : ': '}<a href="${jump(to)}">${to}</a></p>
  </body>
</html>
`;

export function writeRedirects() {
  for (const item of redirects) {
    const file = join(sites.en.outDir, item.from, 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    // wx：这个地址上已经有真的页面时报错，不盖掉它
    writeFileSync(file, page(item), { flag: 'wx' });
  }
  console.log(`\n旧地址的跳转页：${redirects.length} 个`);
}
