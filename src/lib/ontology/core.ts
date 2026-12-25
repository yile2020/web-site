/** 工作台两个例子共用的状态：版本、待确认、对话、核对、当前身份，都是纯函数。
    水杯的在 rules.ts、desk.ts，采购询价的在 bids/。改了要跑 npm test */

/** AI 能做到哪一步：可以直接做、先问人、不能碰 */
export type Tier = 'free' | 'ask' | 'never';
/** value 用来对答案，null 是答不了；say 和 with 用来说成一句话；path 是依次用到的点和线 */
export interface Answer<Part extends string = string, Spot extends string = string, Thing extends string = string> {
  value: string | number | null;
  say: string;
  with: Record<string, string | number>;
  path: Part[];
  /** 答不了时，缺的是哪一处 */
  gap?: Spot | 'data';
  /** 答完翻到哪一样的详情，不写就是路上最后一样 */
  see?: Thing;
  tier?: Tier;
  /** 里面有价格：换成没有权限的身份以后，这条回答也要收起来 */
  secret?: boolean;
  /** 因为没有权限才没答 */
  denied?: boolean;
}
/** right 答对，wrong 答错，blank 答不了 */
export type Mark = 'right' | 'wrong' | 'blank';
export const markOf = (value: Answer['value'], key: Answer['value']): Mark => (value === null ? 'blank' : value === key ? 'right' : 'wrong');
export const score = (results: { mark: Mark }[]) => results.filter(({ mark }) => mark === 'right').length;
/** 新版和旧版比：有一题由对变错就是 worse，不能换上 */
export function compare(before: { mark: Mark }[], after: { mark: Mark }[]) {
  const lost = after.flatMap(({ mark }, i) => (before[i]!.mark === 'right' && mark !== 'right' ? [i] : []));
  const gained = after.flatMap(({ mark }, i) => (before[i]!.mark !== 'right' && mark === 'right' ? [i] : []));
  return { lost, gained, verdict: lost.length > 0 ? ('worse' as const) : gained.length > 0 ? ('better' as const) : ('same' as const) };
}

/** 一个例子里都有哪些东西。more 是对话里多记的几样 */
export interface Kinds { tables: object; ontology: object; question: string; spot: string; thing: string; part: string; who: string; more: object }
export type AnswerOf<K extends Kinds> = Answer<K['part'], K['spot'], K['thing']>;
export interface Result<K extends Kinds> { id: K['question']; answer: AnswerOf<K>; mark: Mark }
export type Pane = 'chat' | 'todo' | 'log';
export type Pick = 0 | 1;

export interface Check<K extends Kinds> extends ReturnType<typeof compare> { before: Result<K>[]; after: Result<K>[] }
/** AI 起草的一条，等人确认。check 是确认以后核对的结果 */
export interface Draft<K extends Kinds> { spot: K['spot']; pick?: Pick; held?: boolean; check?: Check<K> }
export interface Version<K extends Kinds> { n: number; spot?: K['spot']; pick?: Pick; ontology: K['ontology']; from: number; to: number; time: string; /** 换上以后又退回了 */ back?: boolean }
/** 对话里的一问一答。答案记下当时的，换了版本也不改；who 是当时的身份 */
export type Entry<K extends Kinds> = { key: number; id: K['question']; n: number; answer: AnswerOf<K>; /** 按改过的数答的 */ trial: boolean; who: K['who'] } & Partial<K['more']>;

export interface State<K extends Kinds> {
  /** 系统里的数；核对始终用它 */
  base: K['tables'];
  /** 访客改过以后的 */
  tables: K['tables'];
  versions: Version<K>[];
  drafts: Draft<K>[];
  chat: Entry<K>[];
  /** 当前身份 */
  who: K['who'];
  /** 图上亮起的，和停在哪个缺口 */
  lit: K['part'][];
  gap?: K['spot'];
  picked: K['thing'];
  pane: Pane;
  view: 'map' | 'source';
  /** 待确认里展开的那一条，和它的依据表 */
  open?: K['spot'];
  proof: boolean;
  /** 刚换上的那一处 */
  done?: K['spot'];
  /** 展开全部问题 */
  all: boolean;
  /** 手机上：正在看地图；详情打开着 */
  front: boolean;
  sheet: boolean;
}

export type Action<K extends Kinds> =
  | { do: 'ask'; id: K['question'] }
  | { do: 'draft' | 'open' | 'hold' | 'retry' | 'confirm'; spot: K['spot'] }
  | { do: 'choose'; spot: K['spot']; pick: Pick }
  | { do: 'adopt'; spot: K['spot']; time?: string }
  | { do: 'rollback' | 'unlight' }
  | { do: 'who'; who: K['who'] }
  | { do: 'pick'; id: K['thing'] }
  | { do: 'light'; parts: K['part'][]; id?: K['thing'] }
  | { do: 'pane'; pane: Pane }
  | { do: 'view'; view: 'map' | 'source' }
  | { do: 'all' | 'front' | 'sheet' | 'proof'; on: boolean };

/** 每一处：缺在哪个东西上、补上以后先问哪句、谁来确认、两个说法各往业务本体里写什么。头一个是对的 */
export interface SpotRule<K extends Kinds> {
  on: K['thing'];
  question: K['question'];
  by: K['who'];
  patches: [(o: K['ontology'], t: K['tables']) => K['ontology'], (o: K['ontology'], t: K['tables']) => K['ontology']];
}
export interface World<K extends Kinds> {
  spots: Record<K['spot'], SpotRule<K>>;
  exam: (tables: K['tables'], ontology: K['ontology']) => Result<K>[];
  ask: (id: K['question'], tables: K['tables'], ontology: K['ontology'], who: K['who']) => AnswerOf<K>;
  trial: (state: State<K>) => boolean;
  /** 图上能亮起来的东西 */
  isNode: (id: string) => boolean;
}

/** 正在用的版本：没有退回的里面，后来的那个 */
export const current = <K extends Kinds>({ versions }: State<K>) => versions.findLast(({ back }) => !back)!;
export const previous = <K extends Kinds>(state: State<K>) => state.versions.findLast((version) => !version.back && version !== current(state));
export const draftOf = <K extends Kinds>({ drafts }: State<K>, spot: K['spot']) => drafts.find((draft) => draft.spot === spot);
export const nextNumber = <K extends Kinds>({ versions }: State<K>) => Math.max(...versions.map(({ n }) => n)) + 1;
/** 业务本体换了，还没换上的核对结果就作废 */
const stale = <K extends Kinds>(drafts: Draft<K>[]): Draft<K>[] => drafts.map(({ spot, pick, held }) => ({ spot, pick, held }));

export function createCore<K extends Kinds>({ spots, exam, ask, trial, isNode }: World<K>) {
  const withDraft = (state: State<K>, spot: K['spot'], change: Partial<Draft<K>> = {}): Draft<K>[] =>
    draftOf(state, spot) ? state.drafts.map((draft) => (draft.spot === spot ? { ...draft, ...change } : draft)) : [...state.drafts, { spot, ...change }];

  function act<S extends State<K>>(state: S, action: Action<K>): S {
    const now = current(state);
    switch (action.do) {
      case 'ask': {
        const answer = ask(action.id, state.tables, now.ontology, state.who);
        const gap = answer.gap === 'data' ? undefined : (answer.gap as K['spot'] | undefined);
        const entry = { key: (state.chat.at(-1)?.key ?? 0) + 1, id: action.id, n: now.n, answer, trial: trial(state), who: state.who } as Entry<K>;
        // 答不了，就起草一条放进待确认
        const drafts = gap ? withDraft(state, gap) : state.drafts;
        const picked = answer.see ?? (gap ? spots[gap].on : (answer.path.findLast(isNode) as K['thing'] | undefined)) ?? state.picked;
        return { ...state, chat: [...state.chat, entry], drafts, open: gap ?? state.open, lit: answer.path, gap, picked, pane: 'chat', view: 'map', all: false, front: false, sheet: false, done: undefined };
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
        const { on, by, patches } = spots[action.spot];
        const before = exam(state.base, now.ontology);
        const after = exam(state.base, patches[pick](now.ontology, state.base));
        const result = compare(before, after);
        const blocked = result.verdict === 'worse';
        // 只有该确认的人能确认，所以身份跟着换过去
        return { ...state, who: by, drafts: withDraft(state, action.spot, { held: false, check: { ...result, before, after } }), open: action.spot, pane: 'todo', gap: blocked ? action.spot : undefined, lit: blocked ? [] : [action.spot], picked: on, view: 'map', front: false, sheet: false };
      }
      case 'adopt': {
        const draft = draftOf(state, action.spot);
        if (!draft?.check || draft.check.verdict === 'worse' || draft.pick === undefined) return state;
        const { by, patches } = spots[draft.spot];
        const version: Version<K> = {
          n: nextNumber(state), spot: draft.spot, pick: draft.pick, time: action.time ?? '',
          ontology: patches[draft.pick](now.ontology, state.base), from: score(draft.check.before), to: score(draft.check.after),
        };
        const drafts = stale(state.drafts.filter(({ spot }) => spot !== draft.spot));
        return { ...state, who: by, versions: [...state.versions, version], drafts, open: drafts[0]?.spot, done: draft.spot, gap: undefined, lit: [draft.spot], pane: 'todo', view: 'map' };
      }
      case 'rollback':
        if (!previous(state)) return state;
        return { ...state, versions: state.versions.map((version) => (version === now ? { ...version, back: true } : version)), drafts: stale(state.drafts), lit: [], gap: undefined, done: undefined, picked: now.spot ? spots[now.spot].on : state.picked, pane: 'log' };
      case 'who': return state.who === action.who ? state : { ...state, who: action.who, sheet: false };
      case 'pick': return { ...state, picked: action.id, lit: isNode(action.id) ? [action.id as unknown as K['part']] : [], gap: undefined, view: 'map', sheet: true };
      case 'light': return { ...state, lit: action.parts, gap: undefined, picked: action.id ?? state.picked, view: 'map', front: true, sheet: false };
      case 'unlight': return { ...state, lit: [], gap: undefined };
      case 'pane': return { ...state, pane: action.pane, front: false, sheet: false, all: false };
      case 'view': return { ...state, view: action.view, front: true, sheet: false };
      case 'proof': return { ...state, proof: action.on };
      case 'all': return { ...state, all: action.on };
      case 'front': return { ...state, front: action.on, sheet: false };
      case 'sheet': return { ...state, sheet: action.on };
    }
  }
  /** 刚打开时的样子 */
  const open = (tables: K['tables'], ontology: K['ontology'], n: number, who: K['who'], picked: K['thing']): State<K> => {
    const right = score(exam(tables, ontology));
    return { base: tables, tables, who, versions: [{ n, ontology, from: right, to: right, time: '' }], drafts: [], chat: [], lit: [], picked, pane: 'chat', view: 'map', proof: false, all: false, front: true, sheet: false };
  };
  /** 卡在这一处的问题 */
  const waiting = (state: State<K>, spot: K['spot']) => exam(state.base, current(state).ontology).filter(({ answer }) => answer.gap === spot).map(({ id }) => id);
  return { act, open, waiting };
}
