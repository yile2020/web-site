/** 工作台外壳上的字，水杯和采购询价两个例子共用。各自的字在 ontology-demo.ts 和 ontology-bids.ts */
import type { Tier } from '../lib/ontology/core.ts';

/** 每种语言不一样的写法：标点、日期、不拆开的数字、按什么切成一句句 */
export const style = {
  list: '、', comma: '，', stop: '。', semi: '；', colon: '：',
  same: '＝', differ: '≠', unsure: '？', plus: '＋',
  paren: (text: string) => `（${text}）`,
  day: (n: number | string) => `${n} 日`,
  /** 数字和量词不拆到两行 */
  tie: /(\d) (?=[个日题道版元家张])/g,
  /** 回答按这里一句句出来 */
  phrase: /[^，。；：]+[，。；：]?/g,
  clock: 'zh-CN',
};

/** 窗口里的字：只写真实系统会有的 */
export const shell = {
  name: '业务本体',
  who: '当前身份',
  version: (n: number) => `第 ${n} 版`,
  states: { ready: '使用中', todo: (n: number) => `有 ${n} 处待确认`, checking: '正在核对' },
  tabs: { map: '地图', chat: '对话', todo: '待确认', log: '版本记录' },
  views: { map: '业务地图', source: '数据来源' },
  counts: (nodes: number, lines: number) => `${nodes} 样东西，${lines} 条关系`,
  mapLabel: '业务地图。点一样东西看详情',
  columns: { name: '字段', kind: '类型', value: '现在的值', note: '说明', from: '来自', by: '谁确认的', since: '版本' },
  /** 字段是哪一类，按名字认；都不是就是文字 */
  kinds: [[/数量|存货|预留|还能发|金额|单价|没发的单|在途|进价|价格|收到报价/, '数字'], [/号$/, '编号'], [/日期|时间|盘点|到货|截止|几时/, '日期'], [/能做的事/, '动作'], [/状态/, '状态'], [/^对应|放的产品/, '关系'], [/./, '文字']] as [RegExp, string][],
  action: '动作',
  fields: (n: number) => `${n} 个字段`,
  unknown: '还没有说明',
  noAction: '还没有定',
  noValue: '不在这里显示',
  hidden: '没有权限看',
  ties: '连着',
  toDraft: '去确认',
  redraft: '改说明',
  close: '关上',
  /** AI 能做到哪一步。旁边常有「现在能」，那说的是人，所以每个都带上 AI */
  tiers: { free: 'AI 可直接做', ask: 'AI 先问人', never: 'AI 不能碰' } satisfies Record<Tier, string>,
  chat: {
    you: '你', ai: 'AI', by: (n: number, trial: boolean) => `按第 ${n} 版回答${trial ? '，用的是试算的数' : ''}`,
    basis: '依据', gap: (field: string) => `缺说明：${field}`, open: '去确认',
    ask: '可以问', more: (n: number) => `全部 ${n} 个问题`, less: '收起',
    now: (who: string) => `现在是${who}`, sealed: '这条回答里有价格，现在的身份没有权限看。',
  },
  todo: {
    empty: '没有待确认的', emptyText: 'AI 答不了的时候，会把缺的那一条起草好，放到这里。',
    by: 'AI 起草', held: '先放着', field: '涉及字段', affects: '影响的问题', none: '没有', who: '由谁确认', choose: '选一个说法',
    proof: '依据', unfold: '展开', fold: '收起',
    confirm: (who: string, mine: boolean) => (mine ? `${who}确认` : `请${who}确认`), hold: '先不确认', holding: '先放着，不算数。AI 遇到它，继续说不知道。',
    table: '核对结果', question: '题目', old: (n: number) => `第 ${n} 版`, fresh: '新版', all: (n: number) => `${n} 道题，新旧各答一遍`,
    worse: '没有换上：1 道题变差了', worseText: (q: string, was: string, now: string) => `「${q}」原来答「${was}」，新版答成「${now}」。`,
    same: '没有变差，也没有多答出一道',
    retry: '重新选', adopt: (n: number) => `换上第 ${n} 版`, done: (n: number) => `第 ${n} 版已经换上`, again: '再问一遍',
    marks: { right: '答对', wrong: '答错', blank: '答不了' },
  },
  log: {
    now: '使用中', back: '已退回', add: '补了', by: (who: string) => `${who}确认。`,
    check: (from: number, to: number) => (from === to ? `核对：没有变差，还是答对 ${to} 题` : `核对：答对 ${from} 题，变成 ${to} 题，没有变差`), baseCheck: (n: number) => `核对：答对 ${n} 题`,
    rollback: (n: number) => `退回第 ${n} 版`, older: (n: number) => `第 1 到 ${n} 版已归档`,
  },
};

/** 窗口外面：两个例子怎么切，播放条上的字 */
export const player = {
  scenes: { cups: '这张单能发货吗', bids: '这批纸箱找谁买' },
  pick: '看哪件事',
  /** 直接打开第二个例子的网址，页面上也有一个同名的锚点 */
  hash: 'caigou',
  next: ['再看一个', '：采购询价'],
  note: '产品演示，使用演示数据。',
  buttons: { play: '播放', pause: '暂停', back: '上一步', next: '下一步', restart: '重播', resume: '接着播放' },
  yours: '现在由你操作',
  failed: '没有加载出来，请再点一次。',
  bar: '播放',
};
/** 访客自己操作以后，讲解里说一句。两个例子都有的 */
export const hands = {
  ready: '点图上任何一样东西看详情，或者从对话下面挑一句问。',
  ask: '答案按现在这一版算。点「依据」，看它走过图上哪些地方。',
  denied: '规则跟着身份走：没有权限的，图上和详情里也看不到。',
  never: '这件事 AI 不能碰，只告诉你该找谁办。',
  draft: '选一个说法，再确认。选错也没关系，核对会拦。',
  hold: '没有确认的不算数，图不变，AI 继续说不知道。',
  worse: '变差了，拦下，新版没有换上。重新选一个。',
  better: '没有变差，可以换上。',
  same: '没有变差，可以换上。也可以重新选。',
  adopt: '换上了。再问一遍，看答案变没变。',
  rollback: '退回上一版了。同一句话再问，答案会跟着变。',
  who: '身份换了。同一句话再问一遍，看答得一不一样。',
};
