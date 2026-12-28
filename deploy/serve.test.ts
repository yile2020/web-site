// 静态服务的测试，npm run test:deploy 里的一个：用真的 Caddy 容器和取包脚本。要有 Docker，镜像先拉好：docker pull caddy:2-alpine
import assert from 'node:assert/strict';
import { createServer, type AddressInfo } from 'node:net';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { commitOf, run, script, setup, sleep, type Site } from './fixture.ts';

let site: Site;
let url: string;
const name = `web-site-test-${process.pid}`;

before(async () => {
  site = await setup();
  for (const n of [1, 2]) {
    assert.equal((await site.publish(n)).code, 0);
    assert.equal((await site.pull()).code, 0);
  }
  const probe = createServer().listen(0, '127.0.0.1');
  await new Promise((resolve) => probe.once('listening', resolve));
  const listen = `127.0.0.1:${(probe.address() as AddressInfo).port}`;
  await new Promise((resolve) => probe.close(resolve));
  url = `http://${listen}`;
  const started = await run(script('serve.sh'), [], { LISTEN: listen, WWW: join(site.root, 'www'), NAME: name });
  assert.equal(started.code, 0, started.out);
  for (let i = 0; i < 50; i++) {
    if (await fetch(`${url}/version.json`).then((response) => response.ok, () => false)) return;
    await sleep(100);
  }
  throw new Error(`容器没起来：${(await run('docker', ['logs', name])).out}`);
});

after(async () => {
  await run('docker', ['rm', '-f', name]);
  site?.close();
});

const get = (path: string, headers: Record<string, string> = {}) => fetch(url + path, { redirect: 'manual', headers });

test('带哈希的文件缓存一年，HTML 和 version.json 每次核对，其余 10 分钟；错误页不长期缓存', async () => {
  for (const [path, status, cache] of [
    ['/_astro/app.v2.js', 200, 'public, max-age=31536000, immutable'],
    ['/', 200, 'no-cache'],
    ['/about/', 200, 'no-cache'],
    ['/404.html', 200, 'no-cache'],
    ['/version.json', 200, 'no-cache'],
    ['/robots.txt', 200, 'public, max-age=600'],
    ['/sitemap-0.xml', 200, 'public, max-age=600'],
    ['/about', 301, 'no-cache'],
    ['/_astro/nope.js', 404, 'no-cache'],
    ['/nope.xml', 404, 'no-cache'],
  ] as const) {
    const response = await get(path);
    assert.equal(response.status, status, path);
    assert.equal(response.headers.get('cache-control'), cache, path);
  }
});

test('文本内容有压缩，两种都行', async () => {
  for (const path of ['/', '/_astro/app.v2.js', '/sitemap-0.xml', '/nope']) {
    for (const encoding of ['gzip', 'zstd']) assert.equal((await get(path, { 'accept-encoding': encoding })).headers.get('content-encoding'), encoding, `${path} ${encoding}`);
  }
});

test('少斜杠的跳过去，参数留着；不会被骗去别的域名', async () => {
  assert.equal((await get('/about')).headers.get('location'), '/about/');
  assert.equal((await get('/about?a=1&b=%E4%B8%AD')).headers.get('location'), '/about/?a=1&b=%E4%B8%AD');
  for (const path of ['//evil.com/%2e%2e/about', '//about', '/\\evil.com/%2e%2e/about']) assert.equal((await get(path)).headers.get('location'), null, path);
});

test('打错的地址给 404 状态和我们的 404 页，浏览器带着旧标记来核对也给完整的', async () => {
  for (const path of ['/nope', '/en/nope/', '/robots.txt/', '/_astro/', '/nope.xml', '/.git/config', '/state/hold']) {
    const response = await get(path);
    assert.equal(response.status, 404, path);
    assert.match(response.headers.get('content-type')!, /^text\/html/, path);
    assert.match(await response.text(), /data-page="404"/, path);
  }
  const etag = (await get('/nope')).headers.get('etag');
  const again = await get('/nope', { 'if-none-match': etag ?? '*' });
  assert.equal(again.status, 404);
  assert.match(await again.text(), /data-page="404"/);
});

test('安全响应头每一页都有，没有 HSTS', async () => {
  for (const path of ['/', '/nope']) {
    const { headers } = await get(path);
    assert.equal(headers.get('x-content-type-options'), 'nosniff');
    assert.equal(headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    // 页内脚本和飞书的提交都不能拦
    assert.doesNotMatch(headers.get('content-security-policy')!, /default-src|script-src|connect-src|form-action/);
    assert.equal(headers.get('strict-transport-security'), null);
  }
});

test('切换期间一直请求首页，没有一次失败，也没有新旧混用', async () => {
  let stop = false;
  let count = 0;
  const seen = new Set<string>();
  const problems: string[] = [];
  const visit = async () => {
    while (!stop) {
      try {
        const page = await get('/');
        const body = await page.text();
        const version = /data-version="(\d)"/.exec(body)?.[1];
        const asset = /src="(.*?)"/.exec(body)?.[1];
        count++;
        if (page.status !== 200 || !version || asset !== `/_astro/app.v${version}.js`) problems.push(`首页 ${page.status} ${body.slice(0, 80)}`);
        seen.add(version!);
        // 拿到页面以后再切换，这一版的脚本也要还在
        const file = await get(asset!);
        if (file.status !== 200 || !(await file.text()).startsWith(`console.log(${version});`)) problems.push(`${asset} ${file.status}`);
      } catch (error) {
        problems.push(String(error));
      }
    }
  };
  const visitors = Array.from({ length: 6 }, visit);
  try {
    for (const n of [3, 4]) {
      assert.equal((await site.publish(n)).code, 0);
      assert.equal((await site.pull()).code, 0);
    }
    for (let i = 0; i < 5; i++) {
      assert.equal((await site.pull(['rollback'])).code, 0);
      assert.equal((await get('/version.json').then((response) => response.json()) as { commit: string }).commit, commitOf(3));
      assert.equal((await site.pull(['resume'])).code, 0);
      assert.equal((await get('/version.json').then((response) => response.json()) as { commit: string }).commit, commitOf(4));
    }
  } finally {
    stop = true;
    await Promise.all(visitors);
  }
  assert.deepEqual(problems.slice(0, 5), []);
  assert.ok(count > 200, `只请求了 ${count} 次`);
  assert.deepEqual([...seen].sort(), ['2', '3', '4']);
});

test('没有访问日志，出错的请求也不记', async () => {
  await get('/log-me-please');
  await get('/log-me-please.js');
  const { out } = await run('docker', ['logs', name]);
  assert.doesNotMatch(out, /log-me-please|remote_ip/);
});

test('换过版本以后，浏览器拿旧标记来核对，给的是新内容', async () => {
  const old = (await get('/version.json')).headers.get('etag')!;
  assert.equal((await get('/version.json', { 'if-none-match': old })).status, 304);
  assert.equal((await site.publish(5)).code, 0);
  assert.equal((await site.pull()).code, 0);
  const response = await get('/version.json', { 'if-none-match': old });
  assert.equal(response.status, 200);
  assert.equal(((await response.json()) as { commit: string }).commit, commitOf(5));
});
