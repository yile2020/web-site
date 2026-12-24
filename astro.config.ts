import { readdirSync, readFileSync } from 'node:fs';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { site } from './site.config.ts';
import { hook } from './src/lib/hook.ts';
import { absoluteUrl, href } from './src/lib/url.ts';

/** 从内容文件的 updated 字段取真实更新日期，写进 sitemap */
function contentDates(): Map<string, string> {
  const dates = new Map<string, string>();
  const parents: Record<string, string> = { pages: '', cases: '/projects' };
  for (const dir of ['services', 'scenarios', 'projects', 'cases', 'guides', 'labs', 'pages']) {
    for (const file of readdirSync(`src/content/${dir}`)) {
      const updated = readFileSync(`src/content/${dir}/${file}`, 'utf8').match(/^updated: (\S+)/m)?.[1];
      const slug = file.replace(/\.\w+$/, '');
      if (updated) dates.set(absoluteUrl(`${parents[dir] ?? `/${dir}`}/${slug}/`), updated);
    }
  }
  return dates;
}

const dates = contentDates();

export default defineConfig({
  site: site.origin,
  base: site.base,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      serialize: (item) => ({ ...item, lastmod: dates.get(item.url) }),
    }),
  ],
  // 打包后保留第三方代码里的版权注释（GSAP 的许可要求）
  vite: { build: { rolldownOptions: { output: { comments: { legal: true } } } } },
  markdown: {
    processor: satteri({
      mdastPlugins: [
        {
          // Markdown 里的站内链接写 /contact/ 这种形式，构建时补上子路径
          // {{email}} 换成 site.config.ts 里的邮箱
          // 隐私政策里以 {{直接提交}}、{{飞书表单}} 开头的条目，按联系表单现在的走法留一种
          name: 'site-base',
          listItem(node, ctx) {
            if (ctx.textContent(node).startsWith(hook ? '{{飞书表单}}' : '{{直接提交}}')) ctx.removeNode(node);
          },
          text(node, ctx) {
            const value = node.value.replaceAll('{{email}}', site.contact.email ?? '待补充').replace(/^\{\{(直接提交|飞书表单)\}\}/, '');
            if (value !== node.value) ctx.setField(node, 'value', value);
          },
          link(node, ctx) {
            if (node.url.startsWith('/')) ctx.setField(node, 'url', href(node.url));
            if (node.url === 'mailto:site') ctx.setField(node, 'url', site.contact.email ? `mailto:${site.contact.email}` : href('/contact/'));
          },
        },
      ],
    }),
  },
});
