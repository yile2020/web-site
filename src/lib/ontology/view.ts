/** 水杯那个例子的画面：业务地图、三张原始的表、详情，和回答下面的卡片。外壳里共用的在 panel.ts */
import { answers, desk as t, details, drafts, edges, examQuestions, figures, filled, freeField, people, proof as evidence, questions, shorts, tags, things, type Field } from '../../data/ontology-demo.ts';
import { current, draftOf, isTrial, known, spotIds, spots, waiting, type Cups, type State } from './desk.ts';
import { aside, createPanel, icon, layout, sheet, tag, textButton, tie, tierMark, type Look, type Point, type Row } from './panel.ts';
import { ask, exam, links, matches, paper, score, seesCost, type NodeId, type Ontology, type PartId, type SideId, type Spot, type Tables, type ThingId } from './rules.ts';

export { icon, tie } from './panel.ts';

const free = (state: State) => ask('free', state.tables, current(state).ontology).value;
const mine = (state: State) => state.who === 'buyer';

/** 「B7 蓝杯」那一条，AI 拿两边的到货个数对出来的；次数现数。另外两条没有数据能看 */
function proof(state: State, spot: Spot) {
  if (spot !== 'link') return drafts[spot].proof;
  const { arrivals } = state.base;
  const rows = arrivals.map(({ date, bought, stored }) => `<tr class="${bought === stored ? '' : 'off'}"><th scope="row">${date}</th><td>${bought}</td><td>${stored}</td><td>${tie(bought === stored ? evidence.same : evidence.off(bought - stored))}</td></tr>`).join('');
  return `${tie(evidence.text(arrivals.length, matches(state.base)))}${textButton('proof', state.proof ? t.todo.fold : t.todo.unfold, 'proof', `aria-expanded="${state.proof}"`)}${state.proof ? `<table class="proof"><thead><tr>${evidence.columns.map((name) => `<th scope="col">${name}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>` : ''}`;
}

const panel = createPanel<Cups, State>({
  spots, waiting, things, people, questions, examQuestions, answers, shorts, figures, drafts, proof,
  all: [...paper, 'cost', 'pay'],
  // 前四句在手机上也露出来
  quick: ['free', 'when', 'remind', 'cost', 'ship', 'pay'],
  chips: t.chips,
  words: t,
  sees: ({ who }) => seesCost(who),
  card({ answer, key, sent }, state) {
    const c = t.letter;
    const blocked = `<button type="button" class="act" disabled>${t.urge}</button><span class="reason">${c.arrived}</span>`;
    if (answer.value === 'arrived') return `<p class="blocked">${blocked}</p>`;
    if (answer.value !== 'buyer') return '';
    const { tables } = state;
    const foot = sent ? `<p class="sent">${icon('todo')}${c.sent}</p>`
      : tables.buy.arrived ? `<p class="blocked">${blocked}</p>`
        : `<button type="button" class="act" data-do="send" data-n="${key}" data-key="send-${key}">${c.send(mine(state))}</button>`;
    return `<div class="letter"><p class="to">${c.to(tables)}</p><p>${tables.buy.maker}，${tie(c.text(tables))}</p>${foot}</div>`;
  },
  fixed: (state) => (isTrial(state) ? t.fixed(state.base) : ''),
  feeds: ({ base }) => t.source.list(base).map(({ name }) => name),
});
export const { say, short, basis, talk, composer, todo, log, top, tabs, options } = panel;
export const views = (state: State) => panel.views(state, state.view === 'map' ? mapCounts(state) : t.sourceCount);

/* 地图 */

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

const { place, edge } = layout(wide, narrow);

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

/** 采购单角上的进价。没有权限的只剩一把锁 */
const cost = (state: State) => (seesCost(state.who) ? `<b class="cost" data-field="buy.cost"><span class="sr-only">${t.costName}</span>${t.cost(state.tables.buy.cost)}</b>` : `<span class="cost">${icon('lock')}<span class="sr-only">${t.costName}，${t.hidden}</span></span>`);

function thing(state: State, id: NodeId, still: boolean) {
  const { ontology } = current(state);
  const fields = fieldsOf(state, id);
  const left = id === 'stock' ? free(state) : null;
  const rows = shown[id].map((key) => {
    const field = fields.find((item) => item.key === key)!;
    const odd = !!field.spot && state.gap === field.spot;
    const value = field.value ?? (known(ontology, state.base, 'action') ? t.urge : t.noAction);
    return `<span class="row${odd ? ' odd' : ''}${value === t.noAction ? ' none' : ''}" data-field="${id}.${key}"><span>${field.name}</span><b>${id === 'buy' && key === 'count' ? `${value} 个，${fields.find((item) => item.key === 'due')!.value}${state.tables.buy.arrived ? '' : '到'}` : value}</b></span>`;
  }).join('');
  const extra = left !== null ? `<i class="left" data-field="stock.free">${t.shipFree} ${left}</i>` : `<i>${details[id].id?.(state.tables) ?? ''}${id === 'buy' && !still ? cost(state) : ''}</i>`;
  return `<button type="button" class="thing${state.lit.includes(id) ? ' lit' : ''}${state.picked === id ? ' picked' : ''}" data-id="${id}" data-key="thing-${id}" data-do="pick" style="${place(id)}"><span class="cap">${icon(id)}${things[id]}${extra}</span>${rows}</button>`;
}

/** 业务地图。still 是不能点的，给没有脚本时和首页用，不写进价 */
export function map(state: State, still = false) {
  const lit = (id: PartId) => state.lit.includes(id);
  const looks = Object.fromEntries(spotIds.map((spot) => [spot, spotLook(state, spot)])) as Record<Spot, ReturnType<typeof spotLook>>;
  const html = [
    ...(Object.entries(sides) as [SideId, NodeId][]).map(([id, on]) => edge(`${on}-${id}`, on, id, 'faint', false)),
    ...links.map(([from, to]) => edge(`${from}-${to}`, from, to, '', lit(`${from}-${to}` as PartId), edges[`${from}-${to}` as keyof typeof edges])),
    ...spotIds.map((spot) => edge(`${spot}-stem`, ...stems[spot], `stem ${looks[spot].look}`, lit(spot))),
    ...(Object.keys(sides) as SideId[]).map((id) => aside(id, things[id], state.picked === id, place(id))),
    ...(Object.keys(shown) as NodeId[]).map((id) => thing(state, id, still)),
    ...spotIds.map((spot) => tag(spot, spots[spot].on, looks[spot], lit(spot), place(spot))),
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
  return { text, by: people[spots[spot].by], since: version.n };
}

/** 和它直接连着的 */
const ties = (state: State, id: ThingId): ThingId[] => [...links, ...(Object.entries(sides) as [SideId, NodeId][]), ...(current(state).ontology.same[state.base.buy.item] ? [['product', 'buy']] as const : [])]
  .flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []));

export function detail(state: State) {
  const id = state.picked;
  const { from, id: code, fields } = details[id];
  const { buy } = state.tables;
  const row = (field: Field): Row => {
    const { spot, tier } = field;
    const given = spot ? filledIn(state, spot) : { text: field.note!, by: field.by!, since: field.since! };
    const edit = spot && (given ? textButton('draft', t.redraft, `draft-${spot}`, `data-spot="${spot}"`) : textButton('draft', t.toDraft, `draft-${spot}`, `data-spot="${spot}"`));
    const value = field.secret && !seesCost(state.who) ? `<i class="mute lock">${icon('lock')}${t.hidden}</i>`
      : tier ? (spot ? (given ? `${t.urge}${tierMark(current(state).ontology.remind === 'ai' ? 'free' : tier)}` : `<i class="mute">${t.noAction}</i>`) : tierMark(tier))
      : field.edit ? `<span class="edit"><button type="button" data-do="less" data-field="${field.key}" data-key="less-${field.key}" aria-label="${t.less(field.name)}">−</button><input type="number" inputmode="numeric" min="0" max="${field.key === 'have' && buy.arrived ? 99 + buy.count : 99}" value="${field.value}" data-key="set-${field.key}" name="${field.key}" aria-label="${field.name}" /><button type="button" data-do="plus" data-field="${field.key}" data-key="plus-${field.key}" aria-label="${t.plus(field.name)}">＋</button></span>`
      : field.value ?? `<i class="mute">${t.noValue}</i>`;
    const now = spot === 'action' && given ? `${filled.urge[buy.arrived ? 'no' : 'yes']}。` : '';
    const note = `${given ? `${now}${given.text}` : `<span class="missing">${t.unknown}</span>`}${edit ?? ''}${field.arrive ? textButton('arrive', buy.arrived ? t.arrive.no : t.arrive.yes, 'arrive') : ''}`;
    return { name: field.name, kind: tier && t.action, value, note, by: given?.by, since: given && t.version(given.since), tone: spot && state.gap === spot ? 'odd' : '' };
  };
  const list = fields(state.tables).map(row);
  const left = id === 'stock' ? free(state) : null;
  if (left !== null) {
    const { n } = state.versions.findLast(({ spot, back }) => spot === 'note' && !back)!;
    list.splice(2, 0, { name: freeField.name, value: String(left), note: freeField.note, by: freeField.from, since: t.version(n), tone: 'sum' });
  }
  const trial = (id === 'stock' || id === 'buy') && isTrial(state) ? `${t.trial.text}${textButton('reset', t.trial.reset, 'reset')}` : '';
  return sheet({ mark: id, name: things[id], code: code?.(state.tables) ?? '', trial, from, rows: list, ties: ties(state, id).map((other) => [other, things[other]]) });
}

export const right = (tables: Tables, ontology: Ontology) => score(exam(tables, ontology));
