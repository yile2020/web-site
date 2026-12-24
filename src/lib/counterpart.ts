import { existsSync } from 'node:fs';
import { other } from '../../site.config.ts';
import { absoluteUrl } from './url.ts';

/** 栏目里的一页对应哪个内容文件。项目栏目有两种：开源项目和案例 */
const files: Record<string, string[]> = { projects: ['projects/*.md', 'cases/*.yaml'] };

/** 同一页在另一种语言里的完整地址；那边没有这一页时是 null。栏目页和单页两种语言都有，栏目里的看有没有内容文件 */
export function counterpart(path: string | undefined): string | null {
  if (!path) return null;
  const [section, id] = path.split('/').filter(Boolean);
  if (id && !(files[section!] ?? [`${section}/*.md`]).some((file) => existsSync(`${other.content}/${file.replace('*', id)}`))) return null;
  return absoluteUrl(path, other);
}

/** 语言切换去哪里：有对应页就去对应页，没有就去首页 */
export const switchUrl = (path: string | undefined) => counterpart(path) ?? absoluteUrl('/', other);
