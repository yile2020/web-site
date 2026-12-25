/** 工作台外壳里每一块画成什么，两个例子共用：连线、详情表、对话、待确认、版本记录、顶栏。
    构建时用它写出首屏，浏览器里用同一份重画。字都来自 data/，访客只能填数字 */
import { shell as t, style } from '#data/ontology-shell';
import { current, draftOf, nextNumber, previous, type AnswerOf, type Check, type Draft, type Entry, type Kinds, type Result, type SpotRule, type State, type Tier, type Version } from './core.ts';

/** 数字和量词不拆到两行 */
export const tie = (text: string) => text.replace(style.tie, '$1\u00a0');

/** 16×16 的线条图标 */
const icons: Record<string, string> = {
  order: 'M4 2h8v12H4zM6.500 5.500h3M6.500 8h3',
  client: 'M8 2.500a2.500 2.500 0 1 1 0 5a2.500 2.500 0 1 1 0-5M3 13.500c.4-3 2.300-4 5-4s4.600 1 5 4',
  product: 'M3 4h7.500l-.8 8.500H3.800zM10.300 5.500h1.200a1.800 1.800 0 0 1 0 4.200H10',
  stock: 'M2.500 6L8 2.500L13.500 6v7.500h-11zM5.500 13.500V9h5v4.500',
  buy: 'M1.500 3.500h2l1.300 7h7l1.700-5H4M6 13.500h.01M11 13.500h.01',
  maker: 'M2.500 13.500v-6l3.500 2.500V7.500L9.500 10V2.500h2.500l1.500 11z',
  delivery: 'M1.500 4h8v7h-8zM9.500 6.500h2.800l2.200 2.200V11h-5M4.500 13h.01M11.500 13h.01',
  invoice: 'M3.500 2h9v12l-2.200-1.500L8 14l-2.300-1.500L3.500 14zM6 6h4M6 8.500h4',
  price: 'M8.500 2.500h5v5l-6 6l-5-5zM10.800 5.200h.01',
  bin: 'M2.500 2.500h11v11h-11zM2.500 8h11M8 2.500v11',
  address: 'M8 14S3.500 9.800 3.500 6.500a4.500 4.500 0 0 1 9 0C12.500 9.800 8 14 8 14M8 6.500h.01',
  payment: 'M2 4h12v8.500H2zM2 7h12M4.500 10h2.500',
  note: 'M3 4h10M3 8h10M3 12h6',
  link: 'M6.800 9.200a2.500 2.500 0 0 0 3.500 0l2-2a2.500 2.500 0 0 0-3.500-3.500l-.8.8M9.200 6.800a2.500 2.500 0 0 0-3.500 0l-2 2a2.500 2.500 0 0 0 3.500 3.500l.8-.8',
  action: 'M4 3l9 5l-9 5z',
  map: 'M2.500 3.500h4v3h-4zM9.500 3.500h4v3h-4zM6 10h4v3H6zM4.500 6.500v2h7v-2M8 8.500V10',
  chat: 'M2.500 3h11v8h-6l-3 2.500V11h-2z',
  todo: 'M3 3h10v10H3zM5.500 8l2 2l3.500-4',
  log: 'M8 2.500a5.500 5.500 0 1 1 0 11a5.500 5.500 0 1 1 0-11M8 5v3.200l2.200 1.300',
  table: 'M2.500 3h11v10h-11zM2.500 6.500h11M6.500 6.500V13',
  close: 'M4 4l8 8M12 4l-8 8',
  edit: 'M3 13l.6-2.800L10.800 3l2.200 2.200L5.800 12.400z',
  lock: 'M4 7.500h8v6H4zM5.500 7.500V5.500a2.500 2.500 0 0 1 5 0v2',
  request: 'M4 2.500h8v11H4zM6.500 2.500v1.500h3V2.500M6.500 7.500l1.200 1.200l2-2.300M6.500 11.500h3',
  rfq: 'M2.500 4h11v8h-11zM2.500 4.500L8 9l5.500-4.500',
  quote: 'M8.500 2.500h5v5l-6 6l-5-5zM10.800 5.200h.01',
  receipt: 'M2.500 5L8 2.500L13.500 5v6L8 13.500L2.500 11zM2.500 5L8 7.500L13.500 5M8 7.500v6',
  quorum: 'M8 2.500v11M3.500 13.500h9M3 5h10M3 5l-1.500 4h3zM13 5l-1.500 4h3z',
};
export const icon = (name: string) => `<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="${icons[name]}" /></svg>`;

/* 地图：位置都是百分比，电脑一套，手机一套；手机上放不下的写 null */

export type Point = readonly [number, number];
export function layout(wide: Record<string, Point>, narrow: Record<string, Point | null>) {
  /** 横的或竖的一段线。竖线以上面那头的横坐标为准 */
  function segment(prefix: string, from: Point | null, to: Point | null) {
    if (!from || !to) return `--${prefix}o:0;`;
    const flat = from[1] === to[1];
    const [a, b] = flat ? [from[0], to[0]] : [from[1], to[1]];
    const x = flat ? Math.min(a, b) : Math.abs(from[0] - to[0]) < 10 || to[0] === from[0] ? to[0] : from[0];
    return `--${prefix}x:${x}%;--${prefix}y:${flat ? from[1] : Math.min(a, b)}%;--${prefix}w:${flat ? `${Math.abs(a - b)}%` : '0px'};--${prefix}h:${flat ? '0px' : `${Math.abs(a - b)}%`};`;
  }
  /** 亮起来时从问话的那一头往外走 */
  const origin = (from: Point | null, to: Point | null) => (from && to && (to[0] < from[0] || to[1] < from[1]) ? '100% 100%' : '0 0');
  return {
    place(id: string) {
      const [x, y] = wide[id]!;
      const small = narrow[id];
      return `--x:${x}%;--y:${y}%;${small ? `--nx:${small[0]}%;--ny:${small[1]}%` : '--no:none'}`;
    },
    edge: (id: string, from: string, to: string, kind: string, lit: boolean, label = '') =>
      `<span class="edge ${kind}${lit ? ' lit' : ''}" data-id="${id}" style="${segment('', wide[from]!, wide[to]!)}${segment('n', narrow[from]!, narrow[to]!)}--from:${origin(wide[from]!, wide[to]!)};--nfrom:${origin(narrow[from]!, narrow[to]!)}"><i></i>${label ? `<em>${label}</em>` : ''}</span>`,
  };
}
/** 只看不点的画面：按钮换成普通文字，键盘走不到 */
export const plain = (html: string) => html.replaceAll('<button type="button"', '<span').replaceAll('</button>', '</span>').replaceAll(/ data-(?:do|key)="[^"]*"| tabindex="-1"| picked(?=")/g, '');
/** none 不画；draft 核对过、还没换上；on 换上了；apart 确认过是两样东西 */
export type Look = 'none' | 'draft' | 'on' | 'apart';
/** 补上的那一条，贴在图上 */
export const tag = (spot: string, on: string, { look, text }: { look: Look; text: string }, lit: boolean, place: string) =>
  `<span class="tag-slot ${look}" data-spot="${spot}" style="${place}"><button type="button" class="spot${lit ? ' lit' : ''}" data-id="${on}" data-key="spot-${spot}" data-do="pick" ${look === 'none' ? 'tabindex="-1" aria-hidden="true"' : ''}>${icon(spot)}<span>${text}</span></button></span>`;
/** 周围颜色淡的那几样 */
export const aside = (id: string, name: string, picked: boolean, place: string) => `<button type="button" class="aside${picked ? ' picked' : ''}" data-id="${id}" data-key="thing-${id}" data-do="pick" style="${place}">${icon(id)}${name}</button>`;

/* 详情 */

export interface Row { name: string; kind?: string; value: string; note: string; by?: string; since?: string; tone?: 'odd' | 'sum' | '' }
export const tierMark = (tier: Tier) => `<i class="tier to-${tier}">${t.tiers[tier]}</i>`;
export const textButton = (action: string, text: string, key: string, more = '') => `<button type="button" class="text" data-do="${action}" data-key="${key}" ${more}>${text}</button>`;
export function sheet({ mark, name, code, trial = '', from, rows, ties }: { mark: string; name: string; code: string; trial?: string; from: string; rows: Row[]; ties: [id: string, name: string][] }) {
  const c = t.columns;
  const list = rows.map((row) => `<tr class="${row.tone ?? ''}"><th scope="row">${row.name}</th><td class="kind">${row.kind ?? t.kinds.find(([pattern]) => pattern.test(row.name))![1]}</td><td class="num">${row.value}</td><td class="note">${row.note}</td><td class="by">${row.by ?? '—'}</td><td class="since">${row.since ?? '—'}</td></tr>`);
  return `<header><h4>${icon(mark)}${name}<i>${code}</i></h4>${trial && `<span class="trial">${trial}</span>`}<p>${c.from} ${from}${style.comma}${t.fields(rows.length)}</p><button type="button" class="icon-btn shut" data-do="shut" data-key="shut" aria-label="${t.close}">${icon('close')}</button></header>
    <div class="scroll"><table><thead><tr><th scope="col">${c.name}</th><th scope="col">${c.kind}</th><th scope="col">${c.value}</th><th scope="col">${c.note}</th><th scope="col">${c.by}</th><th scope="col">${c.since}</th></tr></thead><tbody>${list.join('')}</tbody></table></div><p class="ties">${t.ties}${ties.map(([id, text]) => textButton('pick', text, `tie-${id}`, `data-id="${id}"`)).join('')}</p>`;
}

/* 对话、待确认、版本记录 */

export interface DraftWords { title: string; field: string; why: string; choices: [string, string]; wrong: string; log: [string, string] }
export interface Figure { /** 从图上哪个字段拿来 */ from?: string; name: string; value: (v: Record<string, string | number>) => string; sign?: string; odd?: boolean; result?: boolean }
type Say = Record<string, (v: Record<string, string | number>) => string>;
/** 每个例子自己的字和画法 */
export interface Kit<K extends Kinds, S extends State<K>> {
  spots: Record<K['spot'], SpotRule<K>>;
  waiting: (state: S, spot: K['spot']) => K['question'][];
  things: Record<string, string>;
  people: Record<K['who'], string>;
  questions: Record<K['question'], string>;
  examQuestions: Record<K['question'], string>;
  /** 全部能问的，和平时露出来的几句 */
  all: K['question'][];
  quick: K['question'][];
  answers: Say;
  shorts: Say;
  figures: Record<string, Figure[]>;
  drafts: Record<K['spot'], DraftWords>;
  chips: Record<K['spot'], string>;
  words: { better: (n: number) => string; sameText: string; base: { text: string; by: string } };
  /** 现在的身份看不看得到价格 */
  sees: (state: S) => boolean;
  /** 回答下面的卡片：要发的话、要开标的单子、几家报价 */
  card: (item: Entry<K>, state: S) => string;
  /** 待确认里的依据 */
  proof: (state: S, spot: K['spot']) => string;
  /** 核对时没有用访客改过的数，要说一声 */
  fixed: (state: S) => string;
  /** 版本记录上面多放的 */
  events?: (state: S) => string;
  feeds: (state: S) => string[];
}

export function createPanel<K extends Kinds, S extends State<K>>(kit: Kit<K, S>) {
  const { spots, people, questions, examQuestions, drafts: words, things } = kit;
  const spotIds = Object.keys(spots) as K['spot'][];
  type Reply = AnswerOf<K>;
  const say = (answer: Reply) => tie(kit.answers[answer.say]!(answer.with));
  const short = (answer: Reply) => tie(kit.shorts[answer.say]!(answer.with));

  /** 依据：答案用到的每一样，和走到它为止的路 */
  const basis = (answer: Reply) => answer.path.flatMap((id: string, i) => {
    const parts = answer.path.slice(0, i + 1) as string[];
    if (id in things) return [{ name: things[id]!, id, parts }];
    const spot = spotIds.find((item) => item === id);
    return spot ? [{ name: kit.chips[spot], id: spots[spot].on as string, parts }] : [];
  });

  function entry(item: Entry<K>, state: S, last?: K['who']) {
    const { key } = item;
    const answer: Reply = item.answer;
    const c = t.chat;
    // 换过身份的，前面隔一道
    const divider = last !== undefined && last !== item.who ? `<p class="now-who"><span>${c.now(people[item.who])}</span></p>` : '';
    const you = `<p class="you"><span class="sr-only">${c.you}${style.colon}</span>${questions[item.id]}</p>`;
    // 有价格的旧回答，没有权限的身份一个字也看不到
    if (answer.secret && !kit.sees(state)) return `<li data-entry="${key}">${divider}${you}<div class="reply"><p class="text-line sealed">${icon('lock')}${c.sealed}</p></div></li>`;
    const sums = kit.figures[answer.say];
    const sum = sums ? `<p class="sum">${sums.map(({ from, name, value, sign, odd, result }) => `${sign ? `<i>${sign}</i>` : ''}<span class="${odd ? 'odd' : result ? 'result' : ''}" ${from ? `data-from="${from}"` : ''}><small>${name}</small><b>${value(answer.with)}</b></span>`).join('')}</p>` : '';
    const spot = answer.gap && answer.gap !== 'data' ? (answer.gap as K['spot']) : undefined;
    const gap = spot ? `<p class="gap"><span>${c.gap(words[spot].field)}</span>${textButton('open', c.open, `open-${key}`, `data-spot="${spot}"`)}</p>` : '';
    const list = basis(answer);
    const steps = list.map(({ name, id, parts }, i) => `<button type="button" class="chip" data-do="light" data-parts="${parts.join(' ')}" data-thing="${id}" data-key="basis-${key}-${i}">${name}</button>`).join('');
    return `<li data-entry="${key}">${divider}${you}
    <div class="reply"><span class="sr-only">${c.ai}${style.colon}</span><p class="text-line">${say(answer)}</p>${sum}${kit.card(item, state)}${gap}
    <p class="basis"><button type="button" class="chip all" data-do="light" data-parts="${answer.path.join(' ')}" data-thing="${list.at(-1)!.id}" data-key="basis-${key}">${c.basis}<i>${list.length}</i></button>${steps}</p><p class="meta">${answer.tier ? tierMark(answer.tier) : ''}${c.by(item.n, item.trial)}</p></div></li>`;
  }
  /** 对话从上到下的每一条。刚换了身份、还没问话时，末尾也有一道 */
  const talk = (state: S) => {
    const list = state.chat.map((item, i) => ({ key: String(item.key), html: entry(item, state, state.chat[i - 1]?.who) }));
    const last = state.chat.at(-1);
    return last && last.who !== state.who ? [...list, { key: 'who', html: `<li data-entry="who"><p class="now-who"><span>${t.chat.now(people[state.who])}</span></p></li>` }] : list;
  };

  /** 底下能问的几句 */
  function composer(state: S) {
    const c = t.chat;
    const pill = (id: K['question'], i: number) => `<button type="button" class="ask${!state.all && i > 3 ? ' more' : ''}" data-do="ask" data-ask="${id}" data-key="ask-${id}">${questions[id]}</button>`;
    return `<p class="hint"><span>${c.ask}</span><button type="button" class="text" data-do="all" data-key="all" aria-expanded="${state.all}">${state.all ? c.less : c.more(kit.all.length)}</button></p><div class="asks${state.all ? ' open' : ''}">${(state.all ? kit.all : kit.quick).map(pill).join('')}</div>`;
  }

  function results(check: Check<K>, state: S) {
    const c = t.todo;
    const line = (list: Result<K>[], i: number) => `<td class="${list[i]!.mark}">${short(list[i]!.answer)}<span class="sr-only">${style.paren(c.marks[list[i]!.mark])}</span></td>`;
    const rows = check.after.map(({ id }, i) => {
      const lost = check.lost.includes(i);
      const kind = lost ? 'lost' : check.gained.includes(i) ? 'gained' : short(check.before[i]!.answer) !== short(check.after[i]!.answer) ? 'moved' : '';
      return `<tr class="${kind}" data-row="${i}"><th scope="row">${examQuestions[id]}</th>${line(check.before, i)}${line(check.after, i)}</tr>`;
    }).join('');
    const fixed = kit.fixed(state);
    return `<table class="results"><caption>${c.table}<span>${c.all(check.after.length)}</span></caption><thead><tr><th scope="col">${c.question}</th><th scope="col">${c.old(current(state).n)}</th><th scope="col">${c.fresh}</th></tr></thead><tbody>${rows}</tbody></table>${fixed && `<p class="fixed">${fixed}</p>`}`;
  }

  function draftCard(state: S, draft: Draft<K>) {
    const c = t.todo;
    const { spot, pick, check, held } = draft;
    const word = words[spot];
    const by = spots[spot].by;
    const button = (action: string, text: string, kind = 'act', more = '') => `<button type="button" class="${kind}" data-do="${action}" data-spot="${spot}" data-key="${action}-${spot}" ${more}>${text}</button>`;
    if (check) {
      const i = check.lost[0];
      const bad = i !== undefined;
      const verdict = bad ? { title: c.worse, text: tie(c.worseText(examQuestions[check.after[i]!.id], short(check.before[i]!.answer), short(check.after[i]!.answer)) + word.wrong) }
        : check.gained.length ? { title: kit.words.better(check.gained.length), text: '' } : { title: c.same, text: kit.words.sameText };
      return `<p class="picked-line"><span>${word.field}</span>${word.log[pick!]}</p>${results(check, state)}
      <div class="verdict ${bad ? 'bad' : 'good'}" tabindex="-1" data-key="verdict"><b>${tie(verdict.title)}</b>${verdict.text ? `<p>${verdict.text}</p>` : ''}</div>
      <div class="foot">${bad ? button('retry', c.retry) : `${button('adopt', c.adopt(nextNumber(state)))}${button('retry', c.retry, 'act plain')}`}</div>`;
    }
    const affects = kit.waiting(state, spot);
    return `<p class="why">${word.why}</p>
    <dl><div><dt>${c.field}</dt><dd>${word.field}</dd></div><div><dt>${c.affects}</dt><dd>${affects.length ? affects.map((id) => `<span>${questions[id]}</span>`).join('') : c.none}</dd></div><div><dt>${c.who}</dt><dd>${people[by]}</dd></div><div><dt>${c.proof}</dt><dd>${kit.proof(state, spot)}</dd></div></dl>
    <fieldset><legend>${c.choose}</legend>${word.choices.map((text, i) => `<label class="${pick === i ? 'on' : ''}"><input type="radio" name="pick-${spot}" value="${i}" data-spot="${spot}" data-key="pick-${spot}-${i}" ${pick === i ? 'checked' : ''} />${text}</label>`).join('')}</fieldset>
    ${held ? `<p class="held">${c.holding}</p>` : ''}
    <div class="foot">${button('confirm', c.confirm(people[by], state.who === by), 'act', pick === undefined ? 'disabled' : '')}${button('hold', c.hold, 'act plain', held ? 'disabled' : '')}</div>`;
  }

  function todo(state: S) {
    const c = t.todo;
    const { done } = state;
    const top = done ? `<div class="finished" tabindex="-1" data-key="finished">${icon('todo')}<p><b>${c.done(current(state).n)}</b>${words[done as K['spot']].log[current(state).pick!]}</p><button type="button" class="act plain" data-do="ask" data-ask="${spots[done as K['spot']].question}" data-key="again">${c.again}</button></div>` : '';
    if (!state.drafts.length) return `${top}${done ? '' : `<div class="empty">${icon('todo')}<b>${c.empty}</b><p>${c.emptyText}</p></div>`}`;
    const open = draftOf(state, state.open ?? state.drafts[0]!.spot) ?? state.drafts[0]!;
    return top + state.drafts.map((draft) => {
      const { title } = words[draft.spot];
      const mine = draft === open;
      return `<article class="item${mine ? ' open' : ''}" data-draft="${draft.spot}"><h4>${mine ? `<span>${title}</span>` : `<button type="button" data-do="open" data-spot="${draft.spot}" data-key="head-${draft.spot}">${title}</button>`}<i>${draft.held ? c.held : c.by}</i></h4>${mine ? draftCard(state, draft) : ''}</article>`;
    }).join('');
  }

  function log(state: S) {
    const c = t.log;
    const now = current(state);
    const before = previous(state);
    const item = (version: Version<K>) => {
      const { spot, pick, n, from, to, time, back } = version;
      const word = spot && words[spot];
      return `<li class="${version === now ? 'now' : back ? 'back' : ''}"><h4>${t.version(n)}${version === now ? `<i>${c.now}</i>` : back ? `<i>${c.back}</i>` : ''}<time>${time}</time></h4>
      <p>${word ? `${c.add}${style.colon}${word.log[pick!]}` : kit.words.base.text}</p><p class="meta">${c.by(word ? people[spots[spot].by] : kit.words.base.by)}${word ? c.check(from, to) : c.baseCheck(to)}</p>
      ${version === now && before ? `<button type="button" class="act plain" data-do="rollback" data-key="rollback">${c.rollback(before.n)}</button>` : ''}</li>`;
    };
    return `${kit.events?.(state) ?? ''}<ol>${[...state.versions].reverse().map(item).join('')}</ol><p class="older">${c.older(state.versions[0]!.n - 1)}</p>`;
  }

  const top = (state: S) => {
    const count = state.drafts.length;
    return `<b class="brand">${icon('map')}${t.name}</b><button type="button" class="version" data-do="pane" data-pane="log" data-key="version"><span class="flip"><span>${t.version(current(state).n)}</span></span></button><span class="state ${count ? 'todo' : 'ready'}" data-status>${tie(count ? t.states.todo(count) : t.states.ready)}</span><span class="feeds">${kit.feeds(state).map((name) => `<button type="button" data-do="view" data-view="source" data-key="feed-${name}">${name}</button>`).join('')}</span>`;
  };
  /** alone：窄屏上地图也是一页，同时只有一页在前面 */
  function tabs(state: S, alone = false) {
    const tab = (id: 'map' | 'chat' | 'todo' | 'log', on: boolean) => `<button type="button" class="tab ${id}${on ? ' on' : ''}" data-do="pane" data-pane="${id}" data-key="tab-${id}" aria-pressed="${on}">${icon(id)}<span>${t.tabs[id]}</span>${id === 'todo' && state.drafts.length ? `<i class="count">${state.drafts.length}</i>` : ''}</button>`;
    return tab('map', state.front) + (['chat', 'todo', 'log'] as const).map((id) => tab(id, state.pane === id && !(alone && state.front))).join('');
  }
  const views = (state: S, count: string) => `${(['map', 'source'] as const).map((id) => `<button type="button" data-do="view" data-view="${id}" data-key="view-${id}" class="${state.view === id ? 'on' : ''}" aria-pressed="${state.view === id}">${t.views[id]}</button>`).join('')}<span>${count}</span>`;
  const options = (Object.entries(people) as [K['who'], string][]).map(([id, name]) => `<option value="${id}">${name}</option>`).join('');
  return { say, short, basis, entry, talk, composer, todo, log, top, tabs, views, options };
}
