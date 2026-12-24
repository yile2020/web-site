// 构建全部语言：npm run build。各自独立，语言由 SITE_LANG 传进去，产出放在 site.config.ts 的 outDir。
// 英文放在中文的文件夹里面时要后构建，不然会被中文那次清掉，所以按文件夹从外到里排。
import { spawnSync } from 'node:child_process';
import { sites } from '../site.config.ts';

const order = Object.entries(sites).sort(([, a], [, b]) => a.outDir.length - b.outDir.length);
for (const [lang] of order) {
  console.log(`\n—— ${lang} ——`);
  // --force 清掉内容缓存，换 base 时正文链接才会更新
  const { status } = spawnSync('astro', ['build', '--force'], { stdio: 'inherit', env: { ...process.env, SITE_LANG: lang } });
  if (status !== 0) process.exit(status ?? 1);
}
