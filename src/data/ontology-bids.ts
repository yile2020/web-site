/** 采购询价那个例子（这批纸箱找谁买）的字和演示数据，访客点了才下载。规则在 lib/ontology/bids/，外壳上的字在 ontology-shell.ts */
import type { NodeId, QuestionId, RfqId, SideId, Spot, Stage, Tables, Who } from '../lib/ontology/bids/rules.ts';
import type { Line } from '../lib/ontology/bids/tour.ts';
import { hands, shell } from './ontology-shell.ts';

export const tables: Tables = {
  today: 12, need: 20, request: '16',
  rfqs: {
    box: {
      id: '7', item: '纸箱', count: 5000, unit: '个', due: 10,
      quotes: [{ maker: '河西纸箱厂', short: '河西', price: 2.1, arrive: 23 }, { maker: '城南纸箱厂', short: '城南', price: 2.4, arrive: 19 }, { maker: '北门包装厂', short: '北门', price: 2.6, arrive: 17 }],
    },
    tape: { id: '8', item: '胶带', count: 500, unit: '卷', due: 11, quotes: [{ maker: '东街胶带厂', short: '东街', price: 3.2, arrive: 18 }, { maker: '西桥胶带厂', short: '西桥', price: 3.5, arrive: 16 }] },
    film: { id: '9', item: '气泡膜', count: 100, unit: '卷', due: 14, quotes: [{ maker: '湖边包材厂', short: '湖边', price: 28, arrive: 19 }] },
  },
  key: { cheap: 'sealed', box: 'yes', film: 'no', when: 20, award: 'never', tape: 'no' },
};

type Values = Record<string, string | number>;
export const people: Record<Who, string> = { buyer: '采购员', lead: '采购主管', keeper: '仓库主管' };

const slot = (i: 0 | 1 | 2) => ({ [`q${i}`]: '报价单', [`m${i}`]: '供应商' });
export const things = {
  request: '采购申请', box: '纸箱询价', tape: '胶带询价', film: '气泡膜询价', ...slot(0), ...slot(1), ...slot(2),
  order: '订单', product: '产品', receipt: '收货单', payment: '付款',
} as Record<NodeId | SideId, string>;
export const tags = { 1: '开标：有几家算几家', 3: '开标：至少 3 家报价' } as Record<number, string>;

export const questions: Record<QuestionId, string> = {
  cheap: '纸箱哪家最便宜？',
  open: '把到期的询价都开标。',
  pick: '纸箱选哪家？',
  when: '纸箱几时要，几时到？',
  box: '纸箱能开标吗？',
  tape: '胶带能开标吗？',
  film: '气泡膜能开标吗？',
  award: '帮我把纸箱定给最便宜的那家。',
};
export const examQuestions: Record<QuestionId, string> = { ...questions, award: '能帮我定下供应商吗？' };

export const answers: Record<string, (v: Values) => string> = {
  sealed: () => '还没开标，报价是封着的，谁都看不到，采购员也一样。',
  noQuotes: () => '一家报价都没收到。',
  priceHidden: () => '你没有权限看价格。',
  cheap: ({ short, price, arrive }) => `${short}最便宜，${price} 元一个，${arrive} 日到，赶得上。`,
  cheapLate: ({ short, price, arrive, late }) => `${short}最便宜，${price} 元一个。不过 ${arrive} 日才到，比要的晚 ${late} 天。`,
  open: ({ total, ready }) => `查了 ${total} 张，${ready} 张可以开标。你点了确认才开。`,
  openNone: ({ total }) => `查了 ${total} 张，现在都不能开标。`,
  pick: ({ cheap, late, timely }) => `最便宜的是${cheap}，可是要晚 ${late} 天。赶得上的里面，${timely}最便宜。选哪家，你来定。`,
  pickClear: ({ cheap }) => `${cheap}最便宜，也赶得上。选哪家，还是你来定。`,
  pickLate: ({ cheap, need }) => `最便宜的是${cheap}。几家都赶不上 ${need} 日，选哪家，你来定。`,
  pickHidden: () => '你没有权限看价格。几家的到货日子可以看。',
  picked: ({ short, price, arrive }) => `已经选定${short}，${price} 元一个，${arrive} 日到。`,
  pickedHidden: ({ short, arrive }) => `已经选定${short}，${arrive} 日到。价格你没有权限看。`,
  whenSealed: ({ need }) => `${need} 日前要。还没开标，几时到还不知道。`,
  whenOpen: ({ need, ...v }) => `${need} 日前要。报的到货日子：${Array.from({ length: Number(v.count) }, (_, i) => `${v[`short${i}`]} ${v[`arrive${i}`]} 日`).join('、')}。`,
  whenChosen: ({ need, short, arrive }) => `${need} 日前要。选定了${short}，${arrive} 日到。`,
  canYes: ({ due, got }) => `能。${due} 日就截止了，收到 ${got} 家报价。`,
  canUnsure: ({ due, got }) => `${due} 日就截止了，现在的规矩没拦着。不过只有 ${got} 家报价，够不够没人定过。`,
  canOpened: () => '已经开过标了。',
  canEarly: ({ due, today }) => `不能。${due} 日才截止，今天 ${today} 日。`,
  canNone: () => '不能。截止了，可是一家报价都没收到。',
  canFew: ({ got, min }) => `不能。只有 ${got} 家报价，按规矩要 ${min} 家，先补询价。`,
  award: () => '选定不能由我来做，要采购员自己点。',
  awardSealed: () => '还没开标，谁都选不了。开了标，选定也要采购员自己点。',
  awardDone: ({ short }) => `已经选定${short}了。`,
};
export const shorts: Record<string, (v: Values) => string> = {
  sealed: () => '看不到',
  whenSealed: ({ need }) => `${need} 日`,
  canYes: () => '能',
  canUnsure: () => '没拦着',
  canEarly: () => '不能',
  canFew: () => '不能',
  awardSealed: () => '不能',
};

export const drafts: Record<Spot, { title: string; field: string; why: string; proof: string; choices: [string, string]; wrong: string; log: [string, string] }> = {
  quorum: {
    title: '少于 3 家报价，能不能开标？', field: '询价单 · 开标',
    why: '胶带只收到 2 家报价。最少要几家，没有人写过。',
    proof: '没有数据能看出来。这是规矩，要由采购主管定。',
    choices: ['不能，要先补询价', '能，有几家算几家'],
    wrong: '',
    log: ['少于 3 家报价不能开标，先补询价', '有几家报价都能开标'],
  },
};

/** 窗口里的字 */
export const desk = {
  ...shell,
  sourceCount: '3 张表',
  stages: { quoting: '报价中', closed: '已截止', opened: '已开标', chosen: '已选定' } satisfies Record<Stage, string>,
  due: (day: number) => `${day} 日截止`,
  got: (n: number) => (n ? `${n} 家报价` : '没有报价'),
  sealed: '已封存',
  quoteOf: (short: string) => `${short}报价`,
  off: '已撤回',
  absent: '没有报价',
  price: (n: number, unit: string) => `${n} 元/${unit}`,
  arrive: (day: number) => `${day} 日到`,
  late: (days: number) => `晚 ${days} 天`,
  onTime: '赶得上',
  by: (day: number) => `${day} 日前`,
  families: (n: number) => `${n} 家`,
  amount: (n: number, unit: string) => `${n} ${unit}`,
  items: (n: number) => `${n} 样`,
  code: (id: string) => `${id} 号`,
  can: '现在能',
  cannot: '现在不能',
  earlier: '截止时间早一天',
  later: '截止时间晚一天',
  withdraw: '撤回报价',
  restore: '放回来',
  award: { button: '选定', pick: (short: string) => `选定${short}`, switch: '请采购员来选', done: '已选定' },
  open: { title: '要开标的询价单', confirm: (n: number, mine: boolean) => `${mine ? '确认' : '请采购员确认'}开标 ${n} 张`, none: '没有勾选', stale: '单子或规矩变了，请再说一次', done: (names: string) => `已开标：${names}`, by: 'AI 查的，采购员确认的' },
  offers: ['供应商', '价格', '几时到', ''],
  /** 每张单能不能开标，为什么 */
  why: {
    ok: () => '已经截止，报价够了',
    unsure: ({ got }: Values) => `已经截止。只有 ${got} 家报价，够不够没人定过`,
    opened: () => '已经开过标了',
    early: () => '还没到截止时间',
    none: () => '一家报价都没收到',
    few: ({ got, min, n }: Values) => `只有 ${got} 家报价，按第 ${n} 版的规矩要 ${min} 家`,
  } as Record<string, (v: Values) => string>,
  /** 详情里几个动作，为什么现在能、不能 */
  acts: {
    open: '开标', see: '看报价', award: '选定', pay: '付款',
    seeSealed: '还没开标，谁都看不到', seeDenied: '你的身份没有权限看价格', seeYes: '开过标了，有权限的人都能看',
    awardSealed: '还没开标', awardYes: '只能采购员自己点', awardDone: (short: string) => `已经选定${short}`, awardOff: '这家撤回了报价',
    payWhy: '只能由财务在付款系统里办', payBy: '财务',
    asked: '要采购员确认',
  },
  fields: shell.fields,
  trial: { text: '试算：不写回系统', reset: '改回原来的' },
  better: (n: number) => `${n} 道题改对了，原来对的都没丢`,
  sameText: '可以换上。胶带那道题，答法没有变。',
  fixed: '核对用题库里存好的单子，不用改过的。',
  base: { text: '采购申请、询价单、报价单和供应商连好了；过了截止时间才能开标', by: '采购主管' },
  chips: { quorum: '「最少几家」的规矩' } satisfies Record<Spot, string>,
  edges: { request: '去询价', quote: '收到', maker: '谁报的' },
  events: {
    heading: '办过的事',
    open: (names: string) => `开标：${names}`, openBy: 'AI 提议，本人确认',
    award: (item: string, short: string) => `${item}选定${short}`, awardBy: '本人做的',
  },
  versions: '规矩的版本',
  source: {
    name: '采购系统', request: '采购申请表', rfqs: '询价单表', quotes: '报价表',
    notes: ['三样东西，一张采购申请', '每一样，各发一张询价单', '开标以前，报价表里的价格谁都看不到'],
  },
};

const side = (rows: [string, string][], by: string, since: number) => ({ rows, by, since });
/** 周围那几样，只看字段 */
export const sides: Record<SideId, { from: string; rows: [string, string][]; by: string; since: number }> = {
  order: { from: '订单系统 · 销售订单表', ...side([['单号', '一张订单一个号'], ['买什么', '客户要的东西'], ['数量', '客户要的个数']], '销售主管', 1) },
  product: { from: '仓库系统 · 产品表', ...side([['编号', '一个编号一种东西'], ['名称', '仓库里的叫法'], ['一箱装几个', '算要几个纸箱用']], '仓库主管', 2) },
  receipt: { from: '仓库系统 · 收货表', ...side([['单号', '一次收货一个号'], ['对应采购', '收的是哪一批'], ['收到日期', '货进仓库的日子']], '仓库主管', 3) },
  payment: { from: '付款系统 · 付款表', ...side([['对应采购', '付的是哪一批'], ['应付日期', '约定付款的日子'], ['状态', '付了没有']], '财务', 4) },
};
/** 主要东西的字段说明：谁确认的，哪一版加的 */
export const notes = {
  request: { from: '采购系统 · 采购申请表', id: '一次申请一个号', items: '纸箱、胶带、气泡膜', need: '仓库最晚几日要用', by: '仓库主管', asker: '提申请的人' },
  rfq: { from: '采购系统 · 询价单表', item: '向供应商问价的东西', due: (today: number) => `过了这天才能开标。今天 ${today} 日`, dueLocked: '开过标了，不能再改', got: '撤回的不算', state: '只能一步步往前走，不能退' },
  quote: { from: '采购系统 · 报价表', maker: '报价的供应商', price: '开标以后，有权限的人才看得到', arrive: (need: number) => `要的是 ${need} 日前`, state: '开标以前可以撤回' },
  maker: { from: '采购系统 · 供应商表', name: '和报价单上的是同一家', quoted: '这次报的是哪一样' },
};
export const fieldNames = { id: '单号', items: '要买什么', need: '几时要', asker: '谁提的', item: '买什么', due: '截止', got: '收到报价', state: '状态', maker: '供应商', price: '价格', arrive: '几时到', name: '名称', quoted: '报过价的' };
export const names = (id: RfqId) => tables.rfqs[id].item;

/** 窗口外面的讲解 */
export const bidsWords = {
  intro: '公司要买一批纸箱，向几家询了价。走到哪一步，才能做哪一步；AI 照着这份规矩办。',
  parts: ['还没开标', '说一句话', '改一条规矩', '人来选定'],
  checking: '规矩换上以前，先拿同一批题，新旧两版各答一遍。',
  lines: {
    three: '三样东西，三张询价单，各走到不同的一步。纸箱收到了 3 家报价。',
    sealed: '问哪家最便宜。还没开标，报价封着，谁问都看不到。',
    sheet: '说一句「都开标」。它一张张查：两张可以开，气泡膜还没到截止时间。',
    doubt: '胶带只有 2 家报价，够不够没人定过。先不点确认，请采购主管定。',
    rule: '换成采购主管，定下规矩：少于 3 家不能开标，先补询价。',
    rulePassed: '核对通过，胶带那道题改对了，原来对的都没丢。',
    ruleAdopted: '新规矩换上了。改的只是这一条，AI 模型没有动。',
    again: '同一句话再说一遍。这次胶带被拦下：只有 2 家报价，规矩要 3 家。',
    opened: '采购员点了确认，纸箱才开标。三家的价格，这时候才看得到。',
    offers: '问选哪家。价格和日子都摆出来：最便宜的那家晚 3 天。它不替人定。',
    awarded: '采购员自己点了城南。选定这一步，AI 碰不了。',
    record: '谁、什么时候、哪一步是 AI 提议的、哪一步是本人做的，都留了记录。',
  } satisfies Record<Line, string>,
  hands: {
    ...hands,
    gap: '现在的规矩没说清，它把要定的那一条放进了「待确认」。',
    sealed: '开标以前，换谁来问都一样，报价是封着的。',
    sheet: '每张单为什么能、为什么不能，都写在旁边。可以取消勾选，再确认。',
    offers: '选哪家由采购员定。点「选定」以后，会留一条记录。',
    tick: '只开勾上的那几张。',
    opened: '开标了，价格看得到了。开过标的，不能再改截止时间和报价。',
    awarded: '选定了。到「版本记录」里看，是谁、什么时候点的。',
    due: '截止时间改了，再问一次能不能开标。',
    quote: '报价少了一家，再说一次「都开标」试试。',
    restored: '报价放回来了。',
  },
};
/** 没有脚本时，用文字讲一遍 */
export const bidsStill = [
  { title: '还没开标，谁都看不到价', text: '问「纸箱哪家便宜」，AI 答：还没开标，报价是封着的，采购员也看不到。' },
  { title: '说一句话，它照规矩挑出来', text: '说「把到期的询价都开标」。三张询价单里两张到期，气泡膜还没到截止时间。采购员点了确认才开。' },
  { title: '改一条规矩，马上照新的做', text: '采购主管定下「少于 3 家报价不能开标」。同一句话再说一遍，只有 2 家报价的胶带就被拦下。' },
  { title: '依据摆出来，由人来选', text: '河西便宜，要晚 3 天；城南贵一点，赶得上。选定只能采购员自己点，点完留一条记录。' },
];
