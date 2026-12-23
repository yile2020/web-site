/** 需求表单填好后的内容，和它的三种写法：给人看的文字、备用表单的链接、发到飞书群的消息 */
export type Answers = Record<'who' | 'how' | 'org' | 'what', string>;

export const asText = ({ who, how, org, what }: Answers) =>
  `称呼：${who}\n联系方式：${how}${org ? `\n公司：${org}` : ''}\n\n现在的情况：\n${what}`;

/** 飞书表单按题目名带入内容，题目改名后这里要一起改 */
export function formLink(form: string, { who, how, org, what }: Answers) {
  const query = Object.entries({ 称呼: who, 联系方式: how, 公司: org, 需求: what }).filter(([, value]) => value);
  return `${form}?${query.map(([name, value]) => `prefill_${encodeURIComponent(name)}=${encodeURIComponent(value)}`).join('&')}`;
}

/**
 * 客户填的内容只能放进 plain_text：换成 text 消息或 lark_md，客户就能 @ 所有人、伪装链接。
 * 标题里的「官网需求」是机器人安全设置的关键词，少了它飞书会拒收
 */
export function groupMessage({ who, how, org, what }: Answers, id: string, time: Date) {
  const rows = {
    称呼: who,
    联系方式: how,
    公司: org || '没填',
    需求: `\n${what}`,
    提交时间: time.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false }),
    编号: id,
  };
  return {
    msg_type: 'interactive',
    card: {
      schema: '2.0',
      header: { title: { tag: 'plain_text', content: '官网需求' }, template: 'turquoise' },
      body: { elements: Object.entries(rows).map(([name, value]) => ({ tag: 'div', text: { tag: 'plain_text', content: `${name}：${value}` } })) },
    },
  };
}
