/** 采购询价自动播放的脚本。怎么走、怎么续上在 play.ts。改了要跑 npm test */
import { current } from '../core.ts';
import { createTour } from '../play.ts';
import { act, begin, isTrial, type Action, type State } from './desk.ts';
import { live, type Tables } from './rules.ts';

export type Line = 'three' | 'sealed' | 'sheet' | 'doubt' | 'rule' | 'rulePassed' | 'ruleAdopted' | 'again' | 'opened' | 'offers' | 'awarded' | 'record';
const as = (who: 'buyer' | 'lead'): Action => ({ do: 'who', who });
const chat: Action = { do: 'pane', pane: 'chat' };

/** 播到开标、选定时，对话里最后那张确认单的编号要到时候才知道，写 -1 */
const last = (state: State, action: Action): Action => (action.do === 'unseal' && action.key < 0 ? { ...action, key: state.chat.findLast(({ sheet }) => sheet)!.key } : action);

const tour = createTour<State, Action, Line, Tables>({
  begin,
  act: (state, action) => act(state, last(state, action)),
  base: ({ base }) => base,
  beats: [
    { part: 0, do: [{ do: 'view', view: 'map' }, { do: 'unlight' }], motion: 'rfqs', time: 3.6, wait: 0, line: 'three' },
    { part: 0, do: [as('buyer'), chat, { do: 'ask', id: 'cheap' }], motion: 'ask', time: 4, wait: 0.4, line: 'sealed' },
    { part: 1, do: [as('buyer'), chat, { do: 'ask', id: 'open' }], motion: 'ask', time: 5.4, wait: 0.4, line: 'sheet' },
    { part: 1, do: [{ do: 'draft', spot: 'quorum' }], motion: 'draft', time: 3, wait: 0.5, line: 'doubt' },
    { part: 2, do: [as('lead'), { do: 'draft', spot: 'quorum' }, { do: 'choose', spot: 'quorum', pick: 0 }], motion: 'choose', time: 2.4, wait: 1.1, line: 'rule' },
    { part: 2, do: [{ do: 'confirm', spot: 'quorum' }], motion: 'confirm', time: 2.6, wait: 0.35, line: 'rulePassed' },
    { part: 2, do: [{ do: 'adopt', spot: 'quorum' }], motion: 'adopt', time: 1.5, wait: 0.35, line: 'ruleAdopted' },
    { part: 2, do: [as('buyer'), chat, { do: 'ask', id: 'open' }], motion: 'ask', time: 5.2, wait: 0.5, line: 'again' },
    { part: 2, do: [chat, { do: 'unseal', key: -1 }], motion: 'unseal', time: 3.8, wait: 0.7, line: 'opened' },
    { part: 3, do: [as('buyer'), chat, { do: 'ask', id: 'pick' }], motion: 'ask', time: 6, wait: 0.4, line: 'offers' },
    { part: 3, do: [chat, { do: 'award', id: 'box', slot: 1 }], motion: 'award', time: 3.4, wait: 0.9, line: 'awarded' },
    { part: 3, do: [{ do: 'pane', pane: 'log' }], motion: 'record', time: 3, wait: 0, line: 'record' },
  ],
  /** 单子走到哪一步、规矩、待确认的那一条，和快要点确认时，确认单上勾着哪几张 */
  work: ({ tables, versions, drafts, chat }, part) => [tables.rfqs, versions.map(({ n, back }) => [n, !!back]), drafts, part === 2 && chat.findLast(({ sheet }) => sheet)?.ticks],
  /** 纸箱开了标、三家都在、还没选，就从选哪家接着；规矩定对了、还没开标，就从再说一遍接着。别的续不上 */
  onward(state, { at }) {
    const { box, tape } = state.tables.rfqs;
    const clean = { ...state, gap: undefined, done: undefined, lit: [], view: 'map' as const };
    if (box.opened) return box.chosen === undefined && live(box).length === 3 ? { state: clean, next: at('offers') } : undefined;
    // 胶带已经开过的，再说「只有两家，被拦下」就对不上了
    if (current(state).ontology.min !== 3 || tape.opened) return undefined;
    // 截止时间和报价先改回原来的
    return { state: isTrial(state) ? act(clean, { do: 'reset' }) : clean, next: at('again') };
  },
});
export const { beats, total, parts, play, ready, canonical, resume } = tour;
export const moments = {};
