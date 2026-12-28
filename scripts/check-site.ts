// 检查站点：npm run check 检查构建结果；npm run check -- --live 用同样的规则检查线上地址。中英文各查一遍。
import { existsSync, globSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { sites, type Lang } from '../site.config.ts';
import { guide as guideEn } from '../src/data-en/ontology-guide.ts';
import { projectFeatures as projectFeaturesEn } from '../src/data-en/project-features.ts';
import { questions as questionsEn } from '../src/data-en/questions.ts';
import { projectFeatures } from '../src/data/project-features.ts';
import { questions } from '../src/data/questions.ts';
import { isDraft } from '../src/lib/draft.ts';
import { choiceKey } from '../src/lib/language.ts';
import { absoluteUrl } from '../src/lib/url.ts';
import { jump, redirects } from './redirects.ts';

const live = process.argv.includes('--live');
const errors: string[] = [];
const cache = new Map<string, Promise<{ status: number; body: string }>>();
let pageCount = 0;
/** 结构化数据里公司的标识，两种语言要共用一个 */
const organizationIds = new Set<unknown>();

/** 每种语言不一样的规则 */
const rules: Record<Lang, { banned: RegExp; plain: RegExp; except: string[]; direct: string; home: { questions: { answer: string }[]; features: { title: string; text: string; caption: string }[] } }> = {
  zh: {
    // 「最终决策权」是国家网信办文件里的原话；「请核对」是草稿标记，「正在整理」是旧说法
    // 场景页讲的是客户真会碰到的困境，不能说成示例
    banned: /最(?!终决策权)|请核对|方案示例|不是客户案例|举例说明|正在整理|第一|领先|国家级|多年经验|(?<!宇宙)启航科技/,
    direct: '发到我们的飞书群',
    // 演示只说一句「产品演示，使用演示数据。」，不自己否定自己。「实验室」是栏目名
    plain: /编的|编造|虚构|假的|示意|实验(?!室)|筹备|还没开始|想弄明白|没有连 ?AI|没有调用真实|不是现成产品|没做成/,
    // 讲 AI 本身会编答案，不是说我们的画面
    except: ['它能减少编造，但不能杜绝'],
    home: { questions, features: projectFeatures },
  },
  en: {
    // 空话、没定的承诺，和不能说的合规声明。文件名里的 best 是一个开源项目的名字
    banned: /\bbest\b(?!-)|world-class|cutting-edge|state-of-the-art|seamless|empower|\bleverag|streamlin|\brobust\b|revolutioni|end-to-end|holistic|years of experience|GDPR[- ]complian|native (?:English )?speakers?|free of charge|[¥￥]|\bRMB\b|\bCNY\b/i,
    direct: 'straight to Feishu',
    plain: /\bmade[- ]up\b|\billustrations?\b|\bnot started\b|\bexperiments?\b|\bon our own time\b|\bnot client projects\b|\bfinished products\b|\bcall a real AI\b|\bfictional\b/i,
    // 前两句讲 AI 会编答案，后一句是客户的数据不方便给时，用替代的数据
    except: ['It reduces made-up answers.', 'It made up a believable answer', 'we will see whether made-up data is enough to work with'],
    home: { questions: questionsEn, features: projectFeaturesEn },
  },
};
/** 英文站里可以出现的中文：语言切换、公司法定全称、发到自己群里的消息标题，和使用说明里要复制进样机的问题 */
const chinese = [sites.zh.label, sites.zh.legalName, '官网需求（英文站）', ...guideEn.ask.questions.map((item) => item.q)];

/** 地址属于哪个站。一种语言可能在另一种的子路径下，所以先比长的 */
const roots = Object.values(sites).map((site) => ({ site, root: absoluteUrl('/', site) })).sort((a, b) => b.root.length - a.root.length);
const owner = (url: string) => roots.find(({ root }) => url.startsWith(root));

/** 中文搬回根目录以前的地址：带域名的，或引号、括号、等号后面直接写的 */
const oldAddress = new RegExp(`${sites.zh.origin.replaceAll('.', '\\.')}/zh/|(?<=["'\`(=])/zh/`);
/** 旧地址的跳转页，不算页面 */
const moved = new Set(redirects.map(({ from }) => absoluteUrl(from, sites.zh)));
/** 域名根目录的文件，搜索平台用来验证所有权，删掉或改了会失去验证 */
const proofs = ['google354ce5fed9937af4.html', 'BingSiteAuth.xml', 'baidu_verify_codeva-9GE7b0K06t.html'];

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
const isNoindex = (html: string) => /<meta name="robots" content="noindex"/.test(html);
const mainText = (html: string) => text(all(html, /<main[^>]*>([\s\S]*?)<\/main>/g).join(''));

async function checkSite(lang: Lang) {
  const site = sites[lang];
  const other = sites[lang === 'zh' ? 'en' : 'zh'];
  const rule = rules[lang];
  const at = (path: string) => absoluteUrl(path, site);
  const root = at('/');

  // 页面清单以 sitemap 为准，加上不进 sitemap 的草稿；本地再核对构建结果里没有漏掉的页面
  const index = await load(at('/sitemap-index.xml'));
  const maps = await Promise.all(all(index.body, /<loc>(.*?)<\/loc>/g).map(load));
  const listedPages = maps.flatMap((map) => all(map.body, /<loc>(.*?)<\/loc>/g));
  if (listedPages.length === 0) errors.push(`${root} 的 sitemap 里没有页面`);
  const drafts = globSync(`${site.content}/pages/*.md`).map((file) => `/${basename(file, '.md')}/`).filter((path) => isDraft(path, site));
  const pages = [...new Set([...listedPages, ...drafts.map(at)])];
  pageCount += pages.length;
  if (!live) {
    for (const file of globSync(`${site.outDir}/**/*.html`)) {
      const url = root + file.replaceAll('\\', '/').slice(site.outDir.length + 1).replace(/index\.html$/, '');
      // 另一种语言的页面由那一边查；跳转页和所有权验证文件不是页面，另外查
      if (owner(url)!.site !== site || moved.has(url) || proofs.some((name) => url.endsWith(`/${name}`))) continue;
      if (!url.endsWith('/404.html') && !pages.includes(url)) errors.push(`sitemap 缺少 ${url}`);
    }
  }

  // 爬虫只读域名根目录的 robots.txt：只有那里放一份，不拦任何地址，网站地图只列放开收录的
  const holder = roots.find(({ site: item }) => item.origin === site.origin && site.base.startsWith(item.base) && item !== site)?.site ?? site;
  const robots = await load(absoluteUrl('/robots.txt', holder));
  if (robots.status !== 200 || /^\s*Disallow/im.test(robots.body)) errors.push(`${site.origin} 没有 robots.txt，或里面写了 Disallow`);
  if (robots.body.includes(`Sitemap: ${at('/sitemap-index.xml')}\n`) === site.preview) errors.push(`robots.txt 里的 ${at('/sitemap-index.xml')} 和收录开关不一致`);
  if (holder !== site && (await load(at('/robots.txt'))).status === 200) errors.push(`${at('/robots.txt')} 是多余的，爬虫只读根目录那份`);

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
    const shared = all(body, /<meta property="og:url" content="(.*?)"/g);
    if (shared.join() !== canonical.join()) fail(`og:url 和 canonical 不一致：${shared}`);
    if (!body.includes(`<meta property="og:site_name" content="${site.name}"`)) fail('og:site_name 不对');
    // 标题写着草稿的页面，站点放开收录后也不收录
    const noindex = isNoindex(body);
    const draft = /[(（](?:draft|草稿)[)）]/i.test(text(all(body, /<h1[^>]*>([\s\S]*?)<\/h1>/g).join('')));
    if (noindex !== (site.preview || isNotFound || draft)) fail(`noindex 不对：${noindex}`);
    if (!site.preview && !isNotFound && noindex === listedPages.includes(url)) fail(noindex ? '不收录，却在 sitemap 里' : '不在 sitemap 里');

    // 语言切换：有对应页的去那一页，没有的去那边首页
    // hreflang：两边都收录才写，而且要互相指，x-default 指英文页；有一边不收录就都不写
    const alternates = new Map([...body.matchAll(/<link rel="alternate" hreflang="(.*?)" href="(.*?)"/g)].map(([, tag, href]) => [tag!, href!]));
    const translated = alternates.get(other.tag);
    const switched = all(body, /<a class="language" href="(.*?)"/g);
    const same = absoluteUrl(url.slice(root.length), other);
    const pair = isNotFound || moved.has(same) ? undefined : await load(same);
    const hasPair = pair?.status === 200;
    if (switched.length !== 1 || switched[0] !== (hasPair ? same : absoluteUrl('/', other))) fail(`语言切换去了 ${switched}`);
    if (hasPair && !noindex && !isNoindex(pair.body)) {
      if (translated !== same) fail(`hreflang 应该指向 ${same}`);
      if (alternates.get(site.tag) !== url) fail(`hreflang 里自己的地址不对：${alternates.get(site.tag)}`);
      if (!pair.body.includes(`<link rel="alternate" hreflang="${site.tag}" href="${url}"`)) fail(`hreflang 指过去的页面没有指回来：${same}`);
      if (alternates.get('x-default') !== (lang === 'en' ? url : same)) fail(`x-default 应该指向英文页：${alternates.get('x-default')}`);
    } else if (alternates.size > 0) fail('没有对应页，或有一边不收录，却写了 hreflang');

    // 把海外访客转到英文版的脚本：只在中文首页，紧跟在 charset 后面；两种语言各用各的域名后也没有。地址和语言跟 site.config.ts 一致
    const auto = all(body, /<script>([^<]*navigator\.languages[\s\S]*?)<\/script>/g);
    if (lang === 'zh' && url === root && holder === site && other.origin === site.origin) {
      const values = { key: choiceKey, base: other.base, tag: other.tag };
      if (auto.length !== 1 || !/<meta charset="utf-8">\s*<script>[^<]*navigator\.languages/.test(body)) fail('head 最前面没有按语言转走的脚本，或不止一段');
      else for (const [name, value] of Object.entries(values)) if (!auto[0]!.includes(`const ${name} = ${JSON.stringify(value)};`)) fail(`按语言转走的脚本里 ${name} 不是 ${value}`);
    } else if (auto.length > 0 || body.includes('navigator.language')) fail('不该有按语言转走的脚本');

    const main = mainText(body);
    if (main.length < (isNotFound ? 20 : 150)) fail(`原始 HTML 正文过短：${main.length} 字`);
    const banned = (lang === 'zh' ? text(body) : words(body)).match(rule.banned);
    if (banned) fail(`出现禁用词「${banned[0]}」`);

    const graph: Record<string, any>[] = [];
    for (const json of all(body, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try {
        graph.push(...JSON.parse(json)['@graph']);
      } catch {
        fail('JSON-LD 不是合法 JSON');
      }
    }

    // 公司可能单独一条，也可能写在服务的 provider、文章的 author 里；publisher 只引用标识
    for (const node of graph.flatMap((item) => [item, item.provider, item.author, item.publisher])) {
      if (!node || (node['@type'] !== 'Organization' && Object.keys(node).join() !== '@id')) continue;
      organizationIds.add(node['@id']);
      if (node['@type'] && (node.name !== site.name || node.legalName !== site.legalName)) fail(`JSON-LD 里的公司名不对：${node.name}，${node.legalName}`);
    }

    // 分享图恰好一张，文章的结构化数据用同一张；能不能打开在下面和链接一起查
    const images = all(body, /<meta property="og:image" content="(.*?)"/g);
    const article = graph.find((item) => item['@type'] === 'Article');
    if (images.length !== 1 || (article && article.image !== images[0])) fail(`分享图和文章的 image 不一致：${images}，${article?.image}`);

    // 网站名只写在域名根目录的首页，搜索引擎只认那一份
    const website = body.includes('"@type":"WebSite"');
    if (website !== (url === root && site.base === '/')) fail(website ? '不该有 WebSite 结构化数据' : '缺少 WebSite 结构化数据');
    if (website && lang === 'zh' && !body.includes(`"name":"${site.name}","alternateName":"${site.englishName}"`)) fail('WebSite 结构化数据里的名字不对');

    // 站内链接、图片、脚本、锚点，以及分享图
    const targets = [
      ...all(body, /\s(?:href|src)="(.*?)"/g),
      ...images,
    ];
    for (const target of new Set(targets)) {
      // 不在两个站地址下的完整网址，算站外链接
      if (/^https?:/.test(target) && !owner(target)) continue;
      const link = new URL(target.replaceAll('&amp;', '&'), url);
      if (link.origin !== new URL(root).origin && !owner(link.href)) continue;
      const { hash } = link;
      link.hash = '';
      // 问号后面的参数（联系页的来源）不对应另一个文件
      link.search = '';
      if (!owner(link.href)) {
        fail(`链接没有带子路径：${target}`);
        continue;
      }
      // 去另一种语言的，只能是语言切换和 hreflang；别的说明忘了带自己的子路径
      if (owner(link.href)!.site !== site && target !== switched[0] && target !== translated) fail(`链接去了另一种语言：${target}`);
      if (moved.has(link.href)) fail(`链接用了旧地址：${target}`);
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
  const listed = `"name":${JSON.stringify(site.name)},"legalName":${JSON.stringify(site.legalName)},"alternateName":${JSON.stringify([lang === 'zh' ? site.englishName : site.legalNote])}`;
  if (!text(about).includes(site.englishName.replace(/\s+/g, '')) || !about.includes(listed)) errors.push(`${at('/about/')} 或 JSON-LD 里缺少名字`);

  if (live) {
    const missing = at(`/missing-${Date.now()}/`);
    const { status } = await load(missing);
    if (status !== 404) errors.push(`错误地址返回 ${status}，应为 404`);
    // 子路径下打错地址，Pages 和自己的服务器给的都是根目录那一份 404，由它转过去
    await checkPage(holder === site ? missing : at('/404.html'), true);
  } else {
    await checkPage(at('/404.html'), true);
  }

  // 子路径下打错的地址，两边给的都是根目录那份 404，里面要有转过去的脚本
  if (holder !== site && !(await load(absoluteUrl('/404.html', holder))).body.includes(`const base = ${JSON.stringify(site.base)}`)) errors.push(`根目录的 404 页没有转到 ${at('/404.html')}`);

  // 这个站的全部文字文件。线上模式只查读到的
  const mine = (url: string) => owner(url)?.site === site && !moved.has(url);
  const files = live
    ? await Promise.all([...cache.keys()].filter((url) => mine(url) && !/\.(?:webp|png|jpe?g|ico|woff2)$/.test(url)).map(async (url) => [url, (await load(url)).body] as const))
    : globSync(`${site.outDir}/**/*.{html,js,css,xml,json,txt,webmanifest,svg}`)
        .filter((file) => mine(root + file.replaceAll('\\', '/').slice(site.outDir.length + 1).replace(/index\.html$/, '')))
        .map((file) => [file, readFileSync(file, 'utf8')] as const);
  for (const [file, body] of files) {
    const old = body.match(oldAddress);
    if (old) errors.push(`${file} 里还有旧地址 ${old[0]}`);
    // 网页连同替代文字、描述、结构化数据，和脚本里等着显示的字，都不能有自我否定的说法
    if (!/\.(?:html|js|json|txt|xml|webmanifest)$/.test(new URL(file, root).pathname)) continue;
    const said = rule.except.reduce((left, allowed) => left.replaceAll(allowed, ''), unescape(body));
    for (const sentence of new Set(said.match(new RegExp(`[^<>"'\`{}\\n。！？]*(?:${rule.plain.source})[^<>"'\`{}\\n。！？]*`, `g${rule.plain.flags}`)))) errors.push(`${file} 里不该这样说：${sentence.trim().slice(0, 160)}`);
  }

  // 英文站的网页、动画脚本、读屏文字里都不能漏中文
  if (lang === 'en') {
    for (const [file, body] of files) {
      const rest = chinese.reduce((left, allowed) => left.replaceAll(allowed, ''), body.replace(/\\u([0-9a-f]{4})/gi, (_, code) => String.fromCharCode(parseInt(code, 16))));
      const found = new Set(rest.match(/[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]+/g));
      if (found.size > 0) errors.push(`${file} 里有中文：${[...found].slice(0, 5).join('、')}`);
    }
  }
}

for (const lang of Object.keys(sites) as Lang[]) await checkSite(lang);

if ([...organizationIds].join() !== absoluteUrl('/#organization', sites.zh)) errors.push(`JSON-LD 里公司的 @id 不是同一个：${[...organizationIds].join('、')}`);

// 旧地址：每个都跳到新地址，新地址是真的页面
for (const { from, to } of redirects) {
  const url = absoluteUrl(from, sites.zh);
  const { status, body } = await load(url);
  if (status !== 200) errors.push(`旧地址 ${url} 返回 ${status}`);
  else if (!body.includes(`<meta http-equiv="refresh" content="0; url=${jump(to)}"`) || !body.includes(`<link rel="canonical" href="${to}"`) || !body.includes(`<a href="${jump(to)}"`)) errors.push(`旧地址 ${url} 没有跳到 ${to}`);
  const target = await load(to);
  if (target.status !== 200 || moved.has(to) || !target.body.includes(`<link rel="canonical" href="${to}"`)) errors.push(`旧地址 ${url} 跳去的 ${to} 不是正常页面`);
}

for (const name of proofs) {
  if ((await load(absoluteUrl(`/${name}`, sites.zh))).body !== readFileSync(`public/${name}`, 'utf8')) errors.push(`域名根目录的 ${name} 不见了或改了`);
}

// 服务器取包和发布后核对都靠它，格式要和 deploy/ 里的脚本一致
if (!/^\{"commit":"[0-9a-f]{40}"\}$/.test((await load(absoluteUrl('/version.json', sites.zh))).body)) errors.push('域名根目录的 version.json 不见了或格式不对');

if (errors.length > 0) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} 个问题`);
  process.exit(1);
}
console.log(`${live ? '线上' : '构建结果'}检查通过：中英文共 ${pageCount} 个页面和各自的 404 页，${redirects.length} 个旧地址，${cache.size} 个站内地址`);
