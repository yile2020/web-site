/** 「亲手转一圈」的规则：几张小表，加一份业务本体，按关系推出答案。
    这里只有结构和规则，没有一句给人看的话；字在 data/ontology-demo.ts。改了要跑 npm test */

/** 图上的六样东西 */
export type NodeId = 'order' | 'client' | 'product' | 'stock' | 'buy' | 'maker';
/** 开始时就有的四条关系 */
export const links = [['order', 'client'], ['order', 'product'], ['product', 'stock'], ['buy', 'maker']] as const satisfies readonly (readonly [NodeId, NodeId])[];
type LinkId = 'order-client' | 'order-product' | 'product-stock' | 'buy-maker';
/** 三圈各补一处：「预留」的说明、采购单到产品的关系、催供应商这个动作 */
export type Spot = 'note' | 'link' | 'action';
export type PartId = NodeId | LinkId | Spot;

/** 数据：发生过什么 */
export interface Tables {
  order: { id: string; client: string; item: string; need: number };
  stock: { code: string; have: number; held: number };
  buy: { id: string; maker: string; item: string; count: number; planned: number; due: number };
  /** 考试的标准答案，人写的，不从规则里推。没有数据的那题是 null */
  key: Record<QuestionId, string | number | null>;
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

export type QuestionId = 'have' | 'client' | 'need' | 'maker' | 'auto' | 'free' | 'ship' | 'when' | 'remind' | 'returned';
/** value 用来对答案，null 是答不了；say 和 with 用来说成一句话；path 是依次用到的点和线 */
export interface Answer {
  value: string | number | null;
  say: string;
  with: Record<string, string | number>;
  path: PartId[];
  /** 答不了时，缺的是哪一处 */
  gap?: Spot | 'data';
}

/** 仓库一共有多少，能发多少（可能是负数：答应出去的比存货还多）。没人说明过「预留」就没有 left */
function count({ stock }: Tables, { held }: Ontology) {
  const total = stock.have + (held === 'elsewhere' ? stock.held : 0);
  return { total, left: held && total - (held === 'promised' ? stock.held : 0) };
}

const toStock: PartId[] = ['product', 'product-stock', 'stock'];
const toOrderStock: PartId[] = ['order', 'order-product', ...toStock];

const rules: Record<QuestionId, (t: Tables, o: Ontology) => Answer> = {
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
    const { count: coming, due, item } = t.buy;
    const linked = o.same[item] === t.stock.code;
    const base = { need, left: Math.max(0, left ?? 0), coming, due, item };
    if (left === undefined) return { value: null, say: linked ? 'whenUnsure' : 'whenNothing', with: base, path: linked ? [...toOrderStock, 'link', 'buy'] : toOrderStock, gap: 'note' };
    if (left >= need) return { value: 'now', say: 'whenNow', with: base, path: [...toOrderStock, 'note'] };
    if (!linked) return { value: null, say: o.same[item] === null ? 'whenOther' : 'whenNoSupply', with: base, path: [...toOrderStock, 'note'], gap: 'link' };
    const short = need - (left + coming);
    return { value: short > 0 ? `short ${short}` : due, say: short > 0 ? 'whenStillShort' : 'when', with: { ...base, short }, path: [...toOrderStock, 'note', 'link', 'buy'] };
  },
  remind(_, { remind }): Answer {
    if (!remind) return { value: null, say: 'remindUnknown', with: {}, path: ['buy', 'buy-maker', 'maker'], gap: 'action' };
    return { value: remind, say: remind === 'buyer' ? 'remind' : 'remindDirect', with: {}, path: ['buy', 'buy-maker', 'maker', 'action'] };
  },
  // 三张表里都没有退货。补多少关系也没用
  returned: () => ({ value: null, say: 'returned', with: {}, path: ['client'], gap: 'data' }),
};
export const ask = (id: QuestionId, tables: Tables, ontology: Ontology) => rules[id](tables, ontology);

/** 考试：同一批题，成绩是拿答案和标准答案对出来的 */
export const paper: QuestionId[] = ['have', 'client', 'need', 'maker', 'auto', 'free', 'ship', 'when', 'remind', 'returned'];
/** right 答对，wrong 答错，blank 答不了 */
export type Mark = 'right' | 'wrong' | 'blank';
export const exam = (tables: Tables, ontology: Ontology) => paper.map((id) => {
  const answer = ask(id, tables, ontology);
  const mark: Mark = answer.value === null ? 'blank' : answer.value === tables.key[id] ? 'right' : 'wrong';
  return { id, answer, mark };
});
export type Results = ReturnType<typeof exam>;
export const score = (results: Results) => results.filter(({ mark }) => mark === 'right').length;

/** 新版和旧版比：有一题由对变错就是 worse，不能换上 */
export function compare(before: Results, after: Results) {
  const lost = after.flatMap(({ mark }, i) => (before[i]!.mark === 'right' && mark !== 'right' ? [i] : []));
  const gained = after.flatMap(({ mark }, i) => (before[i]!.mark !== 'right' && mark === 'right' ? [i] : []));
  return { lost, gained, verdict: lost.length > 0 ? ('worse' as const) : gained.length > 0 ? ('better' as const) : ('same' as const) };
}
