// 检查站点：npm run check 检查构建结果；npm run check -- --live 用同样的规则检查线上地址。中英文各查一遍。
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sites, type Lang } from '../site.config.ts';
import { projectFeatures as projectFeaturesEn } from '../src/data-en/project-features.ts';
import { questions as questionsEn } from '../src/data-en/questions.ts';
import { projectFeatures } from '../src/data/project-features.ts';
import { questions } from '../src/data/questions.ts';
import { absoluteUrl } from '../src/lib/url.ts';

const live = process.argv.includes('--live');
const errors: string[] = [];
const cache = new Map<string, Promise<{ status: number; body: string }>>();
let pageCount = 0;

/** 每种语言不一样的规则 */
const rules: Record<Lang, { banned: RegExp; direct: string; names: string[]; planned: string; claim: RegExp; home: { questions: { answer: string }[]; features: { title: string; text: string; caption: string }[] } }> = {
  zh: {
    // 「最终决策权」是国家网信办文件里的原话；「请核对」是草稿标记，「正在整理」是旧说法
    // 场景页讲的是客户真会碰到的困境，不能说成示例
    banned: /最(?!终决策权)|请核对|方案示例|不是客户案例|举例说明|正在整理|第一|领先|国家级|多年经验|(?<!宇宙)启航科技/,
    direct: '发到我们的飞书群',
    names: [sites.zh.name, sites.zh.englishName],
    // 还在筹备的实验，不能写得像已经做完
    planned: '筹备中',
    claim: /已经?(?:做好|做完|上线|开源|完成|验证)|敬请期待|准确率|客户在用|提升了?\d|\d+%/,
    home: { questions, features: projectFeatures },
  },
  en: {
    // 空话、没定的承诺，和不能说的合规声明。文件名里的 best 是一个开源项目的名字
    banned: /\bbest\b(?!-)|world-class|cutting-edge|state-of-the-art|seamless|empower|\bleverag|streamlin|\brobust\b|revolutioni|end-to-end|holistic|years of experience|GDPR[- ]complian|native (?:English )?speakers?|free of charge|[¥￥]|\bRMB\b|\bCNY\b/i,
    direct: 'straight to Feishu',
    names: [sites.en.name],
    planned: 'Planned',
    claim: /we have (?:built|finished|launched|proved)|coming soon|accuracy|customers use|\d+%/i,
    home: { questions: questionsEn, features: projectFeaturesEn },
  },
};
/** 英文站里可以出现的中文：语言切换、公司法定全称、发到自己群里的消息标题 */
const chinese = [sites.zh.label, sites.zh.legalName, '官网需求（英文站）'];

/** 地址属于哪个站。英文可能在中文的子路径下，所以先比长的 */
const roots = Object.values(sites).map((site) => ({ site, root: absoluteUrl('/', site) })).sort((a, b) => b.root.length - a.root.length);
const owner = (url: string) => roots.find(({ root }) => url.startsWith(root));

/** 取一个站内绝对地址：线上模式发请求，本地模式读构建结果 */
function load(url: string) {
  let result = cache.get(url);
  if (!result) cache.set(url, (result = live ? fetchLive(url) : Promise.resolve(readDist(url))));
  return result;
}

async function fetchLive(url: string) {
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20_000) });
  return { status: response.status, body: await response.text() };
}

function readDist(url: string) {
  const { site, root } = owner(url)!;
  const path = decodeURIComponent(url.slice(root.length));
  const file = join(site.outDir, path === '' || path.endsWith('/') ? `${path}index.html` : path);
  return existsSync(file) ? { status: 200, body: readFileSync(file, 'utf8') } : { status: 404, body: '' };
}

const all = (html: string, pattern: RegExp) => [...html.matchAll(pattern)].map((match) => match[1]!);
const words = (html: string) => html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
const text = (html: string) => html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, '');
const unescape = (html: string) => html.replaceAll('&#39;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&');
const mainText = (html: string) => text(all(html, /<main[^>]*>([\s\S]*?)<\/main>/g).join(''));

async function checkSite(lang: Lang) {
  const site = sites[lang];
  const other = sites[lang === 'zh' ? 'en' : 'zh'];
  const rule = rules[lang];
  const at = (path: string) => absoluteUrl(path, site);
  const root = at('/');

  // 页面清单以 sitemap 为准；本地再核对构建结果里没有漏掉的页面
  const index = await load(at('/sitemap-index.xml'));
  const maps = await Promise.all(all(index.body, /<loc>(.*?)<\/loc>/g).map(load));
  const pages = maps.flatMap((map) => all(map.body, /<loc>(.*?)<\/loc>/g));
  if (pages.length === 0) errors.push(`${root} 的 sitemap 里没有页面`);
  pageCount += pages.length;
  if (!live) {
    for (const file of globSync(`${site.outDir}/**/*.html`)) {
      const url = root + file.replaceAll('\\', '/').slice(site.outDir.length + 1).replace(/index\.html$/, '');
      // 另一种语言的页面由那一边查；Google 站长后台的所有权验证文件不是页面，删掉会失去验证
      if (owner(url)!.site !== site || url.endsWith('/google354ce5fed9937af4.html')) continue;
      if (!url.endsWith('/404.html') && !pages.includes(url)) errors.push(`sitemap 缺少 ${url}`);
    }
  }

  // 爬虫只读域名根目录的 robots.txt。英文在中文的子路径下时，由中文那份一起列出来
  const holder = roots.find(({ site: item }) => item.origin === site.origin && site.base.startsWith(item.base) && item !== site)?.site ?? site;
  if (!(await load(absoluteUrl('/robots.txt', holder))).body.includes(`Sitemap: ${at('/sitemap-index.xml')}`)) errors.push(`robots.txt 里缺少 ${at('/sitemap-index.xml')}`);

  const seen = { title: new Map<string, string>(), description: new Map<string, string>() };

  async function checkPage(url: string, isNotFound = false) {
    const fail = (message: string) => errors.push(`${url} ${message}`);
    const { status, body } = await load(url);
    if (!isNotFound && status !== 200) return fail(`返回 ${status}`);

    if (all(body, /<html[^>]*\slang="(.*?)"/g)[0] !== site.tag) fail(`html 的 lang 不是 ${site.tag}`);
    if (all(body, /<h1[^>]*>([\s\S]*?)<\/h1>/g).filter((h1) => text(h1)).length !== 1) fail('h1 不是恰好一个');
    for (const [name, pattern] of [
      ['title', /<title>(.*?)<\/title>/g],
      ['description', /<meta name="description" content="(.*?)"/g],
    ] as const) {
      const values = all(body, pattern);
      if (values.length !== 1 || !values[0]) fail(`${name} 不是恰好一个`);
      else if (seen[name].has(values[0])) fail(`${name} 和 ${seen[name].get(values[0])} 重复`);
      else seen[name].set(values[0], url);
    }

    const canonical = all(body, /<link rel="canonical" href="(.*?)"/g);
    if (isNotFound ? canonical.length !== 0 : canonical.length !== 1 || canonical[0] !== url) fail(`canonical 不对：${canonical}`);
    const noindex = /<meta name="robots" content="noindex"/.test(body);
    if (noindex !== (site.preview || isNotFound)) fail(`noindex 和预览开关不一致：${noindex}`);

    // 两种语言互相指：有对应页的，两边的 hreflang 要对得上，语言切换也去那一页；没有的去那边首页
    const alternates = new Map([...body.matchAll(/<link rel="alternate" hreflang="(.*?)" href="(.*?)"/g)].map(([, tag, href]) => [tag!, href!]));
    const translated = alternates.get(other.tag);
    const switched = all(body, /<a class="language" href="(.*?)"/g);
    if (switched.length !== 1 || switched[0] !== (translated ?? absoluteUrl('/', other))) fail(`语言切换去了 ${switched}`);
    if (translated) {
      if (alternates.get(site.tag) !== url) fail(`hreflang 里自己的地址不对：${alternates.get(site.tag)}`);
      const back = await load(translated);
      if (back.status !== 200 || !back.body.includes(`<link rel="alternate" hreflang="${site.tag}" href="${url}"`)) fail(`hreflang 指过去的页面没有指回来：${translated}`);
    } else if (alternates.size > 0) fail('没有对应页，却写了 hreflang');
    else if (!isNotFound && (await load(absoluteUrl(url.slice(root.length), other))).status === 200) fail('那边有同一页，却没有写 hreflang');

    const main = mainText(body);
    if (main.length < (isNotFound ? 20 : 150)) fail(`原始 HTML 正文过短：${main.length} 字`);
    const banned = (lang === 'zh' ? text(body) : words(body)).match(rule.banned);
    if (banned) fail(`出现禁用词「${banned[0]}」`);

    for (const json of all(body, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try {
        JSON.parse(json);
      } catch {
        fail('JSON-LD 不是合法 JSON');
      }
    }

    // 站内链接、图片、脚本、锚点，以及分享图
    const targets = [
      ...all(body, /\s(?:href|src)="(.*?)"/g),
      ...all(body, /<meta property="og:image" content="(.*?)"/g),
    ];
    for (const target of new Set(targets)) {
      // 不在两个站地址下的完整网址，算站外链接
      if (/^https?:/.test(target) && !owner(target)) continue;
      const link = new URL(target.replaceAll('&amp;', '&'), url);
      if (link.origin !== new URL(root).origin && !owner(link.href)) continue;
      const { hash } = link;
      link.hash = '';
      if (!owner(link.href)) {
        fail(`链接没有带子路径：${target}`);
        continue;
      }
      // 去另一种语言的，只能是语言切换和 hreflang；别的说明忘了带自己的子路径
      if (owner(link.href)!.site !== site && target !== switched[0] && target !== translated) fail(`链接去了另一种语言：${target}`);
      const result = await load(link.href);
      // 404 页的页内锚点指向它自己，状态本来就是 404，只查锚点
      if (result.status !== 200 && link.href !== url) fail(`链接失效：${target}（${result.status}）`);
      else if (hash && !result.body.includes(`id="${decodeURIComponent(hash.slice(1))}"`)) fail(`锚点不存在：${target}`);
    }
  }

  await Promise.all(pages.map((url) => checkPage(url)));

  // 首页问题卡的结论和开源项目的功能说明要直接写在 HTML 里，不靠脚本插入，搜索引擎和 AI 才读得到
  const home = unescape(text((await load(root)).body));
  for (const line of [...rule.home.questions.map(({ answer }) => answer), ...rule.home.features.flatMap(({ title, text, caption }) => [title, text, caption])]) {
    if (!home.includes(line.replace(/\s+/g, ''))) errors.push(`${root} 的 HTML 里缺少「${line}」`);
  }

  // 联系表单和隐私政策要说同一种提交办法
  const [contact, privacy] = await Promise.all(['/contact/', '/privacy/'].map(async (path) => (await load(at(path))).body));
  if (contact!.includes('data-hook=') !== privacy!.includes(rule.direct) || privacy!.includes('{{')) errors.push(`${root} 的隐私政策和联系表单的提交办法对不上`);

  // 关于页写了名字，搜索引擎读的公司信息里也要有
  const about = (await load(at('/about/'))).body;
  const listed = lang === 'zh' ? `"alternateName":${JSON.stringify(rule.names)}` : `"name":${JSON.stringify(site.name)}`;
  if (!text(about).includes(site.englishName.replace(/\s+/g, '')) || !about.includes(listed)) errors.push(`${at('/about/')} 或 JSON-LD 里缺少名字`);

  for (const url of pages.filter((page) => page.startsWith(at('/labs/')))) {
    const main = words(all((await load(url)).body, /<main[^>]*>([\s\S]*?)<\/main>/g).join('')).replace(/\s+/g, lang === 'zh' ? '' : ' ');
    const claim = main.includes(rule.planned) && main.match(rule.claim);
    if (claim) errors.push(`${url} 还在筹备，却写了「${claim[0]}」`);
  }

  if (live) {
    const missing = at(`/missing-${Date.now()}/`);
    const { status } = await load(missing);
    if (status !== 404) errors.push(`错误地址返回 ${status}，应为 404`);
    // 子路径下打错地址，托管方给的是根目录那一份 404，由它转过去
    await checkPage(holder === site ? missing : at('/404.html'), true);
  } else {
    await checkPage(at('/404.html'), true);
  }

  // 英文站的网页、动画脚本、读屏文字里都不能漏中文。线上模式只查读到的文件
  if (lang === 'en') {
    const files = live
      ? await Promise.all([...cache.keys()].filter((url) => owner(url)!.site === site).map(async (url) => [url, (await load(url)).body] as const))
      : globSync(`${site.outDir}/**/*.{html,js,css,xml,json,txt,webmanifest,svg}`).map((file) => [file, readFileSync(file, 'utf8')] as const);
    for (const [file, body] of files) {
      const rest = chinese.reduce((left, allowed) => left.replaceAll(allowed, ''), body.replace(/\\u([0-9a-f]{4})/gi, (_, code) => String.fromCharCode(parseInt(code, 16))));
      const found = new Set(rest.match(/[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]+/g));
      if (found.size > 0) errors.push(`${file} 里有中文：${[...found].slice(0, 5).join('、')}`);
    }
  }
}

for (const lang of Object.keys(sites) as Lang[]) await checkSite(lang);

if (errors.length > 0) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} 个问题`);
  process.exit(1);
}
console.log(`${live ? '线上' : '构建结果'}检查通过：中英文共 ${pageCount} 个页面和各自的 404 页，${cache.size} 个站内地址`);
