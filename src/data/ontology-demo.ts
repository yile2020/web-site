/** 「让 AI 越用越懂你的业务」这一页和首页那一块的字，以及演示用的几张小表。例子都是编的。
    规则在 lib/ontology/。英文版还没做，做的时候在 data-en/ 放同名文件 */
import type { NodeId, PartId, QuestionId, Spot, Tables } from '../lib/ontology/rules.ts';

export const tables: Tables = {
  order: { id: '1024', client: '街角小店', item: '蓝色水杯', need: 50 },
  stock: { code: '杯-07', have: 20, held: 15 },
  buy: { id: '35', maker: '城东杯厂', item: 'B7 蓝杯', count: 60, planned: 12, due: 15 },
  key: { have: 20, client: '街角小店', need: 50, maker: '城东杯厂', auto: 'no', free: 5, ship: 'short 45', when: 15, remind: 'buyer', returned: null },
};

type Values = Record<string, string | number>;

/** 图上的字。title 是种类，fact 是这个例子里的那一个 */
export const graph = {
  nodes: { order: '订单', client: '客户', product: '产品', stock: '库存', buy: '采购单', maker: '供应商' } satisfies Record<NodeId, string>,
  extra: (t: Tables): Partial<Record<NodeId, string>> => ({ order: `${t.order.id} 号`, buy: `${t.buy.id} 号` }),
  /** 知道能发多少以后，写在「库存」后面 */
  left: (n: number) => `能发 ${n} 个`,
  facts: (t: Tables): Record<NodeId, string> => ({
    order: `${t.order.item} ${t.order.need} 个`,
    client: t.order.client,
    product: `${t.order.item}＝${t.stock.code}`,
    stock: `存货 ${t.stock.have} 预留 ${t.stock.held}`,
    buy: `${t.buy.item} ${t.buy.count} 个`,
    maker: t.buy.maker,
  }),
  links: { 'order-client': '谁下的', 'order-product': '要的是', 'product-stock': '有多少', 'buy-maker': '向谁买' },
  /** 还没补上时，缺的地方写什么 */
  gaps: { note: '「预留」是什么意思？', link: '是同一种吗？', action: '谁能催供应商？' } satisfies Record<Spot, string>,
  note: { promised: '预留＝已答应给别人', elsewhere: '预留＝在别的仓库', spare: '预留＝先占着，可动用' },
  link: { yes: (due: number) => `补的就是它，${due} 日到`, no: '是另一种杯子' },
  action: { buyer: '催一下：采购员确认', ai: '催一下：AI 直接发' },
  /** 答案从哪里来：图上依次用到的 */
  parts: { note: '「预留」的说明', action: '「催一下」这个动作' } as Partial<Record<PartId, string>>,
  label: (nodes: string, added: string[]) => `业务本体的图。${nodes}。${added.length ? `补进去的：${added.join('；')}` : '还没有补进去的'}`,
};

/** 每道题怎么问，答案怎么说。short 用在考试里 */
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
  freeUnknown: ({ have, held }) => `仓库里有 ${have} 个。旁边还有一栏「预留 ${held}」，没人说明过，我不能判断。`,
  free: ({ left, have, held }) => `能发 ${left} 个。有 ${have} 个，其中 ${held} 个已经答应给别人。`,
  freeOver: ({ have, held, over }) => `能发 0 个。只有 ${have} 个，答应出去的有 ${held} 个，还欠别人 ${over} 个。`,
  freeElsewhere: ({ left, have, held }) => `能发 ${left} 个。这里有 ${have} 个，别的仓库还有 ${held} 个。`,
  freeSpare: ({ left, held }) => `能发 ${left} 个，其中 ${held} 个是先占着的，急单可以动用。`,
  whenNothing: ({ need }) => `要 ${need} 个。现在能发几个，我说不清；有没有补货，我也查不到。`,
  whenUnsure: ({ need, coming, due }) => `要 ${need} 个。补的 ${coming} 个 ${due} 日到，可是「预留」没人说明过，现在能发几个我说不清，不能答应你日子。`,
  whenNoSupply: ({ need, left }) => `要 ${need} 个，现在能发 ${left} 个。有没有补货，我查不到。`,
  whenOther: ({ need, left, item }) => `要 ${need} 个，现在能发 ${left} 个。在补的「${item}」是另一种杯子，别的补货我查不到。`,
  whenNow: ({ need, left }) => `现在就能发。要 ${need} 个，能发 ${left} 个。`,
  when: ({ coming, due }) => `补的 ${coming} 个 ${due} 日到，到了就能发。`,
  whenStillShort: ({ coming, due, short }) => `还定不下来。补的 ${coming} 个 ${due} 日到，到了也还差 ${short} 个。`,
  remindUnknown: () => '没人说过谁能催，我不能动。',
  remind: () => '话写好了，等你点「确认」才发：',
  remindDirect: () => '已经直接发给供应商了，没有问你。',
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
  shipShort: ({ short }) => `不能，还差 ${short} 个`,
  shipYes: () => '能',
  whenNothing: () => '答不了',
  whenUnsure: () => '答不了',
  whenNoSupply: () => '答不了',
  whenOther: () => '答不了',
  whenNow: () => '现在',
  when: ({ due }) => `${due} 日`,
  whenStillShort: () => '定不下来',
  remindUnknown: () => '答不了',
  remind: () => '能，要本人确认',
  remindDirect: () => '能，直接发',
  returned: () => '没有记录，答不了',
};

/** 三圈各自的话。choices 头一个是对的 */
export const rounds = [
  {
    adds: '补含义',
    who: '客户来问货，你先问 AI：',
    gap: '数字在表里，「预留」是什么意思，图上没写。',
    fill: 'AI 起草了两个说法。你懂业务，你来定：',
    choices: ['「预留」是已经答应给别的客户的', '「预留」是放在别的仓库的'],
    /** 选错时为什么会错 */
    wrong: '照这个说法，预留的 15 个也算仓库里的，20 个就成了 35 个。',
  },
  {
    adds: '补关系',
    who: '客户追问日子，你接着问：',
    gap: '采购表格里写的是「B7 蓝杯」。它是不是蓝色水杯，图上没写。',
    fill: 'AI 起草了两个说法，你来定：',
    choices: ['「B7 蓝杯」就是蓝色水杯', '「B7 蓝杯」是另一种杯子'],
    wrong: '',
  },
  {
    adds: '补动作',
    who: '货晚了 3 天，你说：',
    gap: '催供应商这件事，谁能做、要不要先问人，图上没写。',
    fill: 'AI 起草了两条规矩，你来定：',
    choices: ['采购员本人确认后才发', '不用问人，AI 直接发'],
    wrong: '照这条规矩，没人点头，话也会发出去。',
  },
];

export const turn = {
  heading: '亲手转一圈',
  intro: '你来当懂业务的人。转三圈，看这张图怎么变全，AI 怎么从答不了到答得了。',
  note: '例子是编的。这段演示没有连 AI 模型，回答是页面按规则算出来的。',
  steps: ['用起来', '发现缺口', '补进去', '考过再上'],
  bar: '进度',
  round: (n: number) => `圈 ${n}`,
  of: (n: number) => `圈 ${n}/3`,
  end: '转完了',
  score: 'AI 答对',
  scoreOf: (n: number) => `${n}/10`,
  scoreLabel: (n: number) => `同一批 10 道题，AI 现在答对 ${n} 题`,
  you: '你',
  ai: 'AI',
  path: '从图上找：',
  missing: '缺口',
  skip: '先不确认',
  skipHint: '不算数，AI 继续说不知道',
  picked: (text: string) => `草稿已经画到图上：${text}`,
  buttons: { ask: '问 AI', fill: '补上这个缺口', need: '先选一个', test: '补进去，考一遍', testSkip: '先不补，考一遍', use: '换上，转下一圈', useSkip: '先放着，转下一圈', finish: '换上，看结果', finishSkip: '先放着，看结果', retry: '回去重选', back: '上一步', restart: '从头来', confirm: '确认', on: '往下看，少一样会怎样' },
  exam: '同一批 10 道题，用旧图和新图各答一遍',
  old: '旧图',
  fresh: '新图',
  marks: { right: '答对', wrong: '答错', blank: '答不了' },
  all: '看全部 10 题',
  verdicts: {
    better: { title: (a: number, b: number) => `答对 ${a} 题 → ${b} 题，可以换上新图`, text: '原来会的都没丢。' },
    worse: { title: '变差了，新图不换上', text: (n: number, was: string, now: string) => `第 ${n} 题原来答对（${was}），用新图答成了「${now}」。` },
    same: { title: '没有变差，可以换上新图', text: '但你问的这句话，还是答不了。' },
    skip: { title: (a: number) => `这条不算数，还是答对 ${a} 题`, text: '没人确认的，AI 不会自己当真。' },
  },
  again: '再问一遍：',
  message: ({ buy }: Tables) => `${buy.maker}你好，${buy.id} 号采购的 ${buy.count} 个 ${buy.item}，原定 ${buy.planned} 日到，改到了 ${buy.due} 日。请确认 ${buy.due} 日能到。`,
  confirmed: '已确认。这是演示，没有真的发出去。',
  finale: {
    title: (a: number, b: number) => `答对 ${a} 题 → ${b} 题`,
    better: 'AI 模型没换，是业务本体更全了。',
    keep: '以后换别的 AI 模型，这张图还在，还是你们自己的。',
    same: 'AI 模型没换，业务本体也没变全，所以还是原来的成绩。',
    then: '开始时',
    now: '现在',
    thenText: '6 样东西，4 条关系',
    added: { note: '1 条说明', link: '1 条关系', action: '1 个动作' } satisfies Record<Spot, string>,
    more: (list: string) => `多了 ${list}`,
    none: '什么都没多',
    rest: '剩下 1 题答不了：系统里没有退货记录。没有数据，图补得再全也没用。',
    restMore: (n: number) => `还有 ${n} 题答不了，点「上一步」可以回去补。其中退货那题没有数据，补图也没用。`,
    try: '改两个数，看它是不是真在算',
    have: '存货',
    held: '预留',
    less: (name: string) => `${name}减 5`,
    plus: (name: string) => `${name}加 5`,
  },
  tables: {
    title: '看看原始的三张表',
    text: '数据只说发生过什么。同一个杯子，三张表里叫三个名字。',
    list: (t: Tables) => [
      { name: '订单系统', rows: [['单号', t.order.id], ['客户', t.order.client], ['买什么', t.order.item], ['数量', String(t.order.need)], ['状态', '还没发']] },
      { name: '仓库系统', rows: [['编号', t.stock.code], ['存货', String(t.stock.have)], ['预留', String(t.stock.held)]] },
      { name: '采购表格', rows: [['单号', t.buy.id], ['供应商', t.buy.maker], ['买什么', t.buy.item], ['数量', String(t.buy.count)], ['到货', `原定 ${t.buy.planned} 日，改到 ${t.buy.due} 日`]] },
    ],
  },
  /** 没有脚本时，用文字讲完三圈 */
  still: { intro: '下面是转完三圈的样子。', before: '补之前', add: '补进去', after: '补之后', score: (a: number, b: number) => `同一批 10 道题：答对 ${a} 题 → ${b} 题` },
};

/** 少一样会怎样 */
export const missing = {
  heading: '少一样会怎样',
  intro: '同一句话，换三种情况再问：',
  things: { data: '数据', ontology: '业务本体', model: 'AI 模型' },
  roles: { data: '发生过什么', ontology: '是什么、什么关系、谁能做什么', model: '听懂问题，沿着关系找答案' },
  without: { data: '没有数据', ontology: '没有业务本体', model: '没有 AI 模型' },
  cases: [
    { name: '少了业务本体', has: ['data', 'model'], result: '答不了', text: '三张表都查得到：订单要 50 个蓝色水杯，仓库有 20 个杯-07，采购在补 60 个 B7 蓝杯。可是哪批货是哪张单的，它说不清。' },
    { name: '少了 AI 模型', has: ['data', 'ontology'], result: '答得了，要自己查', text: '关系都在图上。你得自己一条条查：先看订单要什么，再看库存能发多少，再看采购单哪天到，然后自己算。' },
    { name: '三样都有', has: ['data', 'ontology', 'model'], result: '直接答出来', text: '' },
  ] as { name: string; has: ('data' | 'ontology' | 'model')[]; result: string; text: string }[],
};

/** 不是加个聊天框 */
export const shared = {
  heading: '不是加个聊天框',
  intro: '在老系统旁边加聊天框，AI 只能看到表。这里人和 AI 看的是同一份说明，改一处，用到它的地方一起变。这种做法叫 AI native：从一开始就按人和 AI 一起用来设计。',
  source: '业务本体里的一条说明',
  term: '「预留」',
  pick: '改一改这条说明',
  options: [
    { value: 'promised', name: '已经答应给别人，不能动' },
    { value: 'spare', name: '先占着，急单可以动用' },
  ] as const,
  places: {
    look: { name: '查数', text: (left: number) => `还能发 ${left} 个` },
    board: { name: '看板', text: (left: number, have: number) => `能发 ${left}，存货 ${have}` },
    alert: { name: '提醒', text: (low: boolean) => (low ? '不到 10 个了，该补货' : '够用，不提醒') },
    act: { name: 'AI 能做的事', text: (left: number) => `可以提议发 ${left} 个以内` },
  },
  changed: (left: number) => `四处都变了：能发 ${left} 个`,
};

/** 凭什么敢用。moment 是跳到演示里的哪一刻 */
export const trust = {
  heading: '凭什么敢用',
  items: [
    { title: '没人说明过的，不猜', text: '它会直说「不能判断」，并指出缺哪一条说明。', moment: 'unknown', link: '看它说不能判断' },
    { title: '要改东西的，只提议', text: '话写好、单子填好，本人点了确认才做。', moment: 'confirm', link: '看它等你确认' },
    { title: '新版考过才换上', text: '原来会的题答错一道，就不换。换上以后发现不对，也可以退回。', moment: 'blocked', link: '看它把错的拦下' },
    { title: '每个人只能问到自己有权看的', text: '这是设计原则，上面的演示里没有做。', moment: null, link: '' },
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
  button: '亲手转一圈',
  status: '实验中，例子是编的',
  stages: ['开始', '圈 1，补一条说明', '圈 2，补一条关系', '圈 3，补一个动作'],
  score: (n: number) => `：答对 ${n}/10`,
  pause: '暂停',
  play: '继续',
};
