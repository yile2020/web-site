// 打包、取包、切换、退回、发布和核对这几个脚本的测试。只用本机的临时文件夹和端口
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { appendFileSync, chmodSync, existsSync, linkSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { gzipSync } from 'node:zlib';
import { commitOf, files, run, script, setup, sleep, until, type Site } from './fixture.ts';

/** 每个测试一套自己的文件夹，结束就删 */
const on = (name: string, body: (site: Site) => Promise<void>) =>
  test(name, async () => {
    const site = await setup();
    try {
      await body(site);
    } finally {
      site.close();
    }
  });

const ok = (result: { code: number; out: string }) => assert.equal(result.code, 0, result.out);

describe('取新版本', { concurrency: 4 }, () => {
  on('已有 C，主清单暂时读不到时不能自动切回备份 B', async (site) => {
    const latest = join(site.served, 'latest.json');
    ok(await site.publish(2));
    ok(await site.pull());
    writeFileSync(join(site.served, 'latest.old.json'), readFileSync(latest));
    ok(await site.publish(3));
    ok(await site.pull());
    const current = readFileSync(latest);
    const snapshot = () => ({
      live: site.live(), link: site.link(), releases: site.releases(), downloads: site.downloads(),
      previous: readFileSync(join(site.root, 'www/current/previous'), 'utf8'),
    });
    const before = snapshot();

    // 只缩短 curl 的等待时间，让真实请求在本机超时
    writeFileSync(join(site.dir, 'curl'), '#!/bin/sh\nPATH=/usr/bin:/bin\nexec curl "$@" --max-time 1\n', { mode: 0o755 });
    for (const fault of [404, '恢复', 404, 404, 503, 'timeout', '截断', '恢复'] as const) {
      if (fault === '恢复' || fault === '截断') {
        delete site.mode.manifest;
        writeFileSync(latest, fault === '截断' ? current.subarray(0, -2) : current);
      } else site.mode.manifest = fault;
      const count = site.requests.length;
      const result = await site.pull(['auto'], { PATH: `${site.dir}:${process.env.PATH}` });
      assert.deepEqual(snapshot(), before, String(fault));
      assert.deepEqual(site.requests.slice(count), ['latest.json']);
      assert.deepEqual(site.leftovers(), []);
      if (fault === '恢复') {
        ok(result);
        assert.match(result.out, /已经是最新/);
      } else {
        assert.notEqual(result.code, 0);
        assert.match(site.lastResult(), /失败：.*latest\.json/);
        if (fault === 'timeout') assert.match(site.lastResult(), /curl 28/);
        if (typeof fault === 'number') assert.match(site.lastResult(), new RegExp(`HTTP ${fault}`));
      }
    }
    ok(await site.publish(4));
    ok(await site.pull(['auto']));
    assert.equal(site.live(), commitOf(4));
    ok(await site.pull(['rollback']));
    assert.equal(site.live(), commitOf(3));
    ok(await site.pull(['rollback']));
    assert.equal(site.live(), commitOf(2));
    site.mode.manifest = 404;
    const requests = site.requests.length;
    ok(await site.pull(['auto']));
    assert.equal(site.requests.length, requests);
    assert.equal(site.live(), commitOf(2));
    assert.notEqual((await site.pull(['resume'])).code, 0);
    assert.equal(site.live(), commitOf(2));
    delete site.mode.manifest;
    ok(await site.pull(['auto']));
    assert.equal(site.live(), commitOf(4));
  });

  on('首次安装只在主清单缺失时读备份，备份和包都要通过校验', async (site) => {
    ok(await site.publish(1));
    const latest = join(site.served, 'latest.json');
    const backup = join(site.served, 'latest.old.json');
    const manifest = readFileSync(latest);
    const file = join(site.served, JSON.parse(manifest.toString()).file);
    const content = readFileSync(file);
    writeFileSync(backup, manifest);
    const reject = async (reason: RegExp) => {
      const result = await site.pull();
      assert.notEqual(result.code, 0);
      assert.match(result.out, reason);
      assert.equal(site.live(), undefined);
      assert.deepEqual(site.releases(), []);
      assert.deepEqual(site.leftovers(), []);
    };
    site.mode.manifest = 503;
    await reject(/读不到 latest\.json/);
    assert.deepEqual(site.requests, ['latest.json']);
    site.mode.manifest = 404;
    writeFileSync(backup, manifest.subarray(0, -2));
    await reject(/不完整/);
    writeFileSync(backup, manifest);
    appendFileSync(file, 'x');
    await reject(/SHA256/);
    rmSync(file);
    await reject(/下载没有完成/);
    writeFileSync(file, content);
    ok(await site.pull());
    assert.equal(site.live(), commitOf(1));
  });

  on('第一次运行后网站可用，再运行一次不下载也不切换', async (site) => {
    ok(await site.publish(1));
    ok(await site.pull());
    assert.equal(site.live(), commitOf(1));
    assert.deepEqual(site.leftovers(), []);
    const link = site.link();
    const again = await site.pull();
    ok(again);
    assert.match(again.out, /已经是最新/);
    assert.equal(site.downloads(), 1);
    assert.equal(site.link(), link);
  });

  on('同一个提交重新发布、内容变了，也会换上', async (site) => {
    ok(await site.publish(1));
    ok(await site.pull());
    ok(await site.publish(1, { 'contact/index.html': '改了仓库变量' }));
    ok(await site.pull());
    assert.equal(readFileSync(join(site.root, 'www/current/site/contact/index.html'), 'utf8'), '改了仓库变量');
  });

  on('大小没变的文件换版本后修改时间不同，浏览器不会一直用旧的', async (site) => {
    ok(await site.publish(1));
    ok(await site.pull());
    const file = join(site.root, 'www/current/site/version.json');
    const before = Math.floor(statSync(file).mtimeMs / 1000);
    await sleep(1100);
    ok(await site.publish(2));
    ok(await site.pull());
    assert.notEqual(Math.floor(statSync(file).mtimeMs / 1000), before);
  });

  on('只留最近 5 版', async (site) => {
    for (let n = 1; n <= 7; n++) {
      ok(await site.publish(n));
      ok(await site.pull());
    }
    assert.deepEqual(site.releases().map((id) => id.split('-').at(-1)![0]).sort(), ['3', '4', '5', '6', '7']);
    assert.equal(site.live(), commitOf(7));
  });

  on('同一时间只有一个在跑；被强行杀掉的，下次收拾干净', async (site) => {
    ok(await site.publish(1));
    site.mode.package = 'slow';
    const first = spawn(script('pull.sh'), ['update'], { env: { ...process.env, CONFIG: '/dev/null', ...site.env }, detached: true, stdio: 'ignore' });
    await until(() => site.mode.release, '开始下载');
    const second = await site.pull();
    assert.notEqual(second.code, 0);
    assert.match(second.out, /另一个更新正在进行/);
    process.kill(-first.pid!, 'SIGKILL');
    await until(() => first.signalCode, '被杀掉');
    assert.equal(site.leftovers().length, 1);
    assert.equal(site.live(), undefined);
    site.mode.package = 'ok';
    ok(await site.pull());
    assert.deepEqual(site.leftovers(), []);
    assert.equal(site.live(), commitOf(1));
  });

  on('安静时段里定时任务不动，手动运行照常；跨零点也认得', async (site) => {
    ok(await site.publish(1));
    const bin = join(site.dir, 'bin');
    mkdirSync(bin);
    const at = async (time: string, quiet: string, command = 'auto') => {
      writeFileSync(join(bin, 'date'), `#!/bin/sh\n[ "$1" = +%H%M ] && echo ${time} || exec /usr/bin/date "$@"\n`);
      chmodSync(join(bin, 'date'), 0o755);
      return site.pull([command], { QUIET: quiet, PATH: `${bin}:${process.env.PATH}` });
    };
    for (const [time, quiet] of [['0100', '01:00-02:00'], ['0159', '01:00-02:00'], ['2350', '23:30-00:30'], ['0010', '23:30-00:30']] as const) {
      assert.match((await at(time, quiet)).out, /安静时段/, `${time} ${quiet}`);
    }
    assert.equal(site.live(), undefined);
    assert.equal(site.requests.length, 0);
    assert.notEqual((await at('0100', '1点到2点')).code, 0);
    ok(await at('0130', '01:00-02:00', 'update'));
    assert.equal(site.live(), commitOf(1));
    for (const [time, quiet] of [['0200', '01:00-02:00'], ['0859', '23:30-00:30']] as const) assert.match((await at(time, quiet)).out, /已经是最新/, `${time} ${quiet}`);
  });
});

describe('失败时线上保持原来的版本', { concurrency: 4 }, () => {
  const packageOf = (site: Site, n: number) => join(site.served, readdirSync(site.served).find((name) => name.startsWith(`site-${commitOf(n)}`))!);
  const fails = (name: string, reason: RegExp, breakIt: (site: Site) => unknown) =>
    on(name, async (site) => {
      ok(await site.publish(1));
      ok(await site.pull());
      const before = [site.link(), site.releases()];
      await breakIt(site);
      const result = await site.pull();
      assert.notEqual(result.code, 0, result.out);
      assert.match(result.out, reason);
      assert.match(site.lastResult(), reason);
      assert.deepEqual([site.link(), site.releases()], before);
      assert.equal(site.live(), commitOf(1));
      assert.deepEqual(site.leftovers(), []);
    });
  const without = (name: string) => {
    const list = files(2);
    delete list[name];
    return list;
  };

  fails('下载中断', /下载没有完成/, async (site) => {
    await site.publish(2);
    site.mode.package = 'cut';
  });
  fails('SHA256 不对', /SHA256/, async (site) => {
    await site.publish(2);
    appendFileSync(packageOf(site, 2), 'x');
  });
  fails('没有清单', /读不到 latest\.json/, (site) => rmSync(join(site.served, 'latest.json')));
  fails('清单不是我们的格式', /没有提交号/, (site) => writeFileSync(join(site.served, 'latest.json'), '<html></html>'));
  fails('清单里的文件名对不上', /对不上/, (site) => writeFileSync(join(site.served, 'latest.json'), JSON.stringify({ commit: commitOf(2), file: '../x.tar.gz', sha256: 'a'.repeat(64) })));
  fails('清单截断在 SHA256 之后也不能生效', /不完整/, async (site) => {
    ok(await site.publish(2));
    const path = join(site.served, 'latest.json');
    writeFileSync(path, readFileSync(path, 'utf8').split(',"builtAt"')[0]!);
  });
  fails('包在服务器上已经没有了', /下载没有完成/, async (site) => {
    await site.publish(2);
    rmSync(packageOf(site, 2));
  });
  fails('包里有 ../', /名字不对/, (site) => site.publishRaw(2, { ...files(2), 'evil.txt': 'x' }, ['--transform', 's#^\\./evil#./../../evil#', '.']));
  fails('包里有绝对路径', /名字不对/, (site) => site.publishRaw(2, { ...files(2), 'evil.txt': 'x' }, ['--transform', 's#^\\./evil#/tmp/evil#', '.']));
  fails('包里有软链接', /不是普通文件/, (site) => site.publishRaw(2, files(2), ['.'], (dist) => symlinkSync('/etc/passwd', join(dist, 'passwd.txt'))));
  fails('包里有硬链接', /不是普通文件/, (site) => site.publishRaw(2, files(2), ['.'], (dist) => linkSync(join(dist, 'robots.txt'), join(dist, 'same.txt'))));
  for (const name of ['index.html', 'en/index.html', '404.html', 'version.json']) fails(`缺 ${name}`, new RegExp(`缺少 ${name}`), (site) => site.publishRaw(2, without(name), ['.']));
  fails('包里是别的提交', /version\.json 不是/, (site) => site.publishRaw(2, files(3), ['.']));

  fails('很小的包列出极长的清单', /清单太大/, (site) => {
    // 6 万个空文件，名字很长：压缩后不到 1 MB，清单有十几 MB
    const block = Buffer.alloc(512);
    const headers = Buffer.concat(Array.from({ length: 60_000 }, (_, i) => {
      block.fill(0);
      block.write(`./${'a'.repeat(80)}${i}`, 0);
      for (const [at, value] of [[100, '0000644'], [108, '0000000'], [116, '0000000'], [124, '00000000000'], [136, '00000000000'], [148, '        '], [156, '0'], [257, 'ustar'], [263, '00']] as const) block.write(value, at);
      block.write(`${block.reduce((sum, byte) => sum + byte, 0).toString(8).padStart(6, '0')}`, 148);
      block[154] = 0;
      return Buffer.from(block);
    }));
    const file = site.publishBuffer(2, gzipSync(Buffer.concat([headers, Buffer.alloc(1024)])));
    assert.ok(statSync(file).size < 2_000_000);
  });

  on('磁盘写满', async (site) => {
    ok(await site.publish(9));
    // 在单独的挂载空间里给它一块 2 MB 的盘：装得下第一版，装不下第二版
    const inside = join(site.dir, 'full.sh');
    writeFileSync(inside, `set -e
mkdir -p "$ROOT"; mount -t tmpfs -o size=2m tmpfs "$ROOT"
"${script('pull.sh')}" update
echo FIRST; read -r _
"${script('pull.sh')}" update
echo READY; read -r _
if "${script('pull.sh')}" update; then echo UPDATED; fi
echo "LIVE $(cat "$ROOT/www/current/site/version.json")"
# 盘满着也能退回，而且不留下别的东西
dd if=/dev/zero of="$ROOT/fill" bs=4k 2>/dev/null || true
if "${script('pull.sh')}" rollback; then echo ROLLED; fi
echo "BACK $(cat "$ROOT/www/current/site/version.json")"
echo "LEFT $(ls -d "$ROOT"/stage.* 2>/dev/null | wc -l)"
`);
    const wrap = (await run('unshare', ['-rm', 'mount', '-t', 'tmpfs', 'tmpfs', site.served + '/../'])).code === 0 ? ['unshare', '-rm'] : ['sudo', '-n', '-E', 'unshare', '-m'];
    const child = spawn(wrap[0]!, [...wrap.slice(1), 'env', `ROOT=${site.env.ROOT}`, `SOURCE=${site.env.SOURCE}`, 'LIMIT_RATE=100m', 'CONFIG=/dev/null', 'bash', inside]);
    let out = '';
    child.stdout.on('data', (data) => (out += data));
    child.stderr.on('data', (data) => (out += data));
    const done = new Promise((resolve) => child.on('close', resolve));
    await Promise.race([until(() => out.includes('FIRST'), '退回用的版本装好'), done]);
    assert.match(out, /FIRST/, out);
    ok(await site.publish(1));
    child.stdin.write('\n');
    await Promise.race([until(() => out.includes('READY'), '第一版装好'), done]);
    assert.match(out, /READY/, out);
    // 压不小的内容：包本身放得下，解开就满了
    const { randomBytes } = await import('node:crypto');
    ok(await site.publish(2, { 'big.bin': randomBytes(1_300_000) }));
    child.stdin.end('\n');
    await done;
    assert.match(out, /No space left/i);
    assert.match(out, /失败：/);
    assert.doesNotMatch(out, /UPDATED/);
    assert.match(out, new RegExp(`LIVE .*${commitOf(1)}`));
    assert.match(out, /ROLLED/);
    assert.match(out, new RegExp(`BACK .*${commitOf(9)}`));
    assert.match(out, /LEFT 0/);
  });
});

describe('退回', { concurrency: 4 }, () => {
  const three = async (site: Site) => {
    for (const n of [1, 2, 3]) {
      ok(await site.publish(n));
      ok(await site.pull());
    }
  };

  on('同秒发布且提交号逆序，按生效顺序保留和退回', async (site) => {
    const date = join(site.dir, 'date');
    writeFileSync(date, '#!/bin/sh\nif [ "$1" = -u ]; then echo 20260101-000000; else exec /usr/bin/date "$@"; fi\n', { mode: 0o755 });
    for (const n of [9, 8, 7, 6, 5, 4]) {
      ok(await site.publish(n));
      ok(await site.pull(['update'], { PATH: `${site.dir}:${process.env.PATH}` }));
    }
    assert.equal(site.releases().length, 5);
    for (const n of [5, 6, 7, 8]) {
      ok(await site.pull(['rollback']));
      assert.equal(site.live(), commitOf(n));
    }
    assert.notEqual((await site.pull(['rollback'])).code, 0);
  });

  on('退回 A 后恢复到 C，再退回仍是 A，不会启用 B', async (site) => {
    for (const n of [1, 2]) {
      ok(await site.publish(n));
      ok(await site.pull());
    }
    ok(await site.pull(['rollback']));
    ok(await site.publish(3));
    ok(await site.pull(['auto']));
    assert.equal(site.live(), commitOf(1));
    ok(await site.pull(['resume']));
    assert.equal(site.live(), commitOf(3));
    ok(await site.pull(['rollback']));
    assert.equal(site.live(), commitOf(1));
    assert.notEqual((await site.pull(['rollback'])).code, 0);
  });

  on('切换记录写不下或切换失败，重试只记录真正生效的版本', async (site) => {
    await three(site);
    ok(await site.publish(4));
    const before = site.releases();
    // 在解包后占住记录路径，让写入失败；再单独拦住切换 current 的改名
    const bin = join(site.dir, 'bin');
    mkdirSync(bin);
    const env = { PATH: `${bin}:${process.env.PATH}` };
    for (const [command, body, reason] of [
      ['chmod', 'chmod "$@" && mkdir "$3/../previous"', /写不下切换记录/],
      ['mv', 'case "$3" in */current) exit 1;; esac; exec mv "$@"', /切换失败/],
    ] as const) {
      const stub = join(bin, command);
      writeFileSync(stub, `#!/bin/sh\nPATH=/usr/bin:/bin\n${body}\n`, { mode: 0o755 });
      const failed = await site.pull(['update'], env);
      rmSync(stub);
      assert.notEqual(failed.code, 0);
      assert.match(failed.out, reason);
      assert.deepEqual(site.releases(), before);
      assert.equal(site.live(), commitOf(3));
      assert.deepEqual(site.leftovers(), []);
    }
    ok(await site.pull());
    ok(await site.pull(['rollback']));
    assert.equal(site.live(), commitOf(3));
    ok(await site.pull(['rollback']));
    assert.equal(site.live(), commitOf(2));
  });

  on('马上生效，定时任务不会换回去；恢复后换到最新，不重新下载', async (site) => {
    await three(site);
    ok(await site.pull(['rollback']));
    assert.equal(site.live(), commitOf(2));
    ok(await site.publish(4));
    assert.match((await site.pull(['auto'])).out, /不自动更新/);
    assert.equal(site.live(), commitOf(2));
    assert.match((await site.pull(['status'])).out, /已停住/);
    // 再退一次，退到更早的
    ok(await site.pull(['rollback']));
    assert.equal(site.live(), commitOf(1));
    const none = await site.pull(['rollback']);
    assert.notEqual(none.code, 0);
    assert.equal(site.live(), commitOf(1));
    ok(await site.pull(['resume']));
    assert.equal(site.live(), commitOf(4));
    assert.equal(site.downloads(), 4);
    // 恢复到留着的那一版，用本机的
    ok(await site.pull(['rollback']));
    ok(await site.pull(['resume']));
    assert.equal(site.live(), commitOf(4));
    assert.equal(site.downloads(), 4);
  });

  on('可以指定退到哪一版；写错了不动', async (site) => {
    await three(site);
    assert.notEqual((await site.pull(['rollback', 'ffff'])).code, 0);
    assert.equal(site.live(), commitOf(3));
    assert.equal(existsSync(join(site.root, 'state/hold')), false);
    ok(await site.pull(['rollback', '1111111']));
    assert.equal(site.live(), commitOf(1));
  });

  on('退回没成功时，不会悄悄停住自动更新', async (site) => {
    await three(site);
    for (const locked of ['www', 'state']) {
      chmodSync(join(site.root, locked), 0o555);
      const result = await site.pull(['rollback']);
      chmodSync(join(site.root, locked), 0o755);
      assert.notEqual(result.code, 0, locked);
      assert.equal(site.live(), commitOf(3));
      assert.equal(existsSync(join(site.root, 'state/hold')), false, locked);
    }
    ok(await site.publish(4));
    ok(await site.pull(['auto']));
    assert.equal(site.live(), commitOf(4));
  });

  on('正在下载新版本时退回，不用等，下载完也不会换上', async (site) => {
    await three(site);
    ok(await site.publish(4));
    site.mode.package = 'slow';
    const updating = site.pull();
    await until(() => site.mode.release, '开始下载');
    ok(await site.pull(['rollback']));
    assert.equal(site.live(), commitOf(2));
    site.mode.release!();
    ok(await updating);
    assert.equal(site.live(), commitOf(2));
    assert.deepEqual(site.leftovers(), []);
  });
});

describe('打包和发布', { concurrency: 4 }, () => {
  on('内容一样，包就一样；服务器会拒收的，打包时就报错', async (site) => {
    ok(await site.publish(1));
    const first = JSON.parse(readFileSync(join(site.served, 'latest.json'), 'utf8'));
    assert.equal(first.commit, commitOf(1));
    await sleep(1100);
    ok(await site.publish(1));
    assert.equal(JSON.parse(readFileSync(join(site.served, 'latest.json'), 'utf8')).sha256, first.sha256);
    assert.notEqual((await site.publish(2, { '有 空格.txt': 'x' })).code, 0);
    assert.notEqual((await site.publish(2, { 'index.html': '' })).code, 0);
  });

  type Asset = { id: number; name: string; from: string; digest: string };

  const available = (assets: Asset[], name = 'latest.json') => {
    const manifest = assets.find((asset) => asset.name === name);
    if (!manifest) return;
    const { file, sha256, commit } = JSON.parse(manifest.from);
    return assets.some((a) => a.name === file && a.digest === `sha256:${sha256}`) ? commit : undefined;
  };

  /**
   * 假的 gh，像真的一样：--clobber 先删掉同名的再传，传失败时旧的已经没了。fails 是要失败的那次调用。
   * 真的 gh 没有本地状态文件；这里只有改了东西才写，先写临时文件再改名。上一个 gh 没结束就调用下一个，直接报错。
   */
  const release = async (site: Site, fails = '') => {
    const bin = join(site.dir, 'bin');
    const stateFile = join(site.dir, 'assets.json');
    mkdirSync(bin, { recursive: true });
    writeFileSync(join(bin, 'gh'), `#!/usr/bin/env node
const { readFileSync, writeFileSync, existsSync, renameSync, rmSync } = require('node:fs');
const args = process.argv.slice(2), line = args.join(' '), fails = ${JSON.stringify(fails)};
const file = ${JSON.stringify(stateFile)}, busy = file + '.busy';
try { writeFileSync(busy, '', { flag: 'wx' }); } catch { console.error('上一个 gh 还没结束'); process.exit(1); }
process.on('exit', () => rmSync(busy));
let state = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
const done = (code) => { writeFileSync(file + '.tmp', JSON.stringify(state)); renameSync(file + '.tmp', file); process.exit(code); };
const broken = fails && line.includes(fails);
if (line.startsWith('release view') && !state) process.exit(1);
if (line.startsWith('release create')) { state = []; done(0); }
if (line.startsWith('release upload')) {
  const name = args[3].split('/').pop();
  state = state.filter((asset) => asset.name !== name);
  const content = readFileSync(args[3]);
  const digest = 'sha256:' + require('node:crypto').createHash('sha256').update(content).digest('hex');
  const from = fails === 'truncate' && name === 'latest.next.json' ? content.toString().slice(0, -2) : content.toString().slice(0, 400);
  if (!broken) state.push({ id: Math.max(0, ...state.map((asset) => asset.id)) + 1, name, digest, from });
  done(broken ? 1 : 0);
}
if (line.startsWith('release delete-asset')) { if (broken) done(1); state = state.filter((asset) => asset.name !== args[3]); done(0); }
if (line.startsWith('release view') && line.includes('--jq')) {
  const packages = state.filter((asset) => /^site-/.test(asset.name)).sort((a, b) => b.id - a.id);
  for (const asset of packages) console.log(asset.name);
  // 列完晚一点才结束，边列边删就一定会撞上
  if (packages.length > 5) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300);
  process.exit(0);
}
const id = Number(/assets\\/(\\d+)/.exec(line)?.[1]);
if (line.startsWith('api -X PATCH')) {
  if (fails === 'interrupt' && line.includes('name=latest.json')) {
    process.kill(process.ppid, 'SIGKILL');
    process.exit(1);
  }
  if (broken) process.exit(1);
  const name = /name=(\\S+)/.exec(line)[1];
  if (state.some((asset) => asset.name === name)) process.exit(1);
  state.find((asset) => asset.id === id).name = name; done(0);
}
if (line.startsWith('api -X DELETE')) { state = state.filter((asset) => asset.id !== id); done(0); }
if (line.includes('application/octet-stream')) { console.log(state.find((asset) => asset.id === id).from); process.exit(0); }
if (line.startsWith('api')) { const name = /name == "(.*?)"/.exec(line)[1]; const found = state.find((asset) => asset.name === name); if (found) console.log(line.endsWith('.digest') ? found.digest : found.id); }
process.exit(0);
`);
    chmodSync(join(bin, 'gh'), 0o755);
    const result = await run(script('release.sh'), [site.served], { PATH: `${bin}:${process.env.PATH}`, GH_REPO: 'o/r' });
    const assets: Asset[] = JSON.parse(readFileSync(stateFile, 'utf8'));
    return { result, assets, available: available(assets) };
  };

  on('换清单时进程中断，旧清单仍能取包，重试失败也不丢备份', async (site) => {
    ok(await site.publish(1));
    ok((await release(site)).result);
    ok(await site.publish(2));
    const interrupted = await release(site, 'interrupt');
    assert.notEqual(interrupted.result.code, 0);
    assert.equal(interrupted.available, undefined);
    assert.equal(available(interrupted.assets, 'latest.old.json'), commitOf(1));
    const latest = join(site.served, 'latest.json');
    const next = readFileSync(latest);
    const previous = interrupted.assets.find((a) => a.name === 'latest.old.json')!;
    writeFileSync(join(site.served, previous.name), previous.from);
    rmSync(latest);
    ok(await site.pull());
    assert.equal(site.live(), commitOf(1));
    const link = site.link();
    const count = site.requests.length;
    assert.notEqual((await site.pull(['auto'])).code, 0);
    assert.deepEqual(site.requests.slice(count), ['latest.json']);
    assert.equal(site.link(), link);
    writeFileSync(latest, next);
    const failed = await release(site, 'name=latest.json');
    assert.notEqual(failed.result.code, 0);
    assert.ok(failed.assets.some((a) => a.name === previous.name && a.from === previous.from));
    const retry = await release(site);
    ok(retry.result);
    assert.equal(retry.available, commitOf(2));
    assert.deepEqual(JSON.parse(retry.assets.find((a) => a.name === 'latest.json')!.from), JSON.parse(next.toString()));
    ok(await site.pull());
    assert.equal(site.live(), commitOf(2));
    const again = await release(site);
    ok(again.result);
    assert.ok(again.assets.some((a) => a.name === previous.name && a.from === previous.from));
    assert.equal(again.available, commitOf(2));
  });

  on('多次传包后清单失败，清理不能删掉上一份清单的包', async (site) => {
    ok(await site.publish(1));
    ok((await release(site)).result);
    for (let n = 2; n <= 6; n++) {
      ok(await site.publish(n));
      const failed = await release(site, 'truncate');
      assert.notEqual(failed.result.code, 0);
      assert.equal(failed.available, commitOf(1));
      assert.doesNotMatch(failed.result.out, /已发布/);
    }
    ok(await site.publish(7));
    const published = await release(site);
    ok(published.result);
    assert.equal(published.available, commitOf(7));
    assert.equal(available(published.assets, 'latest.old.json'), commitOf(1));
    assert.equal(published.assets.filter((a) => a.name.startsWith('site-')).length, 5);
  });

  on('旧包清理失败仍算已发布，给出警告，重试可清理', async (site) => {
    for (let n = 1; n <= 5; n++) {
      ok(await site.publish(n));
      ok((await release(site)).result);
    }
    ok(await site.publish(6));
    const failed = await release(site, 'release delete-asset');
    assert.equal(failed.available, commitOf(6));
    ok(failed.result);
    assert.match(failed.result.out, /::warning::/);
    assert.equal(failed.assets.filter((a) => a.name.startsWith('site-')).length, 6);
    const check = () => run(script('live-check.sh'), [site.env.SOURCE, commitOf(6)], { LIVE_CHECK_TIMEOUT: '0' });
    writeFileSync(join(site.served, 'version.json'), files(5)['version.json']!);
    assert.equal((await check()).code, 1);
    writeFileSync(join(site.served, 'version.json'), files(6)['version.json']!);
    ok(await check());
    const again = await release(site);
    ok(again.result);
    assert.equal(again.assets.filter((a) => a.name.startsWith('site-')).length, 5);
  });

  on('发布以后清单指着新包，只留 5 个包；重复发布同一份也行', async (site) => {
    for (let n = 1; n <= 7; n++) {
      ok(await site.publish(n));
      const { result, available } = await release(site);
      ok(result);
      assert.equal(available, commitOf(n));
    }
    const { result, assets, available } = await release(site);
    ok(result);
    assert.equal(available, commitOf(7));
    assert.deepEqual(assets.filter(({ name }) => name.startsWith('site-')).map(({ name }) => name[5]).sort(), ['3', '4', '5', '6', '7']);
    assert.deepEqual(assets.map(({ name }) => name).filter((name) => name.startsWith('latest')).sort(), ['latest.json', 'latest.old.json']);
  });

  for (const [name, fails] of [['包没传上去', 'upload site-package SERVED/site-'], ['新清单没传上去', 'latest.next.json --clobber'], ['清单换到一半失败', 'PATCH repos/o/r/releases/assets/4']] as const) {
    on(`${name}：服务器还能取到上一版，再发布一次就好`, async (site) => {
      ok(await site.publish(1));
      ok((await release(site)).result);
      // 同一个提交改了仓库变量再发布，也不能碰坏已有的包
      ok(await site.publish(1, { 'contact/index.html': '改了仓库变量' }));
      const failed = await release(site, fails.replace('SERVED', site.served));
      assert.notEqual(failed.result.code, 0, failed.result.out);
      assert.equal(failed.available, commitOf(1));
      const again = await release(site);
      ok(again.result);
      assert.match(again.assets.find((asset) => asset.name === 'latest.json')!.from, new RegExp(JSON.parse(readFileSync(join(site.served, 'latest.json'), 'utf8')).sha256));
    });
  }
});

describe('发布后核对', { concurrency: 4 }, () => {
  const check = (url: string, n: number) => run(script('live-check.sh'), [url, commitOf(n)], { LIVE_CHECK_TIMEOUT: '1', LIVE_CHECK_INTERVAL: '1' });

  on('没有配置地址就跳过；版本一致通过；不一致、打不开都失败', async (site) => {
    assert.match((await check('', 1)).out, /跳过/);
    ok(await check('', 1));
    writeFileSync(join(site.served, 'version.json'), files(1)['version.json']!);
    ok(await check(`${site.env.SOURCE}/`, 1));
    const old = await check(site.env.SOURCE, 2);
    assert.equal(old.code, 1);
    assert.match(old.out, /线上还不是/);
    rmSync(join(site.served, 'version.json'));
    assert.equal((await check(site.env.SOURCE, 1)).code, 1);
  });
});
