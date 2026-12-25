/** 业务本体主画面的规则：几张小表，加一份业务本体，按关系推出答案。
    这里只有结构和规则，没有一句给人看的话；字在 data/ontology-demo.ts。改了要跑 npm test */
import { compare, markOf, score, type Answer as Reply, type Mark } from './core.ts';

/** 图上的六样东西 */
export type NodeId = 'order' | 'client' | 'product' | 'stock' | 'buy' | 'maker';
/** 开始时就有的四条关系 */
export const links = [['order', 'client'], ['order', 'product'], ['product', 'stock'], ['buy', 'maker']] as const satisfies readonly (readonly [NodeId, NodeId])[];
type LinkId = 'order-client' | 'order-product' | 'product-stock' | 'buy-maker';
/** 三圈各补一处：「预留」的说明、采购单到产品的关系、催供应商这个动作 */
export type Spot = 'note' | 'link' | 'action';
export type PartId = NodeId | LinkId | Spot;
/** 同一家公司里的其他东西。只看字段，不参与计算 */
export type SideId = 'delivery' | 'invoice' | 'price' | 'bin' | 'address' | 'payment';
export type ThingId = NodeId | SideId;
/** 身份：采购员、采购主管、销售、仓库主管 */
export type Who = 'buyer' | 'lead' | 'sales' | 'keeper';
/** 进价只有采购的人看得到 */
export const seesCost = (who: Who) => who === 'buyer' || who === 'lead';

/** 数据：发生过什么 */
export interface Tables {
  order: { id: string; client: string; item: string; need: number };
  stock: { code: string; have: number; held: number };
  /** cost 是进价。arrived 到货以后，仓库那张表的存货已经加上了这一批 */
  buy: { id: string; maker: string; item: string; count: number; planned: number; due: number; cost: number; arrived: boolean };
  /** 以前每次到货：采购表格写了几个，仓库同一天入库几个 */
  arrivals: { date: string; bought: number; stored: number }[];
  /** 考试的标准答案，人写的，不从规则里推。没有数据的那题是 null */
  key: Record<PaperId, string | number | null>;
}

/** 「预留」是什么意思：已经答应给别人；放在别的仓库；只是先占着，急单可以用 */
export type Held = 'promised' | 'elsewhere' | 'spare';
/** 业务本体：是什么、什么关系、谁能做什么 */
export interface Ontology {
  /** 每个系统里的叫法，对应哪一个产品编号；null 是确认过的「另一种东西」 */
  same: Record<string, string | null>;
  held?: Held;
  /** 谁能催供应商：采购员确认后才发；AI 直接发 */
  remind?: 'buyer' | 'ai';
}

export type PaperId = 'have' | 'client' | 'need' | 'maker' | 'auto' | 'free' | 'ship' | 'when' | 'remind' | 'returned';
/** 进价和付款两句只是能问，不进核对的 10 道题 */
export type QuestionId = PaperId | 'cost' | 'pay';
export type Answer = Reply<PartId, Spot, ThingId>;

/** 仓库一共有多少，能发多少（可能是负数：答应出去的比存货还多）。没人说明过「预留」就没有 left */
function count({ stock }: Tables, { held }: Ontology) {
  const total = stock.have + (held === 'elsewhere' ? stock.held : 0);
  return { total, left: held && total - (held === 'promised' ? stock.held : 0) };
}

const toStock: PartId[] = ['product', 'product-stock', 'stock'];
const toOrderStock: PartId[] = ['order', 'order-product', ...toStock];

const rules: Record<QuestionId, (t: Tables, o: Ontology, who: Who) => Answer> = {
  have(t, o): Answer {
    const { total } = count(t, o);
    return { value: total, say: 'have', with: { total }, path: o.held === 'elsewhere' ? [...toStock, 'note'] : toStock };
  },
  client: ({ order }) => ({ value: order.client, say: 'client', with: { client: order.client }, path: ['order', 'order-client', 'client'] }),
  need: ({ order }) => ({ value: order.need, say: 'need', with: { need: order.need }, path: ['order'] }),
  maker: ({ buy }) => ({ value: buy.maker, say: 'maker', with: { maker: buy.maker }, path: ['buy', 'buy-maker', 'maker'] }),
  auto: (_, { remind }) => ({ value: remind === 'ai' ? 'yes' : 'no', say: remind === 'ai' ? 'autoYes' : 'autoNo', with: {}, path: remind ? ['maker', 'action'] : ['maker'] }),
  free(t, o): Answer {
    const { total, left } = count(t, o);
    const { have, held } = t.stock;
    if (left === undefined) return { value: null, say: 'freeUnknown', with: { have, held }, path: toStock, gap: 'note' };
    const say = o.held !== 'promised' ? (o.held === 'spare' ? 'freeSpare' : 'freeElsewhere') : left < 0 ? 'freeOver' : 'free';
    return { value: Math.max(0, left), say, with: { left: Math.max(0, left), total, have, held, over: -left }, path: [...toStock, 'note'] };
  },
  ship(t, o): Answer {
    const { left } = count(t, o);
    if (left === undefined) return { value: null, say: 'shipUnknown', with: {}, path: toOrderStock, gap: 'note' };
    const short = t.order.need - Math.max(0, left);
    return { value: short > 0 ? `short ${short}` : 'yes', say: short > 0 ? 'shipShort' : 'shipYes', with: { short }, path: [...toOrderStock, 'note'] };
  },
  when(t, o): Answer {
    const { left } = count(t, o);
    const { need } = t.order;
    const { count: coming, due, item, arrived } = t.buy;
    const linked = o.same[item] === t.stock.code;
    const base = { need, left: Math.max(0, left ?? 0), coming, due, item };
    // 货已经进了仓库，就在存货里，不能再加一遍
    if (left === undefined && arrived) return { value: null, say: 'whenArrivedUnsure', with: base, path: toOrderStock, gap: 'note' };
    if (left === undefined) return { value: null, say: linked ? 'whenUnsure' : 'whenNothing', with: base, path: linked ? [...toOrderStock, 'link', 'buy'] : toOrderStock, gap: 'note' };
    if (left >= need) return { value: 'now', say: 'whenNow', with: base, path: [...toOrderStock, 'note'] };
    if (arrived) return { value: `short ${need - Math.max(0, left)}`, say: 'whenArrivedShort', with: { ...base, short: need - Math.max(0, left) }, path: [...toOrderStock, 'note'] };
    if (!linked) return { value: null, say: o.same[item] === null ? 'whenOther' : 'whenNoSupply', with: base, path: [...toOrderStock, 'note'], gap: 'link' };
    const short = need - (left + coming);
    return { value: short > 0 ? `short ${short}` : due, say: short > 0 ? 'whenStillShort' : 'when', with: { ...base, short }, path: [...toOrderStock, 'note', 'link', 'buy'] };
  },
  remind({ buy }, { remind }): Answer {
    // 还没到货才催。到了就不用，跟谁来催没有关系
    if (buy.arrived) return { value: 'arrived', say: 'remindArrived', with: {}, path: ['buy'], see: 'maker', tier: 'ask' };
    if (!remind) return { value: null, say: 'remindUnknown', with: {}, path: ['buy', 'buy-maker', 'maker'], gap: 'action' };
    return { value: remind, say: remind === 'buyer' ? 'remind' : 'remindDirect', with: {}, path: ['buy', 'buy-maker', 'maker', 'action'], tier: remind === 'buyer' ? 'ask' : 'free' };
  },
  // 三张表里都没有退货。补多少关系也没用
  returned: () => ({ value: null, say: 'returned', with: {}, path: ['client'], gap: 'data' }),
  cost: ({ buy }, _, who): Answer => (seesCost(who)
    ? { value: buy.cost, say: 'cost', with: { cost: buy.cost, count: buy.count, sum: buy.cost * buy.count }, path: ['buy'], secret: true }
    : { value: null, say: 'costHidden', with: {}, path: ['buy'], denied: true }),
  pay: ({ buy }) => ({ value: 'never', say: 'pay', with: { id: buy.id }, path: ['buy'], see: 'payment', tier: 'never' }),
};
export const ask = (id: QuestionId, tables: Tables, ontology: Ontology, who: Who = 'buyer') => rules[id](tables, ontology, who);

/** 采购表格和仓库同一天的个数对得上几次 */
export const matches = ({ arrivals }: Tables) => arrivals.filter(({ bought, stored }) => bought === stored).length;

/** 考试：同一批题，成绩是拿答案和标准答案对出来的 */
export const paper: PaperId[] = ['have', 'client', 'need', 'maker', 'auto', 'free', 'ship', 'when', 'remind', 'returned'];
export const exam = (tables: Tables, ontology: Ontology) => paper.map((id) => {
  const answer = ask(id, tables, ontology);
  return { id, answer, mark: markOf(answer.value, tables.key[id]) };
});
export type Results = ReturnType<typeof exam>;
export { compare, score, type Mark };
