// 检查站点：npm run check 检查 dist；npm run check -- --live 用同样的规则检查线上地址。
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '../site.config.ts';
import { projectFeatures } from '../src/data/project-features.ts';
import { questions } from '../src/data/questions.ts';
import { absoluteUrl } from '../src/lib/url.ts';

const live = process.argv.includes('--live');
const root = absoluteUrl('/');
const errors: string[] = [];
const cache = new Map<string, Promise<{ status: number; body: string }>>();

/** 取一个站内绝对地址：线上模式发请求，本地模式读 dist */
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
  const path = decodeURIComponent(url.slice(root.length));
  const file = join('dist', path === '' || path.endsWith('/') ? `${path}index.html` : path);
  return existsSync(file) ? { status: 200, body: readFileSync(file, 'utf8') } : { status: 404, body: '' };
}

const all = (html: string, pattern: RegExp) => [...html.matchAll(pattern)].map((match) => match[1]);
const text = (html: string) => html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, '');

// 页面清单以 sitemap 为准；本地再核对 dist 里没有漏掉的页面
const index = await load(absoluteUrl('/sitemap-index.xml'));
const maps = await Promise.all(all(index.body, /<loc>(.*?)<\/loc>/g).map(load));
const pages = maps.flatMap((map) => all(map.body, /<loc>(.*?)<\/loc>/g));
if (pages.length === 0) errors.push('sitemap 里没有页面');
if (!live) {
  for (const file of globSync('dist/**/*.html')) {
    const url = root + file.replaceAll('\\', '/').replace(/^dist\//, '').replace(/index\.html$/, '');
    // Google 站长后台的所有权验证文件，不是页面，删掉会失去验证
    if (url === absoluteUrl('/google354ce5fed9937af4.html')) continue;
    if (!url.endsWith('/404.html') && !pages.includes(url)) errors.push(`sitemap 缺少 ${url}`);
  }
}

const robots = await load(absoluteUrl('/robots.txt'));
if (!robots.body.includes(`Sitemap: ${absoluteUrl('/sitemap-index.xml')}`)) errors.push('robots.txt 里的 sitemap 地址不对');

const seen = { title: new Map<string, string>(), description: new Map<string, string>() };

async function checkPage(url: string, isNotFound = false) {
  const fail = (message: string) => errors.push(`${url} ${message}`);
  const { status, body } = await load(url);
  if (!isNotFound && status !== 200) return fail(`返回 ${status}`);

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

  const main = text(all(body, /<main[^>]*>([\s\S]*?)<\/main>/g).join(''));
  if (main.length < (isNotFound ? 20 : 150)) fail(`原始 HTML 正文过短：${main.length} 字`);
  // 「最终决策权」是国家网信办文件里的原话；「请核对」是草稿标记，「正在整理」是旧说法
  // 场景页讲的是客户真会碰到的困境，不能说成示例
  const banned = text(body).match(/最(?!终决策权)|请核对|方案示例|不是客户案例|举例说明|正在整理|第一|领先|国家级|多年经验|(?<!宇宙)启航科技/);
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
    // 同一个 github.io 下的其他项目，写了完整网址就算站外链接
    if (/^https?:/.test(target) && !target.startsWith(root)) continue;
    const link = new URL(target.replaceAll('&amp;', '&'), url);
    if (link.origin !== new URL(root).origin) continue;
    const { hash } = link;
    link.hash = '';
    if (!link.href.startsWith(root)) {
      fail(`链接没有带子路径：${target}`);
      continue;
    }
    const result = await load(link.href);
    // 404 页的页内锚点指向它自己，状态本来就是 404，只查锚点
    if (result.status !== 200 && link.href !== url) fail(`链接失效：${target}（${result.status}）`);
    else if (hash && !result.body.includes(`id="${decodeURIComponent(hash.slice(1))}"`)) fail(`锚点不存在：${target}`);
  }
}

await Promise.all(pages.map((url) => checkPage(url)));

// 首页问题卡的结论和开源项目的功能说明要直接写在 HTML 里，不靠脚本插入，搜索引擎和 AI 才读得到
const home = text((await load(root)).body);
for (const line of [...questions.map(({ answer }) => answer), ...projectFeatures.flatMap(({ title, text, caption }) => [title, text, caption])]) {
  if (!home.includes(line.replace(/\s+/g, ''))) errors.push(`首页的 HTML 里缺少「${line}」`);
}

// 联系表单和隐私政策要说同一种提交办法
const [contact, privacy] = await Promise.all(['/contact/', '/privacy/'].map(async (path) => (await load(absoluteUrl(path))).body));
if (contact!.includes('data-hook=') !== privacy!.includes('发到我们的飞书群') || privacy!.includes('{{')) errors.push('隐私政策和联系表单的提交办法对不上');

// 关于页写了英文名，搜索引擎读的公司信息里也要有
const about = (await load(absoluteUrl('/about/'))).body;
if (!text(about).includes(site.englishName.replace(/\s+/g, '')) || !about.includes(`"alternateName":${JSON.stringify([site.name, site.englishName])}`)) errors.push('关于页或 JSON-LD 里缺少英文名');

// 还在筹备的实验，不能写得像已经做完
for (const url of pages.filter((page) => page.startsWith(absoluteUrl('/labs/')))) {
  const main = text(all((await load(url)).body, /<main[^>]*>([\s\S]*?)<\/main>/g).join(''));
  const claim = main.includes('筹备中') && main.match(/已经?(?:做好|做完|上线|开源|完成|验证)|敬请期待|准确率|客户在用|提升了?\d|\d+%/);
  if (claim) errors.push(`${url} 还在筹备，却写了「${claim[0]}」`);
}

if (live) {
  const missing = absoluteUrl(`/missing-${Date.now()}/`);
  const { status } = await load(missing);
  if (status !== 404) errors.push(`错误地址返回 ${status}，应为 404`);
  await checkPage(missing, true);
} else {
  await checkPage(absoluteUrl('/404.html'), true);
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} 个问题`);
  process.exit(1);
}
console.log(`${live ? '线上' : 'dist'} 检查通过：${pages.length} 个页面和 404 页，${cache.size} 个站内地址`);
