// 换容器的测试：新的起不来、中途断线、被强行杀掉，网站都要回到能打开。要有 Docker 和 caddy:2-alpine，不用 root
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { commitOf, files, run, writeFiles } from './fixture.ts';

let serial = 0;

/** 换的时候端口会空出来一会儿，所以不能用系统随手分配的那一段（32768 以上），不然会被别的连接占走 */
async function freePort(): Promise<number> {
  const port = 20_000 + ((process.pid * 7 + ++serial * 101) % 10_000);
  const probe = createServer();
  const free = await new Promise<boolean>((resolve) => {
    probe.once('error', () => resolve(false));
    probe.listen(port, '127.0.0.1', () => probe.close(() => resolve(true)));
  });
  return free ? port : freePort();
}

async function setup() {
  const dir = mkdtempSync(join(tmpdir(), 'web-site-swap-'));
  const name = `web-site-swap-${process.pid}-${++serial}`;
  const app = join(dir, 'app');
  const www = join(dir, 'www');
  cpSync(import.meta.dirname, app, { recursive: true });
  writeFiles(join(www, 'current/site'), files(1));
  const good = readFileSync(join(app, 'Caddyfile'), 'utf8');
  const listen = `127.0.0.1:${await freePort()}`;
  const env = { NAME: name, LISTEN: listen, WWW: www, HEALTH_TRIES: '10' };
  const docker = async (...args: string[]) => (await run('docker', args)).out.trim();
  return {
    dir, app, www, name, listen, env, docker,
    /** good 是能用的；bad 能通过 caddy validate，但听错了端口，起来后打不开 */
    config: (kind: 'good' | 'better' | 'bad') => writeFileSync(join(app, 'Caddyfile'), kind === 'bad' ? good.replace(':8080 {', ':8081 {') : kind === 'better' ? `${good}\n# 改过\n` : good),
    swap: (more: Record<string, string> = {}) => run(join(app, 'swap.sh'), [], { ...env, ...more }),
    id: (which = name) => docker('inspect', '-f', '{{.Id}}', which),
    exists: async (which: string) => (await run('docker', ['inspect', which])).code === 0,
    works: async (at = listen) => fetch(`http://${at}/version.json`).then(async (response) => ((await response.json()) as { commit: string }).commit === commitOf(1), () => false),
    async close() {
      for (const which of [name, `${name}-old`]) await run('docker', ['rm', '-f', which]);
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

const on = (title: string, body: (site: Awaited<ReturnType<typeof setup>>) => Promise<void>) =>
  test(title, async () => {
    const site = await setup();
    try {
      const first = await site.swap();
      assert.equal(first.code, 0, first.out);
      assert.ok(await site.works());
      await body(site);
    } finally {
      await site.close();
    }
  });

/** 换到旧的已经停了、新的还没确认的时候 */
async function half(site: Awaited<ReturnType<typeof setup>>) {
  site.config('bad');
  const child = spawn(join(site.app, 'swap.sh'), { env: { ...process.env, ...site.env, HEALTH_TRIES: '100' }, detached: true, stdio: 'ignore' });
  const done = new Promise((resolve) => child.on('exit', resolve));
  for (let i = 0; i < 100 && !((await site.exists(`${site.name}-old`)) && (await site.exists(site.name))); i++) await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(await site.works(), false);
  return { child, done };
}

describe('换静态服务的容器', { concurrency: 4 }, () => {
  on('配置没变不重启；变了就换，旧的和它的配置都清掉', async (site) => {
    const before = await site.id();
    assert.equal((await site.swap()).code, 0);
    assert.equal(await site.id(), before);
    site.config('better');
    assert.equal((await site.swap()).code, 0);
    assert.notEqual(await site.id(), before);
    assert.ok(await site.works());
    assert.equal(await site.exists(`${site.name}-old`), false);
    assert.equal(readdirSync(site.app).filter((file) => file.startsWith('Caddyfile.')).length, 1);
  });

  on('新配置能通过检查、起来后不能用：放回旧的，旧的用回自己那份配置', async (site) => {
    const before = await site.id();
    site.config('bad');
    const checked = await site.docker('run', '--rm', '--network', 'none', '-v', `${join(site.app, 'Caddyfile')}:/c:ro`, 'caddy:2-alpine', 'caddy', 'validate', '--config', '/c', '--adapter', 'caddyfile');
    assert.match(checked, /Valid configuration/);
    // 连着两次都一样，换端口时也一样
    for (const listen of [site.listen, site.listen, `127.0.0.1:${await freePort()}`]) {
      const result = await site.swap({ LISTEN: listen });
      assert.notEqual(result.code, 0);
      assert.match(result.out, /已放回原来的，网站能打开/);
      assert.equal(await site.id(), before);
      assert.ok(await site.works());
      assert.equal(await site.exists(`${site.name}-old`), false);
    }
  });

  on('放回后也打不开时，照实说', async (site) => {
    site.config('bad');
    renameSync(join(site.www, 'current'), join(site.www, 'gone'));
    const result = await site.swap();
    assert.notEqual(result.code, 0);
    assert.match(result.out, /放回后也打不开/);
    assert.doesNotMatch(result.out, /网站能打开/);
  });

  on('换到一半断线：自动放回旧的', async (site) => {
    const before = await site.id();
    const { child, done } = await half(site);
    process.kill(-child.pid!, 'SIGHUP');
    await done;
    assert.ok(await site.works());
    assert.equal(await site.id(), before);
    assert.equal(await site.exists(`${site.name}-old`), false);
  });

  on('换到一半被强行杀掉：再运行一次，新的不行也能回到旧的，新的行就换上', async (site) => {
    const before = await site.id();
    for (const next of ['bad', 'better'] as const) {
      const { child, done } = await half(site);
      process.kill(-child.pid!, 'SIGKILL');
      await done;
      site.config(next);
      const result = await site.swap();
      assert.match(result.out, /先放回原来的/);
      assert.equal(result.code === 0, next === 'better', result.out);
      assert.equal((await site.id()) === before, next === 'bad');
      assert.ok(await site.works());
      assert.equal(await site.exists(`${site.name}-old`), false);
    }
  });

  on('同名的旧容器不是自己建的，不动它', async (site) => {
    await site.docker('create', '--name', `${site.name}-old`, 'caddy:2-alpine');
    const before = await site.id(`${site.name}-old`);
    site.config('better');
    const result = await site.swap();
    assert.notEqual(result.code, 0);
    assert.match(result.out, /不是这个脚本建的/);
    assert.equal(await site.id(`${site.name}-old`), before);
    assert.ok(await site.works());
  });
});
