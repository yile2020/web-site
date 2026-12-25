/** 测试用的几样。同一批测试中文、英文各跑一遍，见 package.json 的 test */
import { style } from '#data/ontology-shell';

export const en = style.clock !== 'zh-CN';
/** 画出来的字，去掉标签 */
export const text = (html: string) => html.replace(/<[^>]*>/g, ' ');
/** 再去掉空白，用来找一整句 */
export const flat = (html: string) => text(html).replace(/&nbsp;|\s/g, '');
/** 这几个数当钱写出来的样子：中文是「8 元」，英文是「$8」「$2.10」 */
export const money = (...amounts: number[]) => {
  const any = amounts.map((n) => String(n).replace('.', '\\.')).join('|');
  return en ? new RegExp(`\\$\\s*(${any})(?![1-9]|\\.\\d)`) : new RegExp(`(?<![\\d.])(${any})\\s*元`);
};
