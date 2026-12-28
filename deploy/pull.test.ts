// 打包、取包、切换、退回、发布和核对这几个脚本的测试。只用本机的临时文件夹和端口
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chmodSync, existsSync, linkSync, mkdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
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
    assert.deepEqual(site.releases().map((id) => id.split('-').at(-1)![0]), ['3', '4', '5', '6', '7']);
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
    site.manifest(commitOf(2), 'a'.repeat(64));
  });
  fails('没有清单', /读不到 latest\.json/, (site) => rmSync(join(site.served, 'latest.json')));
  fails('清单不是我们的格式', /没有提交号/, (site) => writeFileSync(join(site.served, 'latest.json'), '<html></html>'));
  fails('清单里的文件名和提交号对不上', /对不上/, (site) => writeFileSync(join(site.served, 'latest.json'), JSON.stringify({ commit: commitOf(2), file: '../x.tar.gz', sha256: 'a'.repeat(64) })));
  fails('包在服务器上已经没有了', /下载没有完成/, async (site) => {
    await site.publish(2);
    rmSync(join(site.served, `site-${commitOf(2)}.tar.gz`));
  });
  fails('包里有 ../', /名字不对/, (site) => site.publishRaw(2, { ...files(2), 'evil.txt': 'x' }, ['--transform', 's#^\\./evil#./../../evil#', '.']));
  fails('包里有绝对路径', /名字不对/, (site) => site.publishRaw(2, { ...files(2), 'evil.txt': 'x' }, ['--transform', 's#^\\./evil#/tmp/evil#', '.']));
  fails('包里有软链接', /不是普通文件/, (site) => site.publishRaw(2, files(2), ['.'], (dist) => symlinkSync('/etc/passwd', join(dist, 'passwd.txt'))));
  fails('包里有硬链接', /不是普通文件/, (site) => site.publishRaw(2, files(2), ['.'], (dist) => linkSync(join(dist, 'robots.txt'), join(dist, 'same.txt'))));
  for (const name of ['index.html', 'en/index.html', '404.html', 'version.json']) fails(`缺 ${name}`, new RegExp(`缺少 ${name}`), (site) => site.publishRaw(2, without(name), ['.']));
  fails('包里是别的提交', /version\.json 不是/, (site) => site.publishRaw(2, files(3), ['.']));

  on('磁盘写满', async (site) => {
    ok(await site.publish(1));
    // 在单独的挂载空间里给它一块 2 MB 的盘：装得下第一版，装不下第二版
    const inside = join(site.dir, 'full.sh');
    writeFileSync(inside, `set -e
mkdir -p "$ROOT"; mount -t tmpfs -o size=2m tmpfs "$ROOT"
"${script('pull.sh')}" update
echo READY; read -r _
if "${script('pull.sh')}" update; then echo UPDATED; fi
echo "LIVE $(cat "$ROOT/www/current/site/version.json")"
echo "LEFT $(ls -d "$ROOT"/stage.* 2>/dev/null | wc -l)"
`);
    const wrap = (await run('unshare', ['-rm', 'mount', '-t', 'tmpfs', 'tmpfs', site.served + '/../'])).code === 0 ? ['unshare', '-rm'] : ['sudo', '-n', '-E', 'unshare', '-m'];
    const child = spawn(wrap[0]!, [...wrap.slice(1), 'env', `ROOT=${site.env.ROOT}`, `SOURCE=${site.env.SOURCE}`, 'LIMIT_RATE=100m', 'CONFIG=/dev/null', 'bash', inside]);
    let out = '';
    child.stdout.on('data', (data) => (out += data));
    child.stderr.on('data', (data) => (out += data));
    const done = new Promise((resolve) => child.on('close', resolve));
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

  /** 假的 gh：记下每次调用，uploadFails 里的文件传不上去 */
  const release = async (site: Site, uploadFails = '') => {
    ok(await site.publish(1));
    const bin = join(site.dir, 'bin');
    mkdirSync(bin);
    writeFileSync(join(bin, 'gh'), `#!/bin/bash
echo "$*" >>"${site.dir}/gh.log"
[[ "$*" == *--jq* ]] && printf 'site-old-a.tar.gz\\nsite-old-b.tar.gz\\n'
[[ -n "${uploadFails}" && "$2" == upload && "$*" == *"${uploadFails}"* ]] && exit 1
exit 0
`);
    chmodSync(join(bin, 'gh'), 0o755);
    const result = await run(script('release.sh'), [site.served], { PATH: `${bin}:${process.env.PATH}` });
    return { result, calls: readFileSync(join(site.dir, 'gh.log'), 'utf8').trim().split('\n').map((line) => line.split(' ').slice(1, 4).join(' ').replaceAll(`${site.served}/`, '')) };
  };
  const file = `site-${commitOf(1)}.tar.gz`;

  on('先传包，再改清单，最后才删旧包', async (site) => {
    const { result, calls } = await release(site);
    ok(result);
    assert.deepEqual(calls, ['view site-package --json', `upload site-package ${file}`, 'upload site-package latest.json', 'view site-package --json', 'delete-asset site-package site-old-a.tar.gz', 'delete-asset site-package site-old-b.tar.gz']);
  });

  on('包没传上去，清单和旧包都不动', async (site) => {
    const { result, calls } = await release(site, file);
    assert.notEqual(result.code, 0);
    assert.deepEqual(calls, ['view site-package --json', `upload site-package ${file}`]);
  });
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
