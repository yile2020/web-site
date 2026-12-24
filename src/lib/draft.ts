import { existsSync, readFileSync } from 'node:fs';
import { site } from '../../site.config.ts';

/** 内容文件里写了 draft: true 的页面。站点已经放开收录时，这一页仍然 noindex，也不进 sitemap */
export function isDraft(path: string, target: Pick<typeof site, 'content'> = site): boolean {
  const file = `${target.content}/pages/${path.replaceAll('/', '')}.md`;
  return existsSync(file) && /^draft: true$/m.test(readFileSync(file, 'utf8'));
}
