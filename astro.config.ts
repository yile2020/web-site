import { readdirSync, readFileSync } from 'node:fs';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { lang, site } from './site.config.ts';
import { isDraft } from './src/lib/draft.ts';
import { hook } from './src/lib/hook.ts';
import { absoluteUrl, href } from './src/lib/url.ts';

/** 从内容文件的 updated 字段取真实更新日期，写进 sitemap */
function contentDates(): Map<string, string> {
  const dates = new Map<string, string>();
  const parents: Record<string, string> = { pages: '', cases: '/projects' };
  for (const dir of ['services', 'scenarios', 'projects', 'cases', 'guides', 'labs', 'pages']) {
    for (const file of readdirSync(`${site.content}/${dir}`)) {
      const updated = readFileSync(`${site.content}/${dir}/${file}`, 'utf8').match(/^updated: (\S+)/m)?.[1];
      const slug = file.replace(/\.\w+$/, '');
      if (updated) dates.set(absoluteUrl(`${parents[dir] ?? `/${dir}`}/${slug}/`), updated);
    }
  }
  return dates;
}

const dates = contentDates();
/** 隐私政策里要去掉的条目：配置了机器人时去掉 direct，没配置时去掉 other */
const unused = lang === 'zh' ? { direct: '飞书表单', other: '直接提交' } : { direct: 'by email', other: 'direct' };

export default defineConfig({
  site: site.origin,
  base: site.base,
  outDir: site.outDir,
  // 两种语言各用各的缓存，内容不会串
  cacheDir: `node_modules/.astro/${lang}`,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (url) => !isDraft(url.slice(absoluteUrl('/').length)),
      serialize: (item) => ({ ...item, lastmod: dates.get(item.url) }),
    }),
  ],
  // 打包后保留第三方代码里的版权注释（GSAP 的许可要求）
  vite: {
    build: { rolldownOptions: { output: { comments: { legal: true } } } },
    // 组件里写 #data/… 和 #lang.css，按语言取文字和字体样式。类型以中文的为准，见 package.json 的 imports
    resolve: {
      alias: [
        { find: /^#data\/(.*)$/, replacement: `${import.meta.dirname}/src/${lang === 'zh' ? 'data' : `data-${lang}`}/$1.ts` },
        // 「业务本体」的旗舰页和首页那一块先只有中文；英文做好后删掉这一行和 flagship-en/
        { find: /^#flagship\/(.*)$/, replacement: `${import.meta.dirname}/src/components/${lang === 'zh' ? 'flagship' : 'flagship-en'}/$1` },
        { find: '#lang.css', replacement: `${import.meta.dirname}/src/styles/${lang}.css` },
      ],
    },
  },
  markdown: {
    processor: satteri({
      mdastPlugins: [
        {
          // Markdown 里的站内链接写 /contact/ 这种形式，构建时补上子路径
          // {{email}} 换成 site.config.ts 里的邮箱
          // 隐私政策里以 {{直接提交}}、{{飞书表单}} 开头的条目，按联系表单现在的走法留一种；英文站是 {{direct}}、{{by email}}
          name: 'site-base',
          listItem(node, ctx) {
            if (/^\{\{(.+?)\}\}/.exec(ctx.textContent(node))?.[1] === (hook ? unused.direct : unused.other)) ctx.removeNode(node);
          },
          text(node, ctx) {
            const value = node.value.replaceAll('{{email}}', site.contact.email ?? '待补充').replace(/^\{\{(直接提交|飞书表单|direct|by email)\}\}\s*/, '');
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
