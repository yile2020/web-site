/** 采购询价的状态：在共用的 core.ts 上，加开标、选定、调截止时间、撤回报价，和「谁做了什么」的记录。
    只能往前走：开过标的不能再改截止时间，也不能改报价。改了要跑 npm test */
import { createCore, current, type Action as CoreAction, type Kinds, type SpotRule, type State as CoreState } from '../core.ts';
import { ask, checkAll, exam, rfqIds, type NodeId, type Ontology, type PartId, type QuestionId, type Rfq, type RfqId, type Sheet, type Slot, type Spot, type Tables, type ThingId, type Who } from './rules.ts';

/** 说一句「都开标」以后弹出的确认单：查的结果、勾了哪几张、最后开了哪几张 */
interface More { sheet: Sheet; ticks: RfqId[]; opened: RfqId[]; [more: string]: unknown }
export interface Bids extends Kinds { tables: Tables; ontology: Ontology; question: QuestionId; spot: Spot; thing: ThingId; part: PartId; who: Who; more: More }
/** 办过的事：谁、什么时候。开标是 AI 提议、本人确认；选定是本人做的 */
export type Event = { time: string; who: Who } & ({ kind: 'open'; ids: RfqId[] } | { kind: 'award'; id: RfqId; short: string });
export interface State extends CoreState<Bids> {
  /** 报价那一列现在看的是哪一张询价单的 */
  focus: RfqId;
  events: Event[];
}
export type Action = CoreAction<Bids>
  | { do: 'tick'; key: number; id: RfqId; on: boolean }
  | { do: 'unseal'; key: number; time?: string }
  | { do: 'award'; id: RfqId; slot: Slot; time?: string }
  | { do: 'due'; id: RfqId; value: number }
  | { do: 'quote'; id: RfqId; slot: Slot; on: boolean }
  | { do: 'reset' };

export const spots: Record<Spot, SpotRule<Bids>> = {
  quorum: { on: 'tape', question: 'open', by: 'lead', patches: [(o) => ({ ...o, min: 3 }), (o) => ({ ...o, min: 1 })] },
};
export const FIRST = 8;

const plain = ({ rfqs }: Tables) => rfqIds.map((id) => [rfqs[id].due, rfqs[id].quotes.map(({ off }) => !!off)]);
/** 访客动过截止时间，或者撤过报价 */
export const isTrial = ({ base, tables }: Pick<State, 'base' | 'tables'>) => JSON.stringify(plain(base)) !== JSON.stringify(plain(tables));
const isRfq = (id: string): id is RfqId => (rfqIds as string[]).includes(id);
const core = createCore<Bids>({ spots, exam, ask, trial: (state) => isTrial(state), isNode: (id) => isRfq(id) || id === 'request' || /^[qm]\d$/.test(id) });
export const { waiting } = core;

const patch = (state: State, id: RfqId, change: Partial<Rfq>): Tables => ({ ...state.tables, rfqs: { ...state.tables.rfqs, [id]: { ...state.tables.rfqs[id], ...change } } });
/** 确认单上写的还是不是现在的情况。规矩换了、单子动过，就要重新说一次 */
export const isStale = (state: State, sheet: Sheet) => JSON.stringify(sheet) !== JSON.stringify(checkAll(state.tables, current(state).ontology));

export function act(state: State, action: Action): State {
  const { rfqs } = state.tables;
  switch (action.do) {
    case 'tick':
      return { ...state, chat: state.chat.map((entry) => (entry.key !== action.key || !entry.sheet || entry.opened ? entry
        : { ...entry, ticks: entry.sheet.filter(({ id, ok }) => ok && (id === action.id ? action.on : entry.ticks!.includes(id))).map(({ id }) => id) })) };
    // 采购员点了才开。开之前照现在的规矩再查一遍
    case 'unseal': {
      const entry = state.chat.find(({ key }) => key === action.key);
      if (!entry?.sheet || entry.opened || !entry.ticks!.length || isStale(state, entry.sheet)) return state;
      const ids = entry.ticks!;
      const focus = ids[0]!;
      const tables = { ...state.tables, rfqs: { ...rfqs, ...Object.fromEntries(ids.map((id) => [id, { ...rfqs[id], opened: true }])) } };
      return {
        ...state, tables, who: 'buyer', focus, picked: focus, lit: ids, gap: undefined, view: 'map',
        events: [...state.events, { kind: 'open', ids, who: 'buyer', time: action.time ?? '' }],
        chat: state.chat.map((item) => (item === entry ? { ...item, opened: ids } : item)),
      };
    }
    // 选定只能采购员自己点，AI 没有这个动作
    case 'award': {
      const rfq = rfqs[action.id];
      const quote = rfq.quotes[action.slot];
      if (!rfq.opened || rfq.chosen !== undefined || !quote || quote.off) return state;
      return {
        ...state, tables: patch(state, action.id, { chosen: action.slot }), who: 'buyer', focus: action.id, picked: action.id, lit: [action.id, `rfq-q${action.slot}`, `q${action.slot}`], gap: undefined, view: 'map',
        events: [...state.events, { kind: 'award', id: action.id, short: quote.short, who: 'buyer', time: action.time ?? '' }],
      };
    }
    case 'due': {
      const value = Math.min(28, Math.max(1, Math.round(Number.isFinite(action.value) ? action.value : rfqs[action.id].due)));
      return rfqs[action.id].opened || rfqs[action.id].due === value ? state : { ...state, tables: patch(state, action.id, { due: value }), focus: action.id, picked: action.id, lit: [action.id], gap: undefined };
    }
    case 'quote': {
      const { opened, quotes } = rfqs[action.id];
      if (opened || !quotes[action.slot] || !quotes[action.slot]!.off === action.on) return state;
      return { ...state, tables: patch(state, action.id, { quotes: quotes.map((quote, i) => (i === action.slot ? { ...quote, off: !action.on } : quote)) }), focus: action.id, lit: [action.id], gap: undefined };
    }
    // 没开标的改回原来的；开过的已经做了，不动
    case 'reset':
      return { ...state, tables: { ...state.tables, rfqs: Object.fromEntries(rfqIds.map((id) => [id, rfqs[id].opened ? rfqs[id] : state.base.rfqs[id]])) as Tables['rfqs'] }, lit: [], gap: undefined };
    default: {
      const next = core.act(state, action);
      if (next === state) return state;
      // 看哪张询价单，报价那一列就跟着是哪张的
      const onPath = action.do === 'ask' ? next.lit.find(isRfq) : undefined;
      const focus = isRfq(next.picked) ? next.picked : onPath ?? next.focus;
      if (action.do !== 'ask' || action.id !== 'open') return focus === next.focus ? next : { ...next, focus };
      const sheet = checkAll(next.tables, current(next).ontology);
      const last = next.chat.at(-1)!;
      return { ...next, focus, chat: [...next.chat.slice(0, -1), { ...last, sheet, ticks: sheet.filter(({ ok }) => ok).map(({ id }) => id) }] };
    }
  }
}

/** 刚打开：第 8 版在用，三张询价单都还没开标，前面问过一句 */
export function begin(tables: Tables): State {
  const empty: State = { ...core.open(tables, {}, FIRST, 'buyer', 'box'), focus: 'box', events: [] };
  return { ...act(empty, { do: 'ask', id: 'when' }), lit: [], picked: 'box', focus: 'box', front: true };
}
export type { NodeId };
