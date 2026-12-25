/** 水杯那个例子（这张单能发货吗）的状态：在共用的 core.ts 上，加改数字、改成已到货、发出那句话。
    答案和成绩由 rules.ts 现算，字在 data/ontology-demo.ts。改了要跑 npm test */
import { createCore, type Action as CoreAction, type Kinds, type Pick, type SpotRule, type State as CoreState } from './core.ts';
import { ask, exam, type NodeId, type Ontology, type PartId, type QuestionId, type Spot, type Tables, type ThingId, type Who } from './rules.ts';

export { current, draftOf, previous, type Pick, type Pane } from './core.ts';
export type { SideId, ThingId } from './rules.ts';

export interface Cups extends Kinds { tables: Tables; ontology: Ontology; question: QuestionId; spot: Spot; thing: ThingId; part: PartId; who: Who; more: { sent: boolean } }
export type State = CoreState<Cups>;
export type Action = CoreAction<Cups>
  | { do: 'set'; field: 'have' | 'held'; value: number }
  | { do: 'arrive'; on: boolean }
  | { do: 'reset' }
  | { do: 'send'; key: number };

export const spots: Record<Spot, SpotRule<Cups> & { on: NodeId }> = {
  note: { on: 'stock', question: 'free', by: 'keeper', patches: [(o) => ({ ...o, held: 'promised' }), (o) => ({ ...o, held: 'elsewhere' })] },
  link: { on: 'buy', question: 'when', by: 'buyer', patches: [(o, t) => ({ ...o, same: { ...o.same, [t.buy.item]: t.stock.code } }), (o, t) => ({ ...o, same: { ...o.same, [t.buy.item]: null } })] },
  action: { on: 'maker', question: 'remind', by: 'lead', patches: [(o) => ({ ...o, remind: 'buyer' }), (o) => ({ ...o, remind: 'ai' })] },
};
export const spotIds = Object.keys(spots) as Spot[];
export const FIRST = 12;

/** 一开始：六样东西和四条关系都在，也确认过订单里的「蓝色水杯」就是「杯-07」 */
export const start = ({ order, stock }: Tables): Ontology => ({ same: { [order.item]: stock.code } });
export const build = (tables: Tables, picks: Partial<Record<Spot, Pick>>) =>
  spotIds.reduce((o, spot) => (picks[spot] === undefined ? o : spots[spot].patches[picks[spot]](o, tables)), start(tables));

export const isTrial = ({ base, tables }: State) => base.stock.have !== tables.stock.have || base.stock.held !== tables.stock.held || base.buy.arrived !== tables.buy.arrived;
/** 这一处补上了没有。link 确认过是另一种东西，也算有说明 */
export const known = ({ held, same, remind }: Ontology, tables: Tables, spot: Spot) => (spot === 'note' ? held !== undefined : spot === 'action' ? remind !== undefined : same[tables.buy.item] !== undefined);

const nodes: string[] = ['order', 'client', 'product', 'stock', 'buy', 'maker'] satisfies NodeId[];
const core = createCore<Cups>({ spots, exam, ask, trial: isTrial, isNode: (id) => nodes.includes(id) });
export const { waiting } = core;

const within = (value: number, most: number) => Math.min(most, Math.max(0, Math.round(Number.isFinite(value) ? value : 0)));

export function act(state: State, action: Action): State {
  const { stock, buy } = state.tables;
  switch (action.do) {
    // 到货的那一批也在存货里，所以能填到的上限跟着高
    case 'set':
      return { ...state, tables: { ...state.tables, stock: { ...stock, [action.field]: within(action.value, 99 + (action.field === 'have' && buy.arrived ? buy.count : 0)) } }, picked: 'stock', lit: ['stock'], gap: undefined };
    // 到货就是进了仓库：采购表格改成已到货，仓库的存货同时加上这一批；改回来就减掉
    case 'arrive':
      if (buy.arrived === action.on) return state;
      return { ...state, tables: { ...state.tables, buy: { ...buy, arrived: action.on }, stock: { ...stock, have: within(stock.have + (action.on ? buy.count : -buy.count), 99 + buy.count) } }, picked: 'buy', lit: ['buy'], gap: undefined };
    case 'reset': return { ...state, tables: state.base, lit: state.picked === 'buy' ? ['buy'] : ['stock'] };
    // 只有采购员能点，而且还没到货
    case 'send':
      if (buy.arrived) return state;
      return { ...state, who: 'buyer', chat: state.chat.map((entry) => (entry.key === action.key && entry.answer.value === 'buyer' ? { ...entry, sent: true } : entry)) };
    default: return core.act(state, action);
  }
}

/** 前 count 处依次补上，都选对的那一种 */
export const complete = (state: State, count = spotIds.length) =>
  spotIds.slice(0, count).reduce((now, spot) => ([{ do: 'choose', spot, pick: 0 }, { do: 'confirm', spot }, { do: 'adopt', spot }] as const).reduce(act, now), state);

/** 刚打开：第 12 版在用，前面已经问过两句 */
export function begin(tables: Tables): State {
  const asked = (['client', 'need'] as const).reduce((state, id) => act(state, { do: 'ask', id }), core.open(tables, start(tables), FIRST, 'buyer', 'stock'));
  return { ...asked, lit: [], picked: 'stock', front: true };
}
