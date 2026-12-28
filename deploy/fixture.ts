// 测试共用：造小网站、打包、在本机起一个能出各种错的下载服务，和运行 deploy/ 里的脚本
import { execFile, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';

export const commitOf = (n: number) => String(n).repeat(40).slice(0, 40);

export const packageName = (commit: string, sha: string) => `site-${commit}-${sha.slice(0, 8)}.tar.gz`;

export type Result = { code: number; out: string };

export function run(file: string, args: string[], env: Record<string, string> = {}): Promise<Result> {
  return new Promise((resolve) => {
    execFile(file, args, { env: { ...process.env, CONFIG: '/dev/null', ...env }, timeout: 60_000 }, (error, stdout, stderr) =>
      resolve({ code: error ? (typeof error.code === 'number' ? error.code : 1) : 0, out: stdout + stderr }));
  });
}

export const script = (name: string) => join(import.meta.dirname, name);

/** 一个网站的全部文件。首页写着版本，引用这一版自己的脚本 */
export function files(n: number, extra: Record<string, string | Buffer> = {}): Record<string, string | Buffer> {
  const html = (name: string) => `<!doctype html><html><head><meta charset="utf-8"></head><body data-version="${n}" data-page="${name}"><script src="/_astro/app.v${n}.js"></script>${'内容'.repeat(400)}</body></html>`;
  return {
    'index.html': html('home'),
    'en/index.html': html('en'),
    'about/index.html': html('about'),
    '404.html': html('404'),
    'en/404.html': html('en-404'),
    'robots.txt': 'User-agent: *\n',
    'sitemap-0.xml': `<?xml version="1.0"?><urlset>${'<url></url>'.repeat(200)}</urlset>`,
    [`_astro/app.v${n}.js`]: `console.log(${n});${'/* 脚本 */'.repeat(200)}`,
    'version.json': JSON.stringify({ commit: commitOf(n) }),
    ...extra,
  };
}

export function writeFiles(dir: string, list: Record<string, string | Buffer>) {
  for (const [name, body] of Object.entries(list)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), body);
  }
}

export async function setup() {
  const dir = mkdtempSync(join(tmpdir(), 'web-site-'));
  const root = join(dir, 'root');
  const served = join(dir, 'served');
  mkdirSync(served);
  const requests: string[] = [];
  /** 发包时怎么出错：cut 发一半断开，slow 等放行再发完 */
  const mode: { package: 'ok' | 'cut' | 'slow'; manifest?: 404 | 503 | 'timeout'; release?: () => void } = { package: 'ok' };

  const server = createServer((request, response) => {
    const name = basename(request.url!);
    requests.push(name);
    if (name === 'latest.json' && mode.manifest) {
      if (mode.manifest === 'timeout') return;
      return void response.writeHead(mode.manifest).end();
    }
    const file = join(served, name);
    if (!existsSync(file)) return void response.writeHead(404).end();
    const body = readFileSync(file);
    response.writeHead(200, { 'content-length': body.length });
    if (!name.endsWith('.gz') || mode.package === 'ok') return void response.end(body);
    response.write(body.subarray(0, body.length / 2), () => {
      if (mode.package === 'cut') response.destroy();
      else mode.release = () => response.end(body.subarray(body.length / 2));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  const env = { ROOT: root, SOURCE: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, LIMIT_RATE: '100m' };
  const manifest = (commit: string, sha: string) => writeFileSync(join(served, 'latest.json'), `${JSON.stringify({ commit, file: packageName(commit, sha), sha256: sha, builtAt: '2026-01-01T00:00:00Z' })}\n`);

  /** 把现成的包放上去，清单里的 SHA256 是对的 */
  const publishBuffer = (n: number, body: Buffer) => {
    const sha = createHash('sha256').update(body).digest('hex');
    const file = join(served, packageName(commitOf(n), sha));
    writeFileSync(file, body);
    manifest(commitOf(n), sha);
    return file;
  };

  return {
    publishBuffer,
    dir, root, served, requests, mode, env, manifest,
    pull: (args: string[] = ['update'], more: Record<string, string> = {}) => run(script('pull.sh'), args, { ...env, ...more }),
    /** 用真的打包脚本发布一版 */
    async publish(n: number, extra: Record<string, string | Buffer> = {}) {
      const dist = mkdtempSync(join(dir, 'dist-'));
      writeFiles(dist, files(n, extra));
      return run(script('pack.sh'), [dist, served]);
    },
    /** 自己用 tar 打一个有问题的包，清单里的 SHA256 是对的 */
    publishRaw(n: number, list: Record<string, string | Buffer>, tar: string[], prepare?: (dist: string) => void) {
      const dist = mkdtempSync(join(dir, 'dist-'));
      writeFiles(dist, list);
      prepare?.(dist);
      const file = join(dir, 'raw.tar.gz');
      execFileSync('tar', ['-C', dist, '-czPf', file, ...tar], { stdio: ['ignore', 'ignore', 'inherit'] });
      publishBuffer(n, readFileSync(file));
    },
    /** 线上现在是哪一版 */
    live: () => (existsSync(join(root, 'www/current')) ? JSON.parse(readFileSync(join(root, 'www/current/site/version.json'), 'utf8')).commit : undefined),
    link: () => readlinkSync(join(root, 'www/current')),
    releases: () => readdirSync(join(root, 'www/releases')).sort(),
    leftovers: () => readdirSync(root).filter((name) => name.startsWith('stage.')),
    lastResult: () => readFileSync(join(root, 'state/last-result'), 'utf8'),
    downloads: () => requests.filter((name) => name.endsWith('.gz')).length,
    close() {
      server.closeAllConnections();
      server.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

export type Site = Awaited<ReturnType<typeof setup>>;
export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function until(check: () => unknown, what: string) {
  for (let i = 0; i < 200; i++) {
    if (check()) return;
    await sleep(50);
  }
  throw new Error(`等不到：${what}`);
}
