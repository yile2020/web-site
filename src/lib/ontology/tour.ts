/** 自动播放的脚本：一拍一个动作，画面都由动作推出来。访客随时可以接手，再从他的状态续上。
    改了要跑 npm test */
import { act, begin, current, draftOf, spotIds, type Action, type State } from './desk.ts';
import type { Spot, Tables } from './rules.ts';

export type Motion = 'tables' | 'same' | 'build' | 'ask' | 'draft' | 'choose' | 'confirm' | 'adopt' | 'end';
export type Line = 'scattered' | 'same' | 'linked' | 'unknown' | 'draft' | 'wrong' | 'blocked' | 'right' | 'passed' | 'adopted' | 'free' | 'noSupply' | 'link' | 'linkPassed' | 'linkAdopted' | 'when' | 'noAction' | 'action' | 'actionPassed' | 'actionAdopted' | 'letter' | 'end';
/** do 里除了末尾那个，都是一开始就做；末尾那个等 wait 秒、按钮按下以后才做 */
export interface Beat { part: number; do: Action[]; motion: Motion; /** 这一拍一共多少秒 */ time: number; wait: number; line: Line }

const lap = (part: number, spot: Spot, id: 'free' | 'when' | 'remind') => {
  const beat = (motion: Motion, wait: number, ...steps: Action[]) => (time: number, line: Line): Beat => ({ part, do: steps, motion, time, wait, line });
  return {
    ask: beat('ask', 0.35, { do: 'pane', pane: 'chat' }, { do: 'ask', id }),
    open: beat('draft', 0.3, { do: 'draft', spot }),
    choose: (pick: 0 | 1, wait = 0.35) => beat('choose', wait, { do: 'draft', spot }, { do: 'choose', spot, pick }),
    confirm: beat('confirm', 0.35, { do: 'confirm', spot }),
    adopt: beat('adopt', 0.35, { do: 'adopt', spot }),
  };
};
const [note, link, action] = [lap(1, 'note', 'free'), lap(2, 'link', 'when'), lap(3, 'action', 'remind')];

export const beats: Beat[] = [
  { part: 0, do: [{ do: 'view', view: 'source' }], motion: 'tables', time: 1.7, wait: 0, line: 'scattered' },
  { part: 0, do: [{ do: 'view', view: 'source' }], motion: 'same', time: 2.1, wait: 0, line: 'same' },
  { part: 0, do: [{ do: 'view', view: 'map' }, { do: 'unlight' }], motion: 'build', time: 1.9, wait: 0, line: 'linked' },
  note.ask(3.4, 'unknown'), note.open(1.2, 'draft'), note.choose(1)(0.9, 'wrong'), note.confirm(6.1, 'blocked'),
  note.choose(0)(0.9, 'right'), note.confirm(2.3, 'passed'), note.adopt(1.2, 'adopted'), note.ask(3.2, 'free'),
  link.ask(3.3, 'noSupply'), link.choose(0, 0.9)(1.4, 'link'), link.confirm(2.2, 'linkPassed'), link.adopt(1.1, 'linkAdopted'), link.ask(3.8, 'when'),
  action.ask(2.2, 'noAction'), action.choose(0, 0.9)(1.4, 'action'), action.confirm(2.2, 'actionPassed'), action.adopt(1.1, 'actionAdopted'), action.ask(2.3, 'letter'),
  { part: 4, do: [{ do: 'pane', pane: 'chat' }, { do: 'unlight' }], motion: 'end', time: 1.3, wait: 0, line: 'end' },
];
export const total = beats.reduce((sum, { time }) => sum + time, 0);
/** 每一段从哪一拍开始 */
export const parts = [0, 1, 2, 3, 4].map((part) => beats.findIndex((beat) => beat.part === part));
const at = (line: Line) => beats.findIndex((beat) => beat.line === line);
/** 「凭什么敢用」三条各跳到哪一拍 */
export const moments = { unknown: at('unknown'), blocked: at('blocked'), confirm: at('letter') };

const stamp = (step: Action, time: string): Action => (step.do === 'adopt' ? { ...step, time } : step);
export const play = (state: State, i: number, time = '') => beats[i]!.do.reduce((now, step) => act(now, stamp(step, time)), state);
/** 按下按钮以前先做的那几步 */
export const ready = (state: State, i: number) => (beats[i]!.wait ? beats[i]!.do.slice(0, -1).reduce(act, state) : state);
/** 从头按脚本走到第 i 拍以后的样子；-1 是还没开始 */
export function canonical(tables: Tables, i: number, time = '') {
  let state = begin(tables);
  for (let k = 0; k <= i; k += 1) state = play(state, k, time);
  return state;
}

/** 三处依次补对了几处；补错了、或跳着补的，续不上，返回 undefined */
function level(state: State) {
  const { held, same, remind } = current(state).ontology;
  const link = same[state.base.buy.item];
  if ((held && held !== 'promised') || link === null || (remind && remind !== 'buyer')) return undefined;
  const done = [!!held, !!link, !!remind];
  const count = done.filter(Boolean).length;
  return done.slice(0, count).every(Boolean) ? count : undefined;
}
/** 访客有没有动过会影响后面几拍的东西。只是看看、多问几句，不算 */
function untouched(before: State, now: State, part: number) {
  const spot = spotIds[part - 1];
  const work = (state: State) => JSON.stringify([state.versions.map(({ n, back }) => [n, !!back]), state.tables.stock, spot && draftOf(state, spot)]);
  return work(before) === work(now);
}

/** 接着播放：before 是接手那一刻的状态，now 是访客操作以后的，i 是播到的那一拍。返回从哪个状态、哪一拍接着走 */
export function resume(before: State, now: State, i: number): { state: State; next: number } {
  if (i < 0) return { state: begin(now.base), next: 0 };
  const { part } = beats[i]!;
  // 走完以后没动过什么，从头再放
  if (untouched(before, now, part)) return i + 1 < beats.length ? { state: now, next: i + 1 } : { state: begin(now.base), next: 0 };
  const done = level(now);
  // 这家公司的图还在正路上：留着访客的对话和版本，从该补的那一处接着
  if (done !== undefined) return { state: { ...now, tables: now.base, drafts: [], open: undefined, done: undefined, gap: undefined, lit: [], view: 'map' }, next: parts[done + 1]! };
  return { state: canonical(now.base, parts[part]! - 1), next: parts[part]! };
}
