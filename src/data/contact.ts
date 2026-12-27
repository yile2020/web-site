/** 联系页和需求表单的文字。表单发到哪里见 components/ContactForm.astro */
import type { IconName } from '../lib/icons';

export const contactPage = {
  /** 大标题分两行，第二行有颜色 */
  h1: ['说说现在怎么做，', '我们来看怎么改'],
  points: [
    { icon: 'chat', text: '没想清楚也能聊' },
    { icon: 'check', text: '不合适会直接说' },
    { icon: 'box', text: 'AI、软件、集成、数据都能做' },
  ] as { icon: IconName; text: string }[],
  direct: '直接联系',
  hint: '着急的话，直接打电话。',
  qr: { alt: '企业微信二维码', text: ['用微信扫一下，', '加我们的企业微信。'] },
  next: '发来以后会怎样',
  steps: [
    { title: '先问几个问题', text: '谁在用、一天多少次、出错了怎么办。' },
    { title: '判断值不值得做', text: '现成产品更合适的，会告诉你去买。' },
    { title: '写清范围和验收', text: '做什么、不做什么、怎么算做完，写下来再动手。' },
  ],
};

/** 网址里 from 认得的值 */
export type Source = 'fra-demo' | 'ontology';

/** 表单的一项。name 是固定的几个：who 称呼，how 联系方式或邮箱，org 公司，place 国家或地区，what 需求 */
export type FieldName = 'who' | 'how' | 'org' | 'place' | 'what';
export interface Field {
  name: FieldName;
  label: string;
  /** 没填时的提示；不写就是选填 */
  error?: string;
  /** 邮箱格式不对时的提示，写了就按邮箱来查 */
  invalid?: string;
  max: number;
  placeholder?: string;
  autocomplete?: 'name' | 'email' | 'organization' | 'country-name';
}

export const formText = {
  title: '写下你的需求',
  optional: '选填',
  /** 从业务本体登录页过来（网址带 from=ontology）时：换掉标题，下面加一句说明，需求那一栏先填好 */
  trial: { title: '申请体验完整功能', text: '看和提问，直接用登录页的体验账号就行。想试催开票、改业务定义，留下联系方式，我们发完整账号。', what: '想试业务本体的完整功能。' },
  /** 一行一组，一组两项的在电脑上并排 */
  rows: [
    [
      { name: 'who', label: '怎么称呼', error: '写一下怎么称呼你', max: 50, placeholder: '例如：陈先生', autocomplete: 'name' },
      { name: 'how', label: '怎么联系你', error: '留一个能找到你的方式', max: 100, placeholder: '手机、微信或邮箱' },
    ],
    [{ name: 'what', label: '现在怎么做，哪里费时间', error: '简单说一句就行', max: 1500, placeholder: '例如：每天收到上百张送货单，两个人对着照片往系统里敲，敲错了月底才查出来。想在年后用上新办法。' }],
    [{ name: 'org', label: '公司名称', max: 100, autocomplete: 'organization' }],
  ] as Field[][],
  agree: { direct: '同意宇宙启航用这些信息联系我、了解这次的需求。', other: '同意宇宙启航用这些信息联系我、了解这次的需求，存在飞书里。', link: ['详见', '隐私政策'], error: '同意后才能提交' },
  trap: '网站',
  secret: '请先不要发合同、客户名单、账号密码、身份证号和其他机密资料，要看真实数据时再约定怎么传。',
  /** 没发出去，直接提交的才有 */
  failed: { title: '没发出去', text: '你填的都还在。可以再试一次，或者换个办法发给我们。', again: '再试一次', other: '改用备用表单' },
  mail: '用邮箱发送',
  copy: '复制内容',
  back: '再改改',
  call: '着急的话直接打电话：',
  /** 已经发出去 */
  sent: { title: '已收到', text: null as string | null },
  /** 没配置机器人：去飞书表单，或者自己复制了发 */
  hand: {
    next: '下一步，去提交',
    ready: '整理好',
    note: '会打开飞书表单，内容已经帮你填好，不用注册飞书。',
    open: '打开飞书表单',
    title: { form: '还差一步：在飞书表单里点「提交」', copy: '整理好了，发给我们就行' },
  },
  noScript: ['也可以在', '飞书表单', '里写下需求，不用注册飞书。'],
  /** 没有脚本时看不到「同意」那一项，用这一句提醒 */
  noScriptPrivacy: ['提交前请先看', '隐私政策', '。'],
};

/** 脚本里要改的几句 */
export const formStatus = {
  send: '提交',
  sending: '正在提交',
  early: '页面刚打开，等几秒再点一次「提交」。',
  copied: (email?: string) => `已复制${email ? `，粘贴后发到 ${email} 就行` : ''}。`,
  copyFailed: '没能自动复制。文字已经选中，请手动复制。',
  copyHint: (email?: string) => (email ? `也可以复制内容，发到 ${email}。` : ''),
  opened: (email?: string) => `飞书表单应该已经打开了，点那边的「提交」才算发给我们。没打开就点上面的按钮${email ? `，或者复制内容发到 ${email}` : ''}。`,
};

/** 复制出来的文字，和发到飞书群里的消息。
    title 里的「官网需求」是机器人安全设置的关键词，少了它飞书会拒收 */
export const message = {
  title: '官网需求',
  names: { who: '称呼', how: '联系方式', org: '公司', place: '国家或地区', what: '需求', source: '来源', time: '提交时间', id: '编号' },
  what: '现在的情况',
  /** 访客从哪里来，键是网址里 from 的值 */
  sources: { 'fra-demo': '开源项目演示站', ontology: '业务本体，申请体验' } as Record<Source, string>,
  empty: '没填',
  colon: '：',
  subject: '官网需求',
  /** 消息里有没有「国家或地区」这一行 */
  place: false,
};
