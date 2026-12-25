/** 水杯那个例子自动播放的脚本。怎么走、怎么续上在 play.ts。改了要跑 npm test */
import { act, begin, current, draftOf, spotIds, spots, type Action, type State } from './desk.ts';
import { createTour, type Beat as AnyBeat } from './play.ts';
import type { Spot, Tables } from './rules.ts';

export type Line = 'scattered' | 'same' | 'linked' | 'unknown' | 'draft' | 'wrong' | 'blocked' | 'right' | 'passed' | 'adopted' | 'free' | 'noSupply' | 'link' | 'linkPassed' | 'linkAdopted' | 'when' | 'noAction' | 'action' | 'actionPassed' | 'actionAdopted' | 'letter' | 'cost' | 'costHidden' | 'end';
type Beat = AnyBeat<Action, Line>;

const buyer: Action = { do: 'who', who: 'buyer' };
const lap = (part: number, spot: Spot, id: 'free' | 'when' | 'remind') => {
  const beat = (motion: string, wait: number, ...steps: Action[]) => (time: number, line: Line): Beat => ({ part, do: steps, motion, time, wait, line });
  return {
    ask: beat('ask', 0.35, buyer, { do: 'pane', pane: 'chat' }, { do: 'ask', id }),
    open: beat('draft', 0.3, { do: 'draft', spot }),
    // 该谁确认，身份先换成谁；有依据表的先展开
    choose: (pick: 0 | 1, wait = 0.35) => beat('choose', wait, { do: 'who', who: spots[spot].by }, { do: 'draft', spot }, { do: 'proof', on: spot === 'link' }, { do: 'choose', spot, pick }),
    confirm: beat('confirm', 0.35, { do: 'confirm', spot }),
    adopt: beat('adopt', 0.35, { do: 'adopt', spot }),
  };
};
const [note, link, action] = [lap(1, 'note', 'free'), lap(2, 'link', 'when'), lap(3, 'action', 'remind')];

const tour = createTour<State, Action, Line, Tables>({
  begin, act,
  base: ({ base }) => base,
  beats: [
    { part: 0, do: [{ do: 'view', view: 'source' }], motion: 'tables', time: 1.7, wait: 0, line: 'scattered' },
    { part: 0, do: [{ do: 'view', view: 'source' }], motion: 'same', time: 2.1, wait: 0, line: 'same' },
    { part: 0, do: [{ do: 'view', view: 'map' }, { do: 'unlight' }], motion: 'build', time: 1.9, wait: 0, line: 'linked' },
    note.ask(3.4, 'unknown'), note.open(1.2, 'draft'), note.choose(1)(1, 'wrong'), note.confirm(6.1, 'blocked'),
    note.choose(0)(0.9, 'right'), note.confirm(2.3, 'passed'), note.adopt(1.2, 'adopted'), note.ask(3.2, 'free'),
    link.ask(3.3, 'noSupply'), link.choose(0, 2.6)(3.1, 'link'), link.confirm(2.2, 'linkPassed'), link.adopt(1.1, 'linkAdopted'), link.ask(3.8, 'when'),
    action.ask(2.2, 'noAction'), action.choose(0, 0.9)(1.4, 'action'), action.confirm(2.2, 'actionPassed'), action.adopt(1.1, 'actionAdopted'), action.ask(2.3, 'letter'),
    { part: 4, do: [buyer, { do: 'pane', pane: 'chat' }, { do: 'ask', id: 'cost' }], motion: 'ask', time: 2.3, wait: 0.35, line: 'cost' },
    { part: 4, do: [{ do: 'who', who: 'sales' }, { do: 'pane', pane: 'chat' }, { do: 'ask', id: 'cost' }], motion: 'ask', time: 3.2, wait: 1, line: 'costHidden' },
    { part: 4, do: [{ do: 'pane', pane: 'chat' }, { do: 'unlight' }], motion: 'end', time: 1.3, wait: 0, line: 'end' },
  ],
  /** 数字、版本、和这一段要补的那一条 */
  work(state, part) {
    const spot = spotIds[part - 1];
    return [state.versions.map(({ n, back }) => [n, !!back]), state.tables.stock, state.tables.buy.arrived, spot && draftOf(state, spot)];
  },
  /** 三处依次补对了几处，就从下一处接着，留着访客的对话和版本。补错了、或跳着补的，续不上 */
  onward(state, where) {
    const { held, same, remind } = current(state).ontology;
    const linked = same[state.base.buy.item];
    if ((held && held !== 'promised') || linked === null || (remind && remind !== 'buyer')) return undefined;
    const done = [!!held, !!linked, !!remind];
    const count = done.filter(Boolean).length;
    if (!done.slice(0, count).every(Boolean)) return undefined;
    return { state: { ...state, tables: state.base, drafts: [], open: undefined, done: undefined, gap: undefined, lit: [], view: 'map' }, next: where.parts[count + 1]! };
  },
});
export const { beats, total, parts, play, ready, canonical, resume } = tour;
/** 「凭什么敢用」四条各跳到哪一拍 */
export const moments = { unknown: tour.at('unknown'), blocked: tour.at('blocked'), confirm: tour.at('letter'), who: tour.at('costHidden') };
