// 逐个地址对比两处的网站：node deploy/compare.ts 新服务的地址 [对照的地址，默认线上域名]
// 比状态码、跳转去哪、文件类型和正文。两边要是同一个提交、同样的仓库变量构建的，不然正文自然不同。
import { createHash } from 'node:crypto';
import { sites } from '../site.config.ts';
import { redirects } from '../scripts/redirects.ts';

const [mine, reference = sites.zh.origin] = process.argv.slice(2).map((url) => url.replace(/\/$/, ''));
if (!mine) throw new Error('用法：node deploy/compare.ts 新服务的地址 [对照的地址]');

type Answer = { status: number; type: string; to: string; body: string; hash: string };

async function get(origin: string, path: string): Promise<Answer> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(origin + path, { redirect: 'manual', signal: AbortSignal.timeout(20_000) });
      const bytes = Buffer.from(await response.arrayBuffer());
      const location = response.headers.get('location');
      const to = location ? new URL(location, origin + path) : undefined;
      // 跳到自己域名下的只比路径和参数，跳去别处的整个比
      const own = to && [new URL(origin).origin, sites.zh.origin].includes(to.origin);
      return {
        status: response.status,
        type: response.headers.get('content-type')?.replace('application/javascript', 'text/javascript').replace(/;.*/, '') ?? '',
        to: to ? (own ? to.pathname + to.search : to.href) : '',
        body: bytes.toString('utf8'),
        hash: createHash('sha256').update(bytes).digest('hex').slice(0, 12),
      };
    } catch (error) {
      if (attempt === 3) throw new Error(`${origin}${path} 打不开`, { cause: error });
    }
  }
}

/** 同时最多开 8 个请求 */
async function each<T>(items: T[], run: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) await run(item);
  }));
}

const local = (url: string) => url.replace(sites.zh.origin, '');
const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((match) => match[1]!);

// 线上 sitemap 里的全部页面、旧地址，和固定的几个文件
const files = ['/robots.txt', '/google354ce5fed9937af4.html', '/BingSiteAuth.xml', '/baidu_verify_codeva-9GE7b0K06t.html', '/404.html', '/en/404.html', '/favicon.ico', '/site.webmanifest', '/en/site.webmanifest'];
const pages: string[] = redirects.map(({ from }) => from);
for (const { base } of Object.values(sites)) {
  const index = `${base}sitemap-index.xml`;
  const maps = all((await get(reference, index)).body, /<loc>(.*?)<\/loc>/g).map(local);
  if (maps.length === 0) throw new Error(`${reference}${index} 里没有内容`);
  files.push(index, ...maps);
  for (const map of maps) pages.push(...all((await get(reference, map)).body, /<loc>(.*?)<\/loc>/g).map(local));
}

// 少斜杠、带参数，和各种打错的地址
const variants = pages.flatMap((path) => [`${path}?a=1&b=%E4%B8%AD`, ...(path === '/' ? [] : [path.slice(0, -1), `${path.slice(0, -1)}?a=1&b=%E4%B8%AD`])]);
const wrong = ['/nope', '/nope/', '/nope?a=1', '/en/nope', '/en/nope/', '/zh/nope/', '/about/nope/', '/About/', '/about.html', '/nope.js', '/nope.xml', '/_astro', '/_astro/', '/_astro/nope.js', '/robots.txt/', '/.git/config', '/404', '/about/index.html'];

const seen = new Set<string>();
const assets = new Set<string>();
const errors: string[] = [];
const count: Record<number, number> = {};

async function compare(path: string) {
  if (seen.has(path)) return;
  seen.add(path);
  const [a, b] = await Promise.all([get(reference, path), get(mine!, path)]);
  count[b.status] = (count[b.status] ?? 0) + 1;
  // 跳转时那一小段正文没人看，不比
  const keys: (keyof Answer)[] = a.status === 301 ? ['status', 'to'] : ['status', 'to', 'type', 'hash'];
  for (const key of keys) if (a[key] !== b[key]) errors.push(`${path} 的 ${key} 不同：对照 ${a[key]}，新服务 ${b[key]}`);
  if (a.type === 'text/html' || a.type === 'text/css' || a.type === 'text/javascript') {
    for (const url of all(a.body, /["'(]((?:https:\/\/qihanglabs\.com)?\/[\w@./-]+\.\w+)["')]/g)) assets.add(local(url));
    // 脚本里按需下载的写成 ./名字.js
    for (const name of all(a.body, /["'`]\.\/([\w.-]+\.(?:js|css))["'`]/g)) assets.add(new URL(name, `https://x${path}`).pathname);
  }
}

await each([...files, ...pages, ...variants, ...wrong], compare);
// 页面用到的样式、脚本、图片，再加上脚本里又用到的
for (let left = [...assets]; left.length > 0; left = [...assets].filter((path) => !seen.has(path))) await each(left, compare);

console.log(`比了 ${seen.size} 个地址：${pages.length} 个页面和旧地址，${files.length} 个固定文件，${assets.size} 个资源，其余是少斜杠、带参数和打错的`);
console.log(`新服务的状态码：${Object.entries(count).map(([status, times]) => `${status} × ${times}`).join('，')}`);
if (errors.length > 0) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} 处不同`);
  process.exit(1);
}
console.log('全部一致');
