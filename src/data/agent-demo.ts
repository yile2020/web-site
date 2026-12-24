/** 首页智能体演示的全部内容。首屏（第一句话走到「等你确认」）由 AgentFlow.astro 写进 HTML，
    其余由 scripts/agent-demo.ts 按这里的步骤走。都是示例数据，不联网 */

/** hold 表示停下来、被拒绝或等人处理，显示成黄色 */
export type Step = { kind: string; name: string; note: string; hold?: boolean };
export type LogEntry = { what: string; result: string; hold?: boolean };
type Ending = { title: string; text: string };

export type Order = { id: string; item: string; quantity: string; person: string; state: string };
export const orders: Order[] = [
  { id: 'CG-1021', item: '滤芯', quantity: '40', person: '李工', state: '已入库' },
  { id: 'CG-1022', item: '密封圈', quantity: '200', person: '王工', state: '到货未入库' },
  { id: 'CG-1023', item: '轴承', quantity: '60', person: '李工', state: '未到货' },
  { id: 'CG-1024', item: '皮带', quantity: '40', person: '李工', state: '未到货' },
];

/** 写好但还没执行的改动，等本人确认 */
export type Draft = {
  rows: [name: string, value: string][];
  /** 确认前的记录 */
  waiting: string;
  /** 确认或拒绝后的记录 */
  done: string;
  /** 确认后改哪张单的哪一格 */
  change: { order: string; field: 'quantity' | 'state'; value: string };
  ending: Ending;
};

export type Scene = {
  id: string;
  /** 按钮上的字 */
  name: string;
  say: string;
  steps: (Step & { log?: LogEntry })[];
  /** 走完步骤以后：等确认、直接有结果，或者先让人选一张 */
  draft?: Draft;
  ending?: Ending;
  choices?: { label: string; step: Step; draft: Draft }[];
  next: { id: string; label: string };
};

const saved = '写好了，还没有保存';

/** 数量改成 80 的那张单，轴承和皮带只差名称和原来的数量 */
function quantityChoice({ id, item, quantity }: Order) {
  return {
    label: `${id}　${item}，现在 ${quantity} 个`,
    step: { kind: '写', name: `改 ${id} 的数量`, note: saved },
    draft: {
      rows: [[`采购单 ${id}`, item], ['数量', `${quantity} → 80`]],
      waiting: `让智能体修改 ${id}`,
      done: `${id} 数量改为 80`,
      change: { order: id, field: 'quantity', value: '80' },
      ending: { title: '改好了，只改了这一张', text: `${item}从 ${quantity} 个变成 80 个，另一张没有动。` },
    } satisfies Draft,
  };
}

export const scenes: [Scene & { draft: Draft }, ...Scene[]] = [
  {
    id: 'missing',
    name: '查漏了的，帮我补上',
    say: '到货的都入库了吗？没入的帮我建好入库单。',
    steps: [
      { kind: '查', name: '查采购单', note: '4 张，1 张到货后还没入库', log: { what: '让智能体查询采购单', result: '成功' } },
      { kind: '比', name: '核对数量', note: '密封圈，订 200 个，到 200 个' },
      { kind: '写', name: '起草入库单', note: saved },
    ],
    draft: {
      rows: [['新建入库单', '密封圈 200 个'], ['采购单 CG-1022', '未入库 → 已入库']],
      waiting: '让智能体起草入库单',
      done: '新建入库单，密封圈 200 个',
      change: { order: 'CG-1022', field: 'state', value: '已入库' },
      ending: { title: '入库单建好了', text: '采购单 CG-1022 从「到货未入库」变成「已入库」，记录里写着是你确认的。' },
    },
    next: { id: 'price', label: '再试试：看看不该看的' },
  },
  {
    id: 'price',
    name: '看看不该看的',
    say: '把这几张单的采购价发给我。',
    steps: [
      { kind: '查', name: '用小陈的身份去查', note: '系统按他的权限返回数据' },
      { kind: '停', name: '采购价：没有权限', note: '系统没有给，智能体也就拿不到', hold: true, log: { what: '让智能体查询采购价', result: '已拒绝', hold: true } },
    ],
    ending: { title: '你看不到的，它也看不到', text: '它不会猜一个数字给你，只会告诉你没有权限，需要时去找采购部。这次被拒绝也留了记录。' },
    next: { id: 'unclear', label: '再试试：说得不清楚会怎样' },
  },
  {
    id: 'unclear',
    name: '说得不清楚',
    say: '李工那张采购单，数量改成 80。',
    steps: [
      { kind: '查', name: '找李工的采购单', note: '有 3 张，1 张已经入库，不能再改', log: { what: '让智能体查询采购单', result: '成功' } },
      { kind: '问', name: '还剩 2 张，你说的是哪张？', note: '分不清就先问，不替你猜', hold: true },
    ],
    choices: orders.filter(({ person, state }) => person === '李工' && state === '未到货').map(quantityChoice),
    next: { id: 'missing', label: '回到开头那句' },
  },
];

export const waitingResult = '等本人确认';
export const refused = {
  result: '本人没同意，未执行',
  ending: { title: '好，什么都没有改', text: '系统里的数据和刚才一样。你不点确认，它就不会动。' },
};
export const unchanged = '还没有改动';

/** 演示里固定的几句，首屏和脚本共用 */
export const demoText = {
  user: '小陈',
  says: '你说',
  plan: '将要做的事',
  no: '先不做',
  yes: '确认执行',
  changed: '刚刚改了 1 处',
  confirmed: '本人已确认',
  choose: '选一张',
  /** 读屏念的时候，几项之间的分隔 */
  comma: '，',
  colon: '：',
  semicolon: '；',
  stop: '。',
};
