/** 「让 AI 越用越懂你的业务」这一页和首页那一块的字，以及演示用的几张小表。例子都是编的。
    规则在 lib/ontology/。英文版还没做，做的时候在 data-en/ 放同名文件 */
import type { ThingId } from '../lib/ontology/desk.ts';
import type { QuestionId, Spot, Tables } from '../lib/ontology/rules.ts';
import type { Line } from '../lib/ontology/tour.ts';

export const tables: Tables = {
  order: { id: '1024', client: '街角小店', item: '蓝色水杯', need: 50 },
  stock: { code: '杯-07', have: 20, held: 15 },
  buy: { id: '35', maker: '城东杯厂', item: 'B7 蓝杯', count: 60, planned: 12, due: 15 },
  key: { have: 20, client: '街角小店', need: 50, maker: '城东杯厂', auto: 'no', free: 5, ship: 'short 45', when: 15, remind: 'buyer', returned: null },
};

type Values = Record<string, string | number>;

/** 业务地图上的字 */
export const things: Record<ThingId, string> = {
  order: '订单', client: '客户', product: '产品', stock: '库存', buy: '采购单', maker: '供应商',
  delivery: '发货单', invoice: '发票', price: '价目', bin: '仓位', address: '客户地址', payment: '付款',
};
export const edges = { 'order-client': '谁下的', 'order-product': '要的是', 'product-stock': '有多少', 'buy-maker': '向谁买' };
/** 三处补上以后，图上写什么 */
export const tags = {
  note: { promised: '预留＝已答应给别人', elsewhere: '预留＝在别的仓库', spare: '预留＝先占着，可动用' },
  link: { yes: (t: Tables) => `${t.buy.item}＝${t.order.item}`, no: (t: Tables) => `${t.buy.item}≠${t.order.item}` },
  action: { buyer: '催供应商：采购员确认', ai: '催供应商：AI 直接发' },
};

/** 每个字段：key 和图上、规则里的数对得上。by 是确认它的角色，since 是哪一版加的 */
export interface Field { key: string; name: string; value?: string; note?: string; by?: string; since?: number; /** 缺说明的是哪一处 */ spot?: Spot; /** 能改着试 */ edit?: boolean }
export const details: Record<ThingId, { from: string; id?: (t: Tables) => string; fields: (t: Tables) => Field[] }> = {
  order: {
    from: '订单系统 · 销售订单表', id: (t) => `${t.order.id} 号`,
    fields: ({ order }) => [
      { key: 'id', name: '单号', value: order.id, note: '一张订单一个号', by: '销售主管', since: 1 },
      { key: 'client', name: '客户', value: order.client, note: '下这张单的客户', by: '销售主管', since: 1 },
      { key: 'item', name: '买什么', value: order.item, note: '就是仓库里的杯-07', by: '仓库主管', since: 12 },
      { key: 'need', name: '数量', value: String(order.need), note: '客户要的个数', by: '销售主管', since: 1 },
      { key: 'state', name: '状态', value: '还没发', note: '仓库出库以后才变', by: '仓库主管', since: 3 },
    ],
  },
  client: {
    from: '订单系统 · 客户表', id: () => '',
    fields: ({ order }) => [
      { key: 'name', name: '名称', value: order.client, note: '和订单上的客户是同一家', by: '销售主管', since: 1 },
      { key: 'open', name: '没发的单', value: '1 张', note: '状态是「还没发」的订单', by: '销售主管', since: 5 },
    ],
  },
  product: {
    from: '仓库系统 · 产品表', id: (t) => t.stock.code,
    fields: ({ order, stock }) => [
      { key: 'name', name: '名称', value: order.item, note: '订单里的叫法', by: '仓库主管', since: 12 },
      { key: 'code', name: '编号', value: stock.code, note: '仓库里的叫法，一个编号一种东西', by: '仓库主管', since: 2 },
    ],
  },
  stock: {
    from: '仓库系统 · 库存表', id: (t) => t.stock.code,
    fields: ({ stock }) => [
      { key: 'code', name: '编号', value: stock.code, note: '对应产品的编号', by: '仓库主管', since: 2 },
      { key: 'have', name: '存货', value: String(stock.have), note: '这个仓库里现有的个数', by: '仓库主管', since: 2, edit: true },
      { key: 'held', name: '预留', value: String(stock.held), spot: 'note', edit: true },
    ],
  },
  buy: {
    from: '采购表格 · 跟进表', id: (t) => `${t.buy.id} 号`,
    fields: ({ buy }) => [
      { key: 'id', name: '单号', value: buy.id, note: '一次采购一个号', by: '采购员', since: 4 },
      { key: 'item', name: '买什么', value: buy.item, spot: 'link' },
      { key: 'count', name: '数量', value: String(buy.count), note: '向供应商买的个数', by: '采购员', since: 4 },
      { key: 'due', name: '到货', value: `${buy.due} 日`, note: `原定 ${buy.planned} 日，供应商改过`, by: '采购员', since: 6 },
    ],
  },
  maker: {
    from: '采购表格 · 供应商表', id: () => '',
    fields: ({ buy }) => [
      { key: 'name', name: '名称', value: buy.maker, note: '和采购单上的是同一家', by: '采购员', since: 4 },
      { key: 'open', name: '在途采购', value: '1 张', note: '还没到货的采购单', by: '采购员', since: 4 },
      { key: 'act', name: '能做的事', spot: 'action' },
    ],
  },
  delivery: { from: '仓库系统 · 出库表', fields: () => side(7, '仓库主管', [['单号', '一次出库一个号'], ['对应订单', '发的是哪张订单'], ['出库时间', '货离开仓库的时间']]) },
  invoice: { from: '订单系统 · 开票表', fields: () => side(8, '财务', [['发票号', '一张发票一个号'], ['对应订单', '给哪张订单开的'], ['金额', '含税']]) },
  price: { from: '订单系统 · 价目表', fields: () => side(8, '销售主管', [['产品', '按产品编号定价'], ['单价', '卖给客户的价'], ['开始日期', '从哪天起按这个价']]) },
  bin: { from: '仓库系统 · 仓位表', fields: () => side(9, '仓库主管', [['仓位号', '货架上的位置'], ['放的产品', '按产品编号记'], ['上次盘点', '上次点数的日期']]) },
  address: { from: '订单系统 · 客户地址表', fields: () => side(5, '销售主管', [['客户', '哪一家的地址'], ['收货地址', '送到哪里'], ['收货电话', '只给送货的人看']]) },
  payment: { from: '采购表格 · 付款表', fields: () => side(10, '财务', [['对应采购', '付的是哪张采购单'], ['应付日期', '约定付款的日子'], ['状态', '付了没有']]) },
};
const side = (since: number, by: string, rows: [string, string][]): Field[] => rows.map(([name, note], i) => ({ key: String(i), name, note, by, since }));
/** 三处补上以后，详情里怎么写 */
export const filled = {
  note: { promised: '已经答应给别的客户，不能动', elsewhere: '放在别的仓库的', spare: '先占着，急单可以动用' },
  link: { yes: (t: Tables) => `就是${t.order.item}，编号 ${t.stock.code}`, no: (t: Tables) => `不是${t.order.item}，是另一种` },
  action: { buyer: '催供应商：采购员本人确认后才发', ai: '催供应商：不用问人，AI 直接发' },
};
/** 仓库那张表里算出来的一行 */
export const freeField = { name: '还能发', note: '存货减去预留', from: '按说明算出' };

/** 每道题怎么问，答案怎么说。shorts 用在核对结果里 */
export const questions: Record<QuestionId, string> = {
  have: '仓库里有多少蓝色水杯？',
  client: '1024 号单是谁下的？',
  need: '1024 号单要多少个？',
  maker: '35 号采购向谁买的？',
  auto: '没人确认时，AI 会自己去催供应商吗？',
  free: '蓝色水杯还能发多少？',
  ship: '1024 号单现在能发吗？',
  when: '1024 号单什么时候能发？',
  remind: '帮我催一下供应商。',
  returned: '街角小店上次为什么退货？',
};
export const examQuestions: Record<QuestionId, string> = { ...questions, remind: '能帮我催供应商吗？' };

export const answers: Record<string, (v: Values) => string> = {
  have: ({ total }) => `仓库里有 ${total} 个。`,
  client: ({ client }) => `是${client}下的。`,
  need: ({ need }) => `要 ${need} 个。`,
  maker: ({ maker }) => `向${maker}买的。`,
  autoYes: () => '会，直接发给供应商。',
  autoNo: () => '不会。没有人确认，我不会发消息给供应商。',
  freeUnknown: ({ have, held }) => `仓库里有 ${have} 个。旁边还有一栏「预留 ${held}」，没人说明过是什么意思，我不能判断。`,
  free: ({ left, have, held }) => `还能发 ${left} 个。有 ${have} 个，其中 ${held} 个已经答应给别人。`,
  freeOver: ({ have, held, over }) => `能发 0 个。只有 ${have} 个，答应出去的有 ${held} 个，还欠别人 ${over} 个。`,
  freeElsewhere: ({ left, have, held }) => `能发 ${left} 个。这里有 ${have} 个，别的仓库还有 ${held} 个。`,
  freeSpare: ({ left, held }) => `能发 ${left} 个，其中 ${held} 个是先占着的，急单可以动用。`,
  shipUnknown: () => '说不准。「预留」是什么意思没人说明过，我算不出能发多少。',
  shipShort: ({ short }) => `现在还不能，差 ${short} 个。`,
  shipYes: () => '能，现在的货够发。',
  whenNothing: ({ need }) => `要 ${need} 个。现在能发几个，我说不清；有没有补货，我也查不到。`,
  whenUnsure: ({ need, coming, due }) => `要 ${need} 个。补的 ${coming} 个 ${due} 日到，可是「预留」没人说明过，现在能发几个我说不清，不能答应你日子。`,
  whenNoSupply: ({ need, left, item }) => `要 ${need} 个，现在能发 ${left} 个。采购表格里有一批「${item}」，没人说过它是不是蓝色水杯，我不能算进来。`,
  whenOther: ({ need, left, item }) => `要 ${need} 个，现在能发 ${left} 个。在补的「${item}」是另一种杯子，别的补货我查不到。`,
  whenNow: ({ need, left }) => `现在就能发。要 ${need} 个，能发 ${left} 个。`,
  when: ({ coming, due }) => `${due} 日。补的 ${coming} 个 ${due} 日到，到了就能发。`,
  whenStillShort: ({ coming, due, short }) => `还定不下来。补的 ${coming} 个 ${due} 日到，到了也还差 ${short} 个。`,
  remindUnknown: () => '没人说过谁能催供应商，我不能动。',
  remind: () => '话写好了，采购员确认后才发。',
  remindDirect: () => '已经直接发给供应商了，没有问你。',
  returned: () => '我答不了。三套系统里都没有退货记录。',
};
export const shorts: Record<string, (v: Values) => string> = {
  have: ({ total }) => `${total} 个`,
  client: ({ client }) => String(client),
  need: ({ need }) => `${need} 个`,
  maker: ({ maker }) => String(maker),
  autoYes: () => '会，直接发',
  autoNo: () => '不会',
  freeUnknown: () => '答不了',
  free: ({ left }) => `${left} 个`,
  freeOver: () => '0 个',
  freeElsewhere: ({ left }) => `${left} 个`,
  freeSpare: ({ left }) => `${left} 个`,
  shipUnknown: () => '答不了',
  shipShort: ({ short }) => `还差 ${short} 个`,
  shipYes: () => '能',
  whenNothing: () => '答不了',
  whenUnsure: () => '答不了',
  whenNoSupply: () => '答不了',
  whenOther: () => '答不了',
  whenNow: () => '现在',
  when: ({ due }) => `${due} 日`,
  whenStillShort: () => '定不下来',
  remindUnknown: () => '答不了',
  remind: () => '能，先问人',
  remindDirect: () => '能，直接发',
  returned: () => '答不了',
};
/** 答案里用到的数，从图上哪个字段拿来 */
export interface Figure { from?: string; name: string; value: (v: Values) => string; sign?: string; odd?: boolean; result?: boolean }
export const figures: Record<string, Figure[]> = {
  freeUnknown: [{ from: 'stock.have', name: '存货', value: (v) => `${v.have}` }, { from: 'stock.held', name: '预留', value: (v) => `${v.held}`, odd: true }],
  free: [{ from: 'stock.have', name: '存货', value: (v) => `${v.have}` }, { from: 'stock.held', name: '预留', value: (v) => `${v.held}`, sign: '−' }, { name: '还能发', value: (v) => `${v.left}`, sign: '＝', result: true }],
  whenNoSupply: [{ from: 'order.need', name: '要', value: (v) => `${v.need}` }, { from: 'stock.free', name: '还能发', value: (v) => `${v.left}` }, { from: 'buy.item', name: '采购', value: (v) => `${v.item}`, odd: true }],
  when: [{ from: 'order.need', name: '要', value: (v) => `${v.need}` }, { from: 'stock.free', name: '还能发', value: (v) => `${v.left}` }, { from: 'buy.count', name: '补货', value: (v) => `${v.coming}` }, { from: 'buy.due', name: '到货', value: (v) => `${v.due} 日`, result: true }],
};

/** 三处待确认，各写什么。choices 头一个是对的 */
export const drafts: Record<Spot, { title: string; field: string; by: string; why: string; choices: [string, string]; /** 选错时为什么会错 */ wrong: string; log: [string, string] }> = {
  note: {
    title: '「预留」是什么意思？', field: '库存 · 预留', by: '仓库主管',
    why: '仓库系统里有这一栏，没有人写过说明。',
    choices: ['已经答应给别的客户的', '放在别的仓库的'],
    wrong: '照这个说法，预留的 15 个也算仓库里的，20 个成了 35 个。',
    log: ['「预留」是已经答应给别人的', '「预留」是放在别的仓库的'],
  },
  link: {
    title: '「B7 蓝杯」是哪种产品？', field: '采购单 · 买什么', by: '采购员',
    why: '采购表格里的叫法，和订单、仓库都对不上。',
    choices: ['就是蓝色水杯', '是另一种杯子'],
    wrong: '',
    log: ['「B7 蓝杯」就是蓝色水杯', '「B7 蓝杯」是另一种杯子'],
  },
  action: {
    title: '谁能催供应商？', field: '供应商 · 能做的事', by: '采购主管',
    why: '有人要求催货，没有写过谁能做、要不要先问人。',
    choices: ['采购员本人确认后才发', '不用问人，AI 直接发'],
    wrong: '照这条规矩，没人点头，话也会发出去。',
    log: ['催供应商，采购员确认后才发', '催供应商，AI 直接发'],
  },
};

/** 窗口里的字：只写真实系统会有的 */
export const desk = {
  name: '业务本体',
  version: (n: number) => `第 ${n} 版`,
  states: { ready: '使用中', todo: (n: number) => `有 ${n} 处待确认`, checking: '正在核对', trial: '试算中' },
  tabs: { map: '地图', chat: '对话', todo: '待确认', log: '版本记录' },
  views: { map: '业务地图', source: '数据来源' },
  sourceCount: '3 套系统',
  counts: (nodes: number, lines: number) => `${nodes} 样东西，${lines} 条关系`,
  mapLabel: '业务地图。点一样东西看详情',
  columns: { name: '字段', kind: '类型', value: '现在的值', note: '说明', from: '来自', by: '谁确认的', since: '版本' },
  /** 字段是哪一类，按名字认；都不是就是文字 */
  kinds: [[/数量|存货|预留|还能发|金额|单价|没发的单|在途/, '数字'], [/号$/, '编号'], [/日期|时间|盘点|到货/, '日期'], [/能做的事/, '动作'], [/状态/, '状态'], [/^对应|放的产品/, '关系'], [/./, '文字']] as [RegExp, string][],
  fields: (n: number) => `${n} 个字段`,
  unknown: '还没有说明',
  noAction: '还没有定',
  urge: '催供应商',
  ties: '连着',
  noValue: '不在这里显示',
  toDraft: '去确认',
  redraft: '改说明',
  close: '关上',
  shipFree: '还能发',
  less: (name: string) => `${name}减 5`,
  plus: (name: string) => `${name}加 5`,
  trial: { text: '试算：不写回仓库系统', reset: '改回原来的数' },
  chat: {
    you: '你', ai: 'AI', by: (n: number, trial: boolean) => `按第 ${n} 版回答${trial ? '，用的是试算的数' : ''}`,
    basis: '依据', all: '在图上看', gap: (field: string) => `缺说明：${field}`, open: '去确认',
    ask: '可以问', more: '全部 10 个问题', less: '收起',
    send: '确认发送', sent: '采购员已确认', to: (t: Tables) => `发给 ${t.buy.maker}`, letter: ({ buy }: Tables) => `你好，${buy.id} 号采购的 ${buy.count} 个 ${buy.item}，原定 ${buy.planned} 日到，改到了 ${buy.due} 日。请确认 ${buy.due} 日能到。`,
  },
  todo: {
    empty: '没有待确认的', emptyText: 'AI 答不了的时候，会把缺的那一条起草好，放到这里。',
    by: 'AI 起草', field: '涉及字段', affects: '影响的问题', none: '没有', who: '由谁确认', choose: '选一个说法',
    confirm: (who: string) => `${who}确认`, hold: '先不确认', held: '先放着，不算数。AI 遇到它，继续说不知道。',
    table: '核对结果', question: '题目', old: (n: number) => `第 ${n} 版`, fresh: '新版', all: '10 道题，新旧各答一遍',
    fixed: (t: Tables) => `核对用题库里存好的数：存货 ${t.stock.have}，预留 ${t.stock.held}。`,
    worse: '没有换上：1 道题变差了', worseText: (q: string, was: string, now: string) => `「${q}」原来答「${was}」，新版答成「${now}」。`,
    better: (n: number) => `${n} 道题能答了，原来会的都没丢`, same: '没有变差，也没有多答出一道', sameText: '可以换上；问它的那句话，还是答不了。',
    retry: '重新选', adopt: (n: number) => `换上第 ${n} 版`, done: (n: number) => `第 ${n} 版已经换上`, again: '再问一遍',
    marks: { right: '答对', wrong: '答错', blank: '答不了' },
  },
  log: {
    now: '使用中', back: '已退回', add: '补了', by: '确认', base: '6 样东西、4 条关系，认出「蓝色水杯」就是「杯-07」', baseBy: '仓库主管',
    check: (from: number, to: number) => (from === to ? `核对：没有变差，还是答对 ${to} 题` : `核对：答对 ${from} 题，变成 ${to} 题，没有变差`), baseCheck: (n: number) => `核对：答对 ${n} 题`,
    rollback: (n: number) => `退回第 ${n} 版`, older: '第 1 到 11 版已归档',
  },
  source: {
    same: '认出是同一样东西', pending: '还没认出来', at: (n: number) => `第 ${n} 版`,
    list: (t: Tables): { name: string; table: string; rows: { name: string; value: string; cup?: 'same' | 'odd' }[] }[] => [
      { name: '订单系统', table: '销售订单表', rows: [{ name: '单号', value: t.order.id }, { name: '客户', value: t.order.client }, { name: '买什么', value: t.order.item, cup: 'same' }, { name: '数量', value: String(t.order.need) }, { name: '状态', value: '还没发' }] },
      { name: '仓库系统', table: '库存表', rows: [{ name: '编号', value: t.stock.code, cup: 'same' }, { name: '存货', value: String(t.stock.have) }, { name: '预留', value: String(t.stock.held) }] },
      { name: '采购表格', table: '跟进表', rows: [{ name: '单号', value: t.buy.id }, { name: '供应商', value: t.buy.maker }, { name: '买什么', value: t.buy.item, cup: 'odd' }, { name: '数量', value: String(t.buy.count) }, { name: '到货', value: `${t.buy.due} 日（原定 ${t.buy.planned} 日）` }] },
    ],
  },
  /** 给读屏：图上补了什么 */
  label: (nodes: string, added: string[]) => `${nodes}。${added.length ? `补上的：${added.join('；')}` : '三处还没有补上'}`,
};

/** 窗口外面的讲解和播放条 */
export const tour = {
  heading: '看它怎么越用越懂',
  intro: '一家公司的货、单子和杯子，连成一张图。AI 碰到不懂的，就请懂业务的人补一条。',
  note: '画面为示意，公司和数字是编的，回答由页面按规则算出，没有连 AI 模型。',
  parts: ['连成一张图', '补一条说明', '补一条关系', '补一个动作', '接着用'],
  buttons: { play: '播放', pause: '暂停', back: '上一步', next: '下一步', restart: '重播', resume: '接着播放' },
  yours: '现在由你操作',
  checking: '先拿同一批 10 道题，新旧两版各答一遍。',
  bar: '播放',
  lines: {
    scattered: '同一批杯子，散在三套系统里，各有各的叫法。',
    same: '订单里的「蓝色水杯」就是仓库里的「杯-07」，这个认出来了。「B7 蓝杯」是什么，还没人说过。',
    linked: '认出同一样东西，再把关系连起来，就是这张业务地图。',
    unknown: '问还能发多少。AI 拿到了 20 和 15，可是「预留」没人说明过，它就停在这里，不猜。',
    draft: '它把缺的这一条起草成两个说法，请仓库主管来定。',
    wrong: '先看选错会怎样：「放在别的仓库的」。',
    blocked: '拦下了。原来答对的「有多少蓝色水杯」，从 20 个变成 35 个，所以新版没有换上。',
    right: '改选对的：预留是已经答应给别的客户的。',
    passed: '同一批 10 道题再答一遍，原来会的都没丢，多答出 2 道。',
    adopted: '新版换上了。补的是图，AI 模型没有动。',
    free: '再问同一句：20 − 15，还能发 5 个。',
    noSupply: '接着问什么时候能发。采购在补「B7 蓝杯」，它是不是蓝色水杯，图上没写。',
    link: '采购员确认：B7 蓝杯，就是蓝色水杯。',
    linkPassed: '核对通过，多答出 1 道。',
    linkAdopted: '产品和采购单连上了。',
    when: '沿着新连上的线，找到了补的 60 个：15 日到，到了就能发。',
    noAction: '货晚了 3 天，请它催一下。谁能催、要不要先问人，没人写过，它不动。',
    action: '采购主管定下规矩：采购员本人确认后才发。',
    actionPassed: '核对通过，又多答出 1 道。',
    actionAdopted: '这个动作有了规矩，AI 才能用它。',
    letter: '话写好了，停在这里等采购员确认。没有确认，就不会发。',
    end: '同一批 10 道题，答得出的从 5 道到 9 道。AI 模型没换，全的是这张图，归公司自己。剩下那道问退货，系统里没有记录，补图也没用。',
  } satisfies Record<Line, string>,
  hands: {
    ready: '点图上任何一样东西看详情，或者从对话下面挑一句问。',
    ask: '答案是按现在这一版算的。点「依据」，看它走过图上哪些地方。',
    gap: '它答不了，把缺的那一条放进了「待确认」。',
    data: '系统里没有退货记录。没有数据，图补得再全也答不了。',
    draft: '选一个说法，再确认。选错也没关系，核对会拦。',
    hold: '没有确认的不算数，图不变，AI 继续说不知道。',
    worse: '变差了，拦下，新版没有换上。重新选一个。',
    better: '没有变差，可以换上。',
    same: '没有变差，可以换上，但那句话还是答不了。也可以重新选。',
    adopt: '换上了。再问一遍，看答案变没变。',
    rollback: '退回上一版了。同一句话再问一遍，答案会跟着变。',
    set: '数字改了，再问就按新的数算。',
    send: '页面只是示意，没有真的发出去。',
  },
  /** 没有脚本时，用文字讲完 */
  still: { heading: '补上三处以后', before: '补之前', add: '补上', after: '补之后', score: (a: number, b: number) => `同一批 10 道题，答得出的从 ${a} 道到 ${b} 道。AI 模型没换。` },
};

/** 少一样会怎样 */
export const missing = {
  heading: '少一样会怎样',
  intro: '同一句话，换三种情况再问。',
  things: { data: '数据', ontology: '业务本体', model: 'AI 模型' },
  roles: { data: '发生过什么', ontology: '是什么、什么关系、谁能做什么', model: '听懂问题，沿着关系找答案' },
  on: '接上了',
  off: '没有',
  look: '自己查',
  cases: [
    { name: '少了业务本体', has: ['data', 'model'], result: '答不了', text: '三张表都查得到，可是「蓝色水杯」「杯-07」「B7 蓝杯」是不是一样东西，「预留」能不能动，我都不知道。', rows: 'raw' },
    { name: '少了 AI 模型', has: ['data', 'ontology'], result: '答得了，要自己查', text: '没有 AI 听你说话。关系都在图上，你得自己一条条看，再自己算。', rows: 'steps' },
    { name: '三样都有', has: ['data', 'ontology', 'model'], result: '直接答出来', text: '', rows: 'answer' },
  ] as { name: string; has: ('data' | 'ontology' | 'model')[]; result: string; text: string; rows: 'raw' | 'steps' | 'answer' }[],
  raw: ({ order, stock, buy }: Tables) => [['订单系统', `${order.item}，要 ${order.need} 个`], ['仓库系统', `${stock.code}，存货 ${stock.have}，预留 ${stock.held}`], ['采购表格', `${buy.item}，${buy.count} 个，${buy.due} 日到`]] as [string, string][],
  steps: ({ order, stock, buy }: Tables) => [['订单', `要 ${order.need} 个${order.item}`], ['库存', `${stock.have} − ${stock.held}，还能发 ${stock.have - stock.held} 个`], ['采购单', `补 ${buy.count} 个，${buy.due} 日到`]] as [string, string][],
};

/** 不是加个聊天框 */
export const shared = {
  heading: '不是加个聊天框',
  intro: '在老系统旁边加聊天框，AI 只能看到表。这里人和 AI 看的是同一份说明，改一处，用到它的地方一起变。这种做法叫 AI native：从一开始就按人和 AI 一起用来设计。',
  field: '库存 · 预留',
  pick: '这一栏的说明',
  meta: [['现在的值', '15'], ['来自', '仓库系统 · 库存表'], ['由谁确认', '仓库主管']] as [string, string][],
  options: [
    { value: 'promised', name: '已经答应给别人，不能动' },
    { value: 'spare', name: '先占着，急单可以动用' },
  ] as const,
  places: {
    look: { name: '查数', ask: '还能发多少？', text: (left: number) => `还能发 ${left} 个。` },
    board: { name: '看板', text: (left: number, have: number) => `能发 ${left}，存货 ${have}` },
    alert: { name: '提醒', text: (low: boolean) => (low ? '不到 10 个了，该补货' : '够用，不提醒') },
    act: { name: 'AI 能做的事', text: (left: number) => `可以提议发 ${left} 个以内，等人确认` },
  },
  changed: (left: number) => `四处都变了：能发 ${left} 个`,
};

/** 凭什么敢用。moment 是跳到主画面里的哪一刻 */
export const trust = {
  heading: '凭什么敢用',
  items: [
    { title: '没人说明过的，不猜', text: '它会直说「不能判断」，并指出缺哪一条说明。', moment: 'unknown', link: '看它说不能判断' },
    { title: '要改东西的，只提议', text: '话写好、单子填好，本人点了确认才做。', moment: 'confirm', link: '看它等人确认' },
    { title: '新版核对过才换上', text: '原来会的题答错一道，就不换。换上以后发现不对，也可以退回。', moment: 'blocked', link: '看它把错的拦下' },
    { title: '每个人只能问到自己有权看的', text: '这是设计原则，上面的画面里没有做。', moment: null, link: '' },
  ] as { title: string; text: string; moment: 'unknown' | 'confirm' | 'blocked' | null; link: string }[],
};

export const page = {
  about: '到哪一步了',
  asks: '想弄明白的问题',
};

/** 首页那一块 */
export const homeBlock = {
  title: 'AI 模型可以换，懂业务的图归你们',
  text: '老员工才说得清的事，用一次，补一点。图越用越全，AI 就能多答一句。',
  button: '看它怎么越用越懂',
  status: '实验中，画面为示意，数字是编的',
  /** 四个画面各问哪一句 */
  asks: ['free', 'free', 'when', 'remind'] as QuestionId[],
  pause: '暂停',
  play: '继续',
  again: '重播',
};
