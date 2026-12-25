/** 业务本体工作台的状态：版本、待确认、对话、核对，都是纯函数。答案和成绩由 rules.ts 现算，字在 data/ontology-demo.ts。
    改了要跑 npm test */
import { ask, compare, exam, score, type Answer, type NodeId, type Ontology, type PartId, type QuestionId, type Results, type Spot, type Tables } from './rules.ts';

/** 同一家公司里的其他东西。只看字段，不参与计算 */
export type SideId = 'delivery' | 'invoice' | 'price' | 'bin' | 'address' | 'payment';
export type ThingId = NodeId | SideId;
export type Pane = 'chat' | 'todo' | 'log';
export type Pick = 0 | 1;

export interface Check extends ReturnType<typeof compare> { before: Results; after: Results }
/** AI 起草的一条，等人确认。check 是确认以后核对的结果 */
export interface Draft { spot: Spot; pick?: Pick; held?: boolean; check?: Check }
export interface Version { n: number; spot?: Spot; pick?: Pick; ontology: Ontology; from: number; to: number; time: string; /** 换上以后又退回了 */ back?: boolean }
/** 对话里的一问一答。答案记下当时的，换了版本也不改 */
export interface Entry { key: number; id: QuestionId; n: number; answer: Answer; /** 按改过的数字答的 */ trial: boolean; sent?: boolean }

export interface State {
  /** 三套系统里的数；核对始终用它 */
  base: Tables;
  /** 访客改过数字以后的 */
  tables: Tables;
  versions: Version[];
  drafts: Draft[];
  chat: Entry[];
  /** 图上亮起的，和停在哪个缺口 */
  lit: PartId[];
  gap?: Spot;
  picked: ThingId;
  pane: Pane;
  view: 'map' | 'source';
  /** 待确认里展开的那一条 */
  open?: Spot;
  /** 刚换上的那一处 */
  done?: Spot;
  /** 展开全部问题 */
  all: boolean;
  /** 手机上：正在看地图；详情打开着 */
  front: boolean;
  sheet: boolean;
}

type Patch = (o: Ontology, t: Tables) => Ontology;
/** 每一处：缺在哪个东西上、补上以后先问哪句、两个说法各往业务本体里写什么。头一个是对的 */
export const spots: Record<Spot, { on: NodeId; question: QuestionId; patches: [Patch, Patch] }> = {
  note: { on: 'stock', question: 'free', patches: [(o) => ({ ...o, held: 'promised' }), (o) => ({ ...o, held: 'elsewhere' })] },
  link: { on: 'buy', question: 'when', patches: [(o, t) => ({ ...o, same: { ...o.same, [t.buy.item]: t.stock.code } }), (o, t) => ({ ...o, same: { ...o.same, [t.buy.item]: null } })] },
  action: { on: 'maker', question: 'remind', patches: [(o) => ({ ...o, remind: 'buyer' }), (o) => ({ ...o, remind: 'ai' })] },
};
export const spotIds = Object.keys(spots) as Spot[];
export const FIRST = 12;

/** 一开始：六样东西和四条关系都在，也确认过订单里的「蓝色水杯」就是「杯-07」 */
export const start = ({ order, stock }: Tables): Ontology => ({ same: { [order.item]: stock.code } });
export const build = (tables: Tables, picks: Partial<Record<Spot, Pick>>) =>
  spotIds.reduce((o, spot) => (picks[spot] === undefined ? o : spots[spot].patches[picks[spot]](o, tables)), start(tables));

/** 正在用的版本：没有退回的里面，后来的那个 */
export const current = ({ versions }: State) => versions.findLast(({ back }) => !back)!;
export const previous = (state: State) => state.versions.findLast((version) => !version.back && version !== current(state));
export const draftOf = ({ drafts }: State, spot: Spot) => drafts.find((draft) => draft.spot === spot);
export const isTrial = ({ base, tables }: State) => base.stock.have !== tables.stock.have || base.stock.held !== tables.stock.held;
/** 这一处补上了没有。link 确认过是另一种东西，也算有说明 */
export const known = ({ held, same, remind }: Ontology, tables: Tables, spot: Spot) => (spot === 'note' ? held !== undefined : spot === 'action' ? remind !== undefined : same[tables.buy.item] !== undefined);
/** 卡在这一处的问题 */
export const waiting = (state: State, spot: Spot) => exam(state.base, current(state).ontology).filter(({ answer }) => answer.gap === spot).map(({ id }) => id);

export type Action =
  | { do: 'ask'; id: QuestionId }
  | { do: 'draft' | 'open' | 'hold' | 'retry' | 'confirm'; spot: Spot }
  | { do: 'choose'; spot: Spot; pick: Pick }
  | { do: 'adopt'; spot: Spot; time?: string }
  | { do: 'rollback' | 'reset' | 'unlight' }
  | { do: 'set'; field: 'have' | 'held'; value: number }
  | { do: 'send'; key: number }
  | { do: 'pick'; id: ThingId }
  | { do: 'light'; parts: PartId[]; id?: ThingId }
  | { do: 'pane'; pane: Pane }
  | { do: 'view'; view: State['view'] }
  | { do: 'all' | 'front' | 'sheet'; on: boolean };

const isSpot = (gap: Answer['gap']): gap is Spot => gap !== undefined && gap !== 'data';
const isNode = (id: PartId): id is NodeId => ['order', 'client', 'product', 'stock', 'buy', 'maker'].includes(id);
const withDraft = (state: State, spot: Spot, change: Partial<Draft> = {}): Draft[] =>
  draftOf(state, spot) ? state.drafts.map((draft) => (draft.spot === spot ? { ...draft, ...change } : draft)) : [...state.drafts, { spot, ...change }];
/** 业务本体换了，还没换上的核对结果就作废 */
const stale = (drafts: Draft[]) => drafts.map(({ spot, pick, held }) => ({ spot, pick, held }));

export function act(state: State, action: Action): State {
  const now = current(state);
  switch (action.do) {
    case 'ask': {
      const answer = ask(action.id, state.tables, now.ontology);
      const gap = isSpot(answer.gap) ? answer.gap : undefined;
      const entry: Entry = { key: (state.chat.at(-1)?.key ?? 0) + 1, id: action.id, n: now.n, answer, trial: isTrial(state) };
      // 答不了，就起草一条放进待确认
      const drafts = gap ? withDraft(state, gap) : state.drafts;
      return { ...state, chat: [...state.chat, entry], drafts, open: gap ?? state.open, lit: answer.path, gap, picked: gap ? spots[gap].on : answer.path.findLast(isNode) ?? state.picked, pane: 'chat', view: 'map', all: false, front: false, sheet: false, done: undefined };
    }
    case 'draft':
      return { ...state, drafts: withDraft(state, action.spot), open: action.spot, pane: 'todo', gap: action.spot, lit: [], picked: spots[action.spot].on, front: false, sheet: false, done: undefined };
    case 'open':
      return draftOf(state, action.spot) ? { ...state, open: action.spot, pane: 'todo', front: false } : state;
    case 'choose':
      return { ...state, drafts: withDraft(state, action.spot, { pick: action.pick, held: false, check: undefined }), open: action.spot, pane: 'todo', gap: action.spot, lit: [], picked: spots[action.spot].on, view: 'map', front: false, sheet: false, done: undefined };
    case 'hold':
      return { ...state, drafts: withDraft(state, action.spot, { pick: undefined, held: true, check: undefined }), gap: undefined, lit: [] };
    case 'retry':
      return { ...state, drafts: withDraft(state, action.spot, { pick: undefined, check: undefined }), gap: action.spot, lit: [] };
    case 'confirm': {
      const pick = draftOf(state, action.spot)?.pick;
      if (pick === undefined) return state;
      const before = exam(state.base, now.ontology);
      const after = exam(state.base, spots[action.spot].patches[pick](now.ontology, state.base));
      const result = compare(before, after);
      const blocked = result.verdict === 'worse';
      return { ...state, drafts: withDraft(state, action.spot, { held: false, check: { ...result, before, after } }), open: action.spot, pane: 'todo', gap: blocked ? action.spot : undefined, lit: blocked ? [] : [action.spot], picked: spots[action.spot].on, view: 'map', front: false, sheet: false };
    }
    case 'adopt': {
      const draft = draftOf(state, action.spot);
      if (!draft?.check || draft.check.verdict === 'worse' || draft.pick === undefined) return state;
      const version: Version = {
        n: Math.max(...state.versions.map(({ n }) => n)) + 1, spot: draft.spot, pick: draft.pick, time: action.time ?? '',
        ontology: spots[draft.spot].patches[draft.pick](now.ontology, state.base), from: score(draft.check.before), to: score(draft.check.after),
      };
      const drafts = stale(state.drafts.filter(({ spot }) => spot !== draft.spot));
      return { ...state, versions: [...state.versions, version], drafts, open: drafts[0]?.spot, done: draft.spot, gap: undefined, lit: [draft.spot], pane: 'todo', view: 'map' };
    }
    case 'rollback':
      if (!previous(state)) return state;
      return { ...state, versions: state.versions.map((version) => (version === now ? { ...version, back: true } : version)), drafts: stale(state.drafts), lit: [], gap: undefined, done: undefined, picked: now.spot ? spots[now.spot].on : state.picked, pane: 'log' };
    case 'set': {
      const value = Math.min(99, Math.max(0, Math.round(Number.isFinite(action.value) ? action.value : 0)));
      return { ...state, tables: { ...state.tables, stock: { ...state.tables.stock, [action.field]: value } }, picked: 'stock', lit: ['stock'], gap: undefined };
    }
    case 'reset': return { ...state, tables: state.base, lit: ['stock'] };
    case 'send': return { ...state, chat: state.chat.map((entry) => (entry.key === action.key && entry.answer.value === 'buyer' ? { ...entry, sent: true } : entry)) };
    case 'pick': return { ...state, picked: action.id, lit: isNode(action.id as PartId) ? [action.id as NodeId] : [], gap: undefined, view: 'map', sheet: true };
    case 'light': return { ...state, lit: action.parts, gap: undefined, picked: action.id ?? state.picked, view: 'map', front: true, sheet: false };
    case 'unlight': return { ...state, lit: [], gap: undefined };
    case 'pane': return { ...state, pane: action.pane, front: false, sheet: false, all: false };
    case 'view': return { ...state, view: action.view, front: true, sheet: false };
    case 'all': return { ...state, all: action.on };
    case 'front': return { ...state, front: action.on, sheet: false };
    case 'sheet': return { ...state, sheet: action.on };
  }
}

/** 刚打开：第 12 版在用，前面已经问过两句 */
export function begin(tables: Tables): State {
  const ontology = start(tables);
  const right = score(exam(tables, ontology));
  const empty: State = { base: tables, tables, versions: [{ n: FIRST, ontology, from: right, to: right, time: '' }], drafts: [], chat: [], lit: [], picked: 'stock', pane: 'chat', view: 'map', all: false, front: true, sheet: false };
  const asked = (['client', 'need'] as const).reduce((state, id) => act(state, { do: 'ask', id }), empty);
  return { ...asked, lit: [], picked: 'stock', front: true };
}
