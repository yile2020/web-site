/** 「亲手转一圈」的走法：三圈，每圈四步。状态只记走到哪和选了什么，业务本体、答案、成绩都现算 */
import { compare, exam, type Ontology, type QuestionId, type Spot, type Tables } from './rules.ts';

/** 选了哪个说法；skip 是先不确认 */
export type Pick = 0 | 1 | 'skip';
export interface State {
  /** 0 到 11 是三圈的十二步，12 是收尾 */
  at: number;
  picks: (Pick | undefined)[];
  /** 走到过的地方，可以点回去 */
  reached: number;
}
export const END = 12;
export const steps = ['use', 'gap', 'fill', 'test'] as const;

/** 每圈补哪一处、问哪句话、两个说法各往业务本体里写什么 */
export const rounds: { spot: Spot; question: QuestionId; patches: [(o: Ontology, t: Tables) => Ontology, (o: Ontology, t: Tables) => Ontology] }[] = [
  { spot: 'note', question: 'free', patches: [(o) => ({ ...o, held: 'promised' }), (o) => ({ ...o, held: 'elsewhere' })] },
  { spot: 'link', question: 'when', patches: [(o, t) => ({ ...o, same: { ...o.same, [t.buy.item]: t.stock.code } }), (o, t) => ({ ...o, same: { ...o.same, [t.buy.item]: null } })] },
  { spot: 'action', question: 'remind', patches: [(o) => ({ ...o, remind: 'buyer' }), (o) => ({ ...o, remind: 'ai' })] },
];

/** 一开始：六样东西和四条关系都在，也确认过订单里的「蓝色水杯」就是「杯-07」 */
export const start = ({ order, stock }: Tables): Ontology => ({ same: { [order.item]: stock.code } });
export const begin = (): State => ({ at: 0, picks: [], reached: 0 });
export const roundOf = ({ at }: State) => Math.min(2, Math.floor(at / 4));
export const stepOf = ({ at }: State) => at % 4;

/** 把头几圈选的写进业务本体 */
export const built = (tables: Tables, picks: State['picks'], count = picks.length) =>
  picks.slice(0, count).reduce<Ontology>((o, pick, i) => (pick === undefined || pick === 'skip' ? o : rounds[i]!.patches[pick](o, tables)), start(tables));

/** 这一步能看到的全部：正在用的旧版、这一圈的新版、两份成绩和比较 */
export function look(tables: Tables, state: State) {
  const round = roundOf(state);
  const inUse = built(tables, state.picks, state.at === END ? 3 : round);
  const draft = state.at === END ? inUse : built(tables, state.picks, round + 1);
  const before = exam(tables, inUse);
  const after = exam(tables, draft);
  return { round, step: stepOf(state), pick: state.picks[round], inUse, draft, before, after, ...compare(before, after) };
}

/** 没选不能去考；变差了不能换上，只能回去重选 */
export function next(tables: Tables, state: State): State {
  if (state.at === END) return state;
  const { step, pick, verdict } = look(tables, state);
  if (step === 2 && pick === undefined) return state;
  const at = step === 3 && verdict === 'worse' ? state.at - 1 : state.at + 1;
  return { ...state, at, reached: Math.max(state.reached, at) };
}
export const back = (state: State): State => ({ ...state, at: Math.max(0, state.at - 1) });
/** 改了选择，后面几圈就作废 */
export function choose(state: State, pick: Pick): State {
  const round = roundOf(state);
  if (state.picks[round] === pick) return state;
  return { ...state, picks: [...state.picks.slice(0, round), pick], reached: state.at };
}
export const jump = (state: State, at: number): State => (at <= state.reached ? { ...state, at } : state);

/** 「凭什么敢用」三条各跳到哪一刻 */
export const moments = {
  /** 没人说明过，AI 说不能判断 */
  unknown: { at: 1, picks: [], reached: 1 },
  /** 催货的话写好了，等本人点确认 */
  confirm: { at: 11, picks: [0, 0, 0], reached: 11 },
  /** 选错了，考试把它拦下 */
  blocked: { at: 3, picks: [1], reached: 3 },
} satisfies Record<string, State>;
