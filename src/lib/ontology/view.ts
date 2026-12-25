/** 工作台里每一块画成什么。构建时用它写出首屏，浏览器里用同一份重画，两边不会不一样。
    字都来自 data/，访客只能填数字 */
import { answers, desk as t, details, drafts as words, edges, examQuestions, figures, filled, freeField, questions, shorts, tags, things, type Field } from '#data/ontology-demo';
import { current, draftOf, isTrial, known, previous, spotIds, spots, waiting, type Check, type Draft, type Entry, type SideId, type State, type ThingId, type Version } from './desk';
import { ask, exam, links, paper, score, type Answer, type NodeId, type Ontology, type PartId, type QuestionId, type Results, type Spot, type Tables } from './rules';

/** 数字和量词不拆到两行 */
export const tie = (text: string) => text.replace(/(\d) (?=[个日题道版])/g, '$1\u00a0');
export const say = (answer: Answer) => tie(answers[answer.say]!(answer.with));
export const short = (answer: Answer) => tie(shorts[answer.say]!(answer.with));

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
};
export const icon = (name: string) => `<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="${icons[name]}" /></svg>`;

const free = (state: State) => ask('free', state.tables, current(state).ontology).value;

/* 地图 */

type Point = readonly [number, number];
const wide: Record<ThingId | Spot, Point> = {
  order: [17, 33], product: [50, 33], stock: [83, 33], client: [17, 74], buy: [50, 74], maker: [83, 74],
  delivery: [9, 6.5], invoice: [25, 6.5], price: [50, 6.5], bin: [83, 6.5], address: [17, 95], payment: [50, 95],
  note: [83, 53.5], link: [50, 53.5], action: [83, 95],
};
/** 手机上两列。放不下的两样不画 */
const narrow: Record<ThingId | Spot, Point | null> = {
  order: [25, 20.5], client: [75, 20.5], product: [25, 47], stock: [75, 47], buy: [25, 79], maker: [75, 79],
  delivery: [13.5, 4.5], invoice: [38, 4.5], address: [75, 4.5], payment: [25, 96], price: null, bin: null,
  note: [75, 63], link: [25, 63], action: [75, 96],
};
/** 周围的东西挂在哪一样上 */
const sides: Record<SideId, NodeId> = { delivery: 'order', invoice: 'order', price: 'product', bin: 'stock', address: 'client', payment: 'buy' };
/** 补上的三处从哪里连到哪里 */
const stems: Record<Spot, [NodeId, NodeId | Spot]> = { note: ['stock', 'note'], link: ['product', 'buy'], action: ['maker', 'action'] };

/** 横的或竖的一段线，两种排法各一套坐标。竖线以上面那头的横坐标为准 */
function segment(prefix: string, from: Point | null, to: Point | null) {
  if (!from || !to) return `--${prefix}o:0;`;
  const flat = from[1] === to[1];
  const [a, b] = flat ? [from[0], to[0]] : [from[1], to[1]];
  const x = flat ? Math.min(a, b) : Math.abs(from[0] - to[0]) < 10 || to[0] === from[0] ? to[0] : from[0];
  return `--${prefix}x:${x}%;--${prefix}y:${flat ? from[1] : Math.min(a, b)}%;--${prefix}w:${flat ? `${Math.abs(a - b)}%` : '0px'};--${prefix}h:${flat ? '0px' : `${Math.abs(a - b)}%`};`;
}
/** 亮起来时从问话的那一头往外走 */
const origin = (from: Point | null, to: Point | null) => (from && to && (to[0] < from[0] || to[1] < from[1]) ? '100% 100%' : '0 0');
const place = (id: ThingId | Spot) => {
  const [x, y] = wide[id];
  const small = narrow[id];
  return `--x:${x}%;--y:${y}%;${small ? `--nx:${small[0]}%;--ny:${small[1]}%` : '--no:none'}`;
};
const edge = (id: string, from: ThingId | Spot, to: ThingId | Spot, kind: string, lit: boolean, label = '') =>
  `<span class="edge ${kind}${lit ? ' lit' : ''}" data-id="${id}" style="${segment('', wide[from], wide[to])}${segment('n', narrow[from], narrow[to])}--from:${origin(wide[from], wide[to])};--nfrom:${origin(narrow[from], narrow[to])}"><i></i>${label ? `<em>${label}</em>` : ''}</span>`;

/** none 不画；draft 核对过、还没换上；on 换上了；apart 确认过是两样东西 */
export type Look = 'none' | 'draft' | 'on' | 'apart';
const tagText = (spot: Spot, { held, same, remind }: Ontology, t: Tables) =>
  spot === 'note' ? held && tags.note[held] : spot === 'action' ? remind && tags.action[remind] : same[t.buy.item] === undefined ? undefined : same[t.buy.item] ? tags.link.yes(t) : tags.link.no(t);
export function spotLook(state: State, spot: Spot): { look: Look; text: string } {
  const draft = draftOf(state, spot);
  const { ontology } = current(state);
  if (draft?.check && draft.check.verdict !== 'worse') return { look: 'draft', text: tagText(spot, spots[spot].patches[draft.pick!](ontology, state.base), state.base)! };
  const text = tagText(spot, ontology, state.base);
  return text ? { look: spot === 'link' && !ontology.same[state.base.buy.item] ? 'apart' : 'on', text } : { look: 'none', text: '' };
}

/** 刚确认的那一条，落到图上写什么 */
export const draftTag = (state: State, spot: Spot) => tagText(spot, spots[spot].patches[draftOf(state, spot)!.pick!](current(state).ontology, state.base), state.base)!;

/** 六样主要东西的卡片上写哪两行。key 和 details 里的字段对得上 */
const shown: Record<NodeId, string[]> = { order: ['item', 'need'], client: ['name', 'open'], product: ['name', 'code'], stock: ['have', 'held'], buy: ['item', 'count'], maker: ['name', 'act'] };
const fieldsOf = (state: State, id: ThingId) => details[id].fields(state.tables);

function thing(state: State, id: NodeId) {
  const { ontology } = current(state);
  const fields = fieldsOf(state, id);
  const left = id === 'stock' ? free(state) : null;
  const rows = shown[id].map((key) => {
    const field = fields.find((item) => item.key === key)!;
    const odd = !!field.spot && state.gap === field.spot;
    const value = field.value ?? (known(ontology, state.base, 'action') ? t.urge : t.noAction);
    return `<span class="row${odd ? ' odd' : ''}${value === t.noAction ? ' none' : ''}" data-field="${id}.${key}"><span>${field.name}</span><b>${id === 'buy' && key === 'count' ? `${value} 个，${state.tables.buy.due} 日到` : value}</b></span>`;
  }).join('');
  const extra = left !== null ? `<i class="left" data-field="stock.free">${t.shipFree} ${left}</i>` : `<i>${details[id].id?.(state.tables) ?? ''}</i>`;
  return `<button type="button" class="thing${state.lit.includes(id) ? ' lit' : ''}${state.picked === id ? ' picked' : ''}" data-id="${id}" data-key="thing-${id}" data-do="pick" style="${place(id)}"><span class="cap">${icon(id)}${things[id]}${extra}</span>${rows}</button>`;
}

/** 业务地图。still 是不能点的，给没有脚本时和首页用 */
export function map(state: State, still = false) {
  const lit = (id: PartId) => state.lit.includes(id);
  const looks = Object.fromEntries(spotIds.map((spot) => [spot, spotLook(state, spot)])) as Record<Spot, ReturnType<typeof spotLook>>;
  const html = [
    ...(Object.entries(sides) as [SideId, NodeId][]).map(([id, on]) => edge(`${on}-${id}`, on, id, 'faint', false)),
    ...links.map(([from, to]) => edge(`${from}-${to}`, from, to, '', lit(`${from}-${to}` as PartId), edges[`${from}-${to}` as keyof typeof edges])),
    ...spotIds.map((spot) => edge(`${spot}-stem`, ...stems[spot], `stem ${looks[spot].look}`, lit(spot))),
    ...(Object.keys(sides) as SideId[]).map((id) => `<button type="button" class="aside${state.picked === id ? ' picked' : ''}" data-id="${id}" data-key="thing-${id}" data-do="pick" style="${place(id)}">${icon(id)}${things[id]}</button>`),
    ...(Object.keys(shown) as NodeId[]).map((id) => thing(state, id)),
    ...spotIds.map((spot) => `<span class="tag-slot ${looks[spot].look}" data-spot="${spot}" style="${place(spot)}"><button type="button" class="spot${lit(spot) ? ' lit' : ''}" data-id="${spots[spot].on}" data-key="spot-${spot}" data-do="pick" ${looks[spot].look === 'none' ? 'tabindex="-1" aria-hidden="true"' : ''}>${icon(spot)}<span>${looks[spot].text}</span></button></span>`),
  ].join('');
  return still ? html.replaceAll('<button type="button"', '<span').replaceAll('</button>', '</span>').replaceAll(/ data-(?:do|key)="[^"]*"| tabindex="-1"| picked(?=")/g, '') : html;
}
/** 图的文字说明 */
export const describe = (state: State) => t.label(
  (Object.keys(shown) as NodeId[]).map((id) => `${things[id]}：${shown[id].map((key) => fieldsOf(state, id).find((field) => field.key === key)!).filter(({ value }) => value).map(({ name, value }) => `${name} ${value}`).join('，')}`).join('；'),
  spotIds.map((spot) => spotLook(state, spot)).filter(({ look }) => look === 'on').map(({ text }) => text),
);
export const mapCounts = (state: State) => t.counts(Object.keys(things).length, links.length + Object.keys(sides).length + (current(state).ontology.same[state.base.buy.item] ? 1 : 0));

/* 三张原始的表 */

export function source(state: State) {
  const { ontology } = current(state);
  const link = ontology.same[state.base.buy.item];
  const base = state.versions.findLast(({ spot, back }) => spot === 'link' && !back);
  const sheets = t.source.list(state.tables).map(({ name, table, rows }) => `<section class="sheet"><h4>${icon('table')}${name}<i>${table}</i></h4><dl>${rows.map((row) => `<div class="${row.cup === 'odd' && link ? 'same' : row.cup ?? ''}"><dt>${row.name}</dt><dd>${row.value}</dd></div>`).join('')}</dl></section>`).join('');
  const pair = (kind: string, a: string, sign: string, b: string, text: string) => `<li class="${kind}"><b>${a}</b><i>${sign}</i><b>${b}</b><span>${text}</span></li>`;
  const { order, stock, buy } = state.base;
  return `<div class="sheets">${sheets}</div><ul class="pairs">${pair('same', order.item, '＝', stock.code, `${t.source.same}，${t.source.at(12)}`)}${link ? pair('same', buy.item, '＝', stock.code, `${t.source.same}，${t.source.at(base!.n)}`) : link === null ? pair('odd', buy.item, '≠', stock.code, `${tags.link.no(state.base)}，${t.source.at(base!.n)}`) : pair('odd', buy.item, '？', stock.code, t.source.pending)}</ul>`;
}

/* 详情 */

/** 三处的说明，现在写着什么，谁确认的，哪一版加的 */
function filledIn(state: State, spot: Spot) {
  const { ontology } = current(state);
  if (!known(ontology, state.base, spot)) return undefined;
  const version = state.versions.findLast((item) => item.spot === spot && !item.back)!;
  const code = ontology.same[state.base.buy.item];
  const text = spot === 'note' ? filled.note[ontology.held!] : spot === 'action' ? filled.action[ontology.remind!] : code ? filled.link.yes(state.base) : filled.link.no(state.base);
  return { text, by: words[spot].by, since: version.n };
}

/** 和它直接连着的 */
const ties = (state: State, id: ThingId): ThingId[] => [...links, ...(Object.entries(sides) as [SideId, NodeId][]), ...(current(state).ontology.same[state.base.buy.item] ? [['product', 'buy']] as const : [])]
  .flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []));

export function detail(state: State) {
  const id = state.picked;
  const { from, id: code, fields } = details[id];
  const row = (field: Field, now = true) => {
    const spot = field.spot;
    const given = spot ? filledIn(state, spot) : { text: field.note!, by: field.by!, since: field.since! };
    const value = field.edit
      ? `<span class="edit"><button type="button" data-do="less" data-field="${field.key}" data-key="less-${field.key}" aria-label="${t.less(field.name)}">−</button><input type="number" inputmode="numeric" min="0" max="99" value="${field.value}" data-key="set-${field.key}" name="${field.key}" aria-label="${field.name}" /><button type="button" data-do="plus" data-field="${field.key}" data-key="plus-${field.key}" aria-label="${t.plus(field.name)}">＋</button></span>`
      : field.value ?? (spot && given ? t.urge : `<i class="mute">${spot ? t.noAction : t.noValue}</i>`);
    const note = given ? `${given.text}${spot ? `<button type="button" class="text" data-do="draft" data-spot="${spot}" data-key="draft-${spot}">${t.redraft}</button>` : ''}`
      : `<span class="missing">${t.unknown}</span><button type="button" class="text" data-do="draft" data-spot="${spot}" data-key="draft-${spot}">${t.toDraft}</button>`;
    return `<tr class="${spot && state.gap === spot ? 'odd' : ''}${now ? '' : ' sum'}"><th scope="row">${field.name}</th><td class="kind">${t.kinds.find(([name]) => name.test(field.name))![1]}</td><td class="num">${value}</td><td class="note">${note}</td><td class="by">${given?.by ?? '—'}</td><td class="since">${given ? t.version(given.since) : '—'}</td></tr>`;
  };
  const list = fields(state.tables).map((field) => row(field));
  const left = id === 'stock' ? free(state) : null;
  if (left !== null) {
    const { n } = state.versions.findLast(({ spot, back }) => spot === 'note' && !back)!;
    list.push(row({ key: 'free', name: freeField.name, value: String(left), note: freeField.note, by: freeField.from, since: n }, false));
  }
  const c = t.columns;
  const trial = id === 'stock' && isTrial(state) ? `<span class="trial">${t.trial.text}<button type="button" class="text" data-do="reset" data-key="reset">${t.trial.reset}</button></span>` : '';
  return `<header><h4>${icon(id)}${things[id]}<i>${code?.(state.tables) ?? ''}</i></h4>${trial}<p>${c.from} ${from}，${t.fields(list.length)}</p><button type="button" class="icon-btn shut" data-do="shut" data-key="shut" aria-label="${t.close}">${icon('close')}</button></header>
    <div class="scroll"><table><thead><tr><th scope="col">${c.name}</th><th scope="col">${c.kind}</th><th scope="col">${c.value}</th><th scope="col">${c.note}</th><th scope="col">${c.by}</th><th scope="col">${c.since}</th></tr></thead><tbody>${list.join('')}</tbody></table></div><p class="ties">${t.ties}${ties(state, id).map((other) => `<button type="button" class="text" data-do="pick" data-id="${other}" data-key="tie-${other}">${things[other]}</button>`).join('')}</p>`;
}

/* 对话 */

/** 依据：答案用到的每一样，和走到它为止的路 */
export const basis = (answer: Answer) => answer.path.flatMap((id, i) => {
  const parts = answer.path.slice(0, i + 1);
  if (id in things) return [{ name: things[id as ThingId], id: id as ThingId, parts }];
  if ((spotIds as string[]).includes(id)) return [{ name: { note: '「预留」的说明', link: '「B7 蓝杯」的说明', action: '「催供应商」的规矩' }[id as Spot], id: spots[id as Spot].on, parts }];
  return [];
});

export function entry(item: Entry, tables: Tables) {
  const { answer, key } = item;
  const c = t.chat;
  const sums = figures[answer.say];
  const sum = sums ? `<p class="sum">${sums.map(({ from, name, value, sign, odd, result }) => `${sign ? `<i>${sign}</i>` : ''}<span class="${odd ? 'odd' : result ? 'result' : ''}" ${from ? `data-from="${from}"` : ''}><small>${name}</small><b>${value(answer.with)}</b></span>`).join('')}</p>` : '';
  const spot = answer.gap && answer.gap !== 'data' ? answer.gap : undefined;
  const gap = spot ? `<p class="gap"><span>${c.gap(words[spot].field)}</span><button type="button" class="text" data-do="open" data-spot="${spot}" data-key="open-${key}">${c.open}</button></p>` : '';
  const letter = answer.value === 'buyer' ? `<div class="letter"><p class="to">${c.to(tables)}</p><p>${tables.buy.maker}，${tie(c.letter(tables))}</p>${item.sent ? `<p class="sent">${icon('todo')}${c.sent}</p>` : `<button type="button" class="act" data-do="send" data-n="${key}" data-key="send-${key}">${c.send}</button>`}</div>` : '';
  const list = basis(answer);
  const steps = list.map(({ name, id, parts }, i) => `<button type="button" class="chip" data-do="light" data-parts="${parts.join(' ')}" data-thing="${id}" data-key="basis-${key}-${i}">${name}</button>`).join('');
  return `<li data-entry="${key}"><p class="you"><span class="sr-only">${c.you}：</span>${questions[item.id]}</p>
    <div class="reply"><span class="sr-only">${c.ai}：</span><p class="text-line">${say(answer)}</p>${sum}${letter}${gap}
    <p class="basis"><button type="button" class="chip all" data-do="light" data-parts="${answer.path.join(' ')}" data-thing="${list.at(-1)!.id}" data-key="basis-${key}">${c.basis}<i>${list.length}</i></button>${steps}</p><p class="meta">${c.by(item.n, item.trial)}</p></div></li>`;
}

/** 底下能问的几句：先放跟着图变的那四句 */
const quick: QuestionId[] = ['free', 'ship', 'when', 'remind'];
export function composer(state: State) {
  const c = t.chat;
  const pill = (id: QuestionId) => `<button type="button" class="ask" data-do="ask" data-ask="${id}" data-key="ask-${id}">${questions[id]}</button>`;
  return `<p class="hint"><span>${c.ask}</span><button type="button" class="text" data-do="all" data-key="all" aria-expanded="${state.all}">${state.all ? c.less : c.more}</button></p><div class="asks${state.all ? ' open' : ''}">${(state.all ? paper : quick).map(pill).join('')}</div>`;
}

/* 待确认 */

function results(check: Check, state: State) {
  const c = t.todo;
  const line = (results: Results, i: number) => `<td class="${results[i]!.mark}">${short(results[i]!.answer)}<span class="sr-only">（${c.marks[results[i]!.mark]}）</span></td>`;
  const rows = check.after.map(({ id }, i) => {
    const lost = check.lost.includes(i);
    const kind = lost ? 'lost' : check.gained.includes(i) ? 'gained' : short(check.before[i]!.answer) !== short(check.after[i]!.answer) ? 'moved' : '';
    return `<tr class="${kind}" data-row="${i}"><th scope="row">${examQuestions[id]}</th>${line(check.before, i)}${line(check.after, i)}</tr>`;
  }).join('');
  return `<table class="results"><caption>${c.table}<span>${c.all}</span></caption><thead><tr><th scope="col">${c.question}</th><th scope="col">${c.old(current(state).n)}</th><th scope="col">${c.fresh}</th></tr></thead><tbody>${rows}</tbody></table>${isTrial(state) ? `<p class="fixed">${c.fixed(state.base)}</p>` : ''}`;
}

function draftCard(state: State, draft: Draft) {
  const c = t.todo;
  const { spot, pick, check, held } = draft;
  const word = words[spot];
  const next = Math.max(...state.versions.map(({ n }) => n)) + 1;
  const button = (action: string, text: string, kind = 'act', more = '') => `<button type="button" class="${kind}" data-do="${action}" data-spot="${spot}" data-key="${action}-${spot}" ${more}>${text}</button>`;
  if (check) {
    const i = check.lost[0];
    const bad = i !== undefined;
    const verdict = bad ? { title: c.worse, text: tie(c.worseText(examQuestions[paper[i]!], short(check.before[i]!.answer), short(check.after[i]!.answer)) + word.wrong) }
      : check.gained.length ? { title: c.better(check.gained.length), text: '' } : { title: c.same, text: c.sameText };
    return `<p class="picked-line"><span>${word.field}</span>${word.log[pick!]}</p>${results(check, state)}
      <div class="verdict ${bad ? 'bad' : 'good'}" tabindex="-1" data-key="verdict"><b>${tie(verdict.title)}</b>${verdict.text ? `<p>${verdict.text}</p>` : ''}</div>
      <div class="foot">${bad ? button('retry', c.retry) : `${button('adopt', c.adopt(next))}${button('retry', c.retry, 'act plain')}`}</div>`;
  }
  const affects = waiting(state, spot);
  return `<p class="why">${word.why}</p>
    <dl><div><dt>${c.field}</dt><dd>${word.field}</dd></div><div><dt>${c.affects}</dt><dd>${affects.length ? affects.map((id) => `<span>${questions[id]}</span>`).join('') : c.none}</dd></div><div><dt>${c.who}</dt><dd>${word.by}</dd></div></dl>
    <fieldset><legend>${c.choose}</legend>${word.choices.map((text, i) => `<label class="${pick === i ? 'on' : ''}"><input type="radio" name="pick-${spot}" value="${i}" data-spot="${spot}" data-key="pick-${spot}-${i}" ${pick === i ? 'checked' : ''} />${text}</label>`).join('')}</fieldset>
    ${held ? `<p class="held">${c.held}</p>` : ''}
    <div class="foot">${button('confirm', c.confirm(word.by), 'act', pick === undefined ? 'disabled' : '')}${button('hold', c.hold, 'act plain', held ? 'disabled' : '')}</div>`;
}

export function todo(state: State) {
  const c = t.todo;
  const done = state.done;
  const top = done ? `<div class="finished" tabindex="-1" data-key="finished">${icon('todo')}<p><b>${c.done(current(state).n)}</b>${words[done].log[current(state).pick!]}</p><button type="button" class="act plain" data-do="ask" data-ask="${spots[done].question}" data-key="again">${c.again}</button></div>` : '';
  if (!state.drafts.length) return `${top}${done ? '' : `<div class="empty">${icon('todo')}<b>${c.empty}</b><p>${c.emptyText}</p></div>`}`;
  const open = draftOf(state, state.open ?? state.drafts[0]!.spot) ?? state.drafts[0]!;
  return top + state.drafts.map((draft) => {
    const { title } = words[draft.spot];
    const mine = draft === open;
    return `<article class="item${mine ? ' open' : ''}" data-draft="${draft.spot}"><h4>${mine ? `<span>${title}</span>` : `<button type="button" data-do="open" data-spot="${draft.spot}" data-key="head-${draft.spot}">${title}</button>`}<i>${draft.held ? '先放着' : c.by}</i></h4>${mine ? draftCard(state, draft) : ''}</article>`;
  }).join('');
}

/* 版本记录 */

export function log(state: State) {
  const c = t.log;
  const now = current(state);
  const before = previous(state);
  const item = (version: Version) => {
    const { spot, pick, n, from, to, time, back } = version;
    const word = spot && words[spot];
    return `<li class="${version === now ? 'now' : back ? 'back' : ''}"><h4>${t.version(n)}${version === now ? `<i>${c.now}</i>` : back ? `<i>${c.back}</i>` : ''}<time>${time}</time></h4>
      <p>${word ? `${c.add}：${word.log[pick!]}` : c.base}</p><p class="meta">${word ? word.by : c.baseBy}${c.by}。${word ? c.check(from, to) : c.baseCheck(to)}</p>
      ${version === now && before ? `<button type="button" class="act plain" data-do="rollback" data-key="rollback">${c.rollback(before.n)}</button>` : ''}</li>`;
  };
  return `<ol>${[...state.versions].reverse().map(item).join('')}</ol><p class="older">${c.older}</p>`;
}

/* 顶栏和页签 */

export function status(state: State) {
  const count = state.drafts.length;
  return count ? { kind: 'todo', text: t.states.todo(count) } : { kind: 'ready', text: t.states.ready };
}
export const top = (state: State) => {
  const { kind, text } = status(state);
  return `<b class="brand">${icon('map')}${t.name}</b><button type="button" class="version" data-do="pane" data-pane="log" data-key="version"><span class="flip"><span>${t.version(current(state).n)}</span></span></button><span class="state ${kind}" data-status>${tie(text)}</span><span class="feeds">${t.source.list(state.base).map(({ name }) => `<button type="button" data-do="view" data-view="source" data-key="feed-${name}">${name}</button>`).join('')}</span>`;
};
/** alone：窄屏上地图也是一页，同时只有一页在前面 */
export function tabs(state: State, alone = false) {
  const tab = (id: 'map' | 'chat' | 'todo' | 'log', on: boolean) => `<button type="button" class="tab ${id}${on ? ' on' : ''}" data-do="pane" data-pane="${id}" data-key="tab-${id}" aria-pressed="${on}">${icon(id)}<span>${t.tabs[id]}</span>${id === 'todo' && state.drafts.length ? `<i class="count">${state.drafts.length}</i>` : ''}</button>`;
  return tab('map', state.front) + (['chat', 'todo', 'log'] as const).map((id) => tab(id, state.pane === id && !(alone && state.front))).join('');
}
export const views = (state: State) => `${(['map', 'source'] as const).map((id) => `<button type="button" data-do="view" data-view="${id}" data-key="view-${id}" class="${state.view === id ? 'on' : ''}" aria-pressed="${state.view === id}">${t.views[id]}</button>`).join('')}<span>${state.view === 'map' ? mapCounts(state) : t.sourceCount}</span>`;

export const right = (tables: Tables, ontology: Ontology) => score(exam(tables, ontology));
