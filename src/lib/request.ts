import { message, type FieldName, type Source } from '#data/contact';

/** 需求表单填好后的内容，和它的几种写法：给人看的文字、备用表单的链接、写好的邮件、发到飞书群的消息 */
export type Answers = Partial<Record<FieldName, string>> & { who: string; how: string; what: string; from?: Source };

const { names, colon } = message;

/** 网址里的 from 只认 message.sources 里有的值，别的一律当没有。之后只用固定的说法，网址里的原文不进页面和消息 */
export function sourceOf(search: string) {
  const from = new URLSearchParams(search).get('from');
  return from && Object.hasOwn(message.sources, from) ? (from as Source) : undefined;
}

const sourceLine = (from: Source) => `${names.source}${colon}${message.sources[from]}`;

export const asText = ({ who, how, org, place, what, from }: Answers) =>
  `${from ? `${sourceLine(from)}\n` : ''}${names.who}${colon}${who}\n${names.how}${colon}${how}${org ? `\n${names.org}${colon}${org}` : ''}${place ? `\n${names.place}${colon}${place}` : ''}\n\n${message.what}${colon.trim()}\n${what}`;

/** 飞书表单按题目名带入内容，题目改名后 data/contact.ts 里的 names 要一起改。表单没有「来源」这一题，写在需求最前面 */
export function formLink(form: string, { who, how, org, what, from }: Answers) {
  const query = Object.entries({ [names.who]: who, [names.how]: how, [names.org]: org, [names.what]: from ? `${sourceLine(from)}\n${what}` : what }).filter(([, value]) => value);
  return `${form}?${query.map(([name, value]) => `prefill_${encodeURIComponent(name)}=${encodeURIComponent(value!)}`).join('&')}`;
}

/** 打开访客自己的邮箱，内容已经写好 */
export const mailLink = (email: string, answers: Answers) =>
  `mailto:${email}?subject=${encodeURIComponent(message.subject)}&body=${encodeURIComponent(asText(answers).replaceAll('\n', '\r\n'))}`;

/**
 * 客户填的内容只能放进 plain_text：换成 text 消息或 lark_md，客户就能 @ 所有人、伪装链接。
 * 标题里的「官网需求」是机器人安全设置的关键词，少了它飞书会拒收
 */
export function groupMessage({ who, how, org, place, what, from }: Answers, id: string, time: Date) {
  const rows = [
    ...(from ? [[names.source, message.sources[from]]] : []),
    [names.who, who],
    [names.how, how],
    [names.org, org || message.empty],
    ...(message.place ? [[names.place, place || message.empty]] : []),
    [names.what, `\n${what}`],
    [names.time, time.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })],
    [names.id, id],
  ];
  return {
    msg_type: 'interactive',
    card: {
      schema: '2.0',
      header: { title: { tag: 'plain_text', content: message.title }, template: 'turquoise' },
      body: { elements: rows.map(([name, value]) => ({ tag: 'div', text: { tag: 'plain_text', content: `${name}${colon}${value}` } })) },
    },
  };
}
