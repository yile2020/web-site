/** 采购询价的画面：地图、三张表、详情，和回答下面的确认单、几家报价。外壳里共用的在 ../panel.ts */
import { answers, desk as t, drafts, examQuestions, fieldNames as f, notes, people, questions, shorts, sides, tables, tags, things } from '#data/ontology-bids';
import { style } from '#data/ontology-shell';
import { current, draftOf } from '../core.ts';
import { aside, createPanel, icon, layout, sheet, tag, textButton, tie, tierMark, type Look, type Point, type Row } from '../panel.ts';
import { isStale, isTrial, spots, waiting, type Bids, type State } from './desk.ts';
import { check, live, rfqIds, seesPrice, slots, stageOf, type NodeId, type PartId, type Quote, type RfqId, type SideId, type Slot, type Spot, type ThingId } from './rules.ts';

const isRfq = (id: string): id is RfqId => (rfqIds as string[]).includes(id);
const rfqOf = (state: State, id: RfqId) => state.tables.rfqs[id];
/** 眼前这张询价单的第几格报价 */
const quoteAt = (state: State, slot: Slot): Quote | undefined => rfqOf(state, state.focus).quotes[slot];
const isMine = (state: State) => state.who === 'buyer';
const locked = (text: string) => `<i class="mute lock">${icon('lock')}${text}</i>`;
/** 价格现在写什么：没开标是封着的，没有权限的只看到一把锁 */
const priceOf = (state: State, id: RfqId, { price }: Quote) => {
  const { opened, unit } = rfqOf(state, id);
  return !opened ? locked(t.sealed) : seesPrice(state.who) ? t.price(price, unit) : locked(t.hidden);
};
const whyOf = (state: State, id: RfqId, n = current(state).n) => {
  const { why, got, min } = check(state.tables, current(state).ontology, id);
  return t.why[why]!({ got, min: min ?? 0, n });
};

/* 对话里的卡片 */

function openSheet({ key, sheet: rows, ticks, opened, n }: State['chat'][number], state: State) {
  if (!rows) return '';
  const name = (id: RfqId) => rfqOf(state, id).item;
  const list = rows.map(({ id, ok, why, got, min }) => {
    const on = (opened ?? ticks!).includes(id);
    return `<label class="${ok ? '' : 'no'}"><input type="checkbox" name="tick" data-n="${key}" value="${id}" data-key="tick-${key}-${id}" ${on ? 'checked' : ''} ${ok && !opened ? '' : 'disabled'} /><b>${name(id)}</b><span>${tie(t.why[why]!({ got, min: min ?? 0, n }))}</span></label>`;
  }).join('');
  const stale = !opened && isStale(state, rows);
  const foot = opened ? `<p class="sent">${icon('todo')}${t.open.done(opened.map(name).join(style.list))}</p><p class="meta">${t.open.by}</p>`
    : !rows.some(({ ok }) => ok) ? ''
      : `<p class="blocked"><button type="button" class="act" data-do="unseal" data-n="${key}" data-key="unseal-${key}" ${stale || !ticks!.length ? 'disabled' : ''}>${tie(t.open.confirm(ticks!.length, isMine(state)))}</button>${stale ? `<span class="reason">${t.open.stale}</span>` : !ticks!.length ? `<span class="reason">${t.open.none}</span>` : ''}</p>`;
  return `<fieldset class="sheet-of"><legend>${t.open.title}</legend>${list}${foot}</fieldset>`;
}
/** 几家报价排在一起，选定的按钮只有采购员能点 */
function offers({ key }: State['chat'][number], state: State) {
  const { chosen, unit } = rfqOf(state, 'box');
  const { need } = state.tables;
  const rows = live(rfqOf(state, 'box')).sort((a, b) => a.price - b.price).map(({ slot, short, price, arrive }) => {
    const late = arrive - need;
    const act = chosen === slot ? `<span class="sent">${t.award.done}</span>` : chosen === undefined && isMine(state) ? `<button type="button" class="act plain" data-do="award" data-id="box" data-slot="${slot}" data-key="award-${key}-${slot}" aria-label="${t.award.pick(short)}">${t.award.button}</button>` : '';
    return `<tr class="${chosen === slot ? 'chosen' : ''}"><th scope="row">${short}</th><td data-from="q${slot}.price"><b>${t.price(price, unit)}</b></td><td>${tie(t.arrive(arrive))}<small class="${late > 0 ? 'late' : ''}">${tie(late > 0 ? t.late(late) : t.onTime)}</small></td><td>${act}</td></tr>`;
  }).join('');
  const ask = chosen === undefined && !isMine(state) ? `<button type="button" class="act" data-do="become" data-key="become-${key}">${t.award.switch}</button>` : '';
  return `<table class="offers"><thead><tr>${t.offers.map((name) => `<th scope="col">${name}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>${ask}`;
}

const panel = createPanel<Bids, State>({
  // 依据里要分得清是哪一家的报价
  spots, waiting, people,
  things: { ...things, ...Object.fromEntries(tables.rfqs.box.quotes.map(({ short }, slot) => [`q${slot}`, t.quoteOf(short)])) },
  questions, examQuestions, answers, shorts, drafts,
  figures: {},
  all: ['cheap', 'open', 'pick', 'when', 'box', 'tape', 'film', 'award'],
  quick: ['cheap', 'open', 'pick', 'when', 'tape', 'award'],
  chips: t.chips,
  words: t,
  sees: ({ who }) => seesPrice(who),
  proof: (_, spot) => drafts[spot].proof,
  card: (item, state) => (item.sheet ? openSheet(item, state) : item.answer.value === 'yours' ? offers(item, state) : ''),
  fixed: (state) => (isTrial(state) ? t.fixed : ''),
  events({ events, tables: { rfqs } }) {
    const e = t.events;
    if (!events.length) return '';
    const list = events.map((event) => `<li><h4>${event.kind === 'open' ? e.open(event.ids.map((id) => rfqs[id].item).join(style.list)) : e.award(rfqs[event.id].item, event.short)}<time>${event.time}</time></h4><p class="meta">${people[event.who]}${style.stop}${event.kind === 'open' ? e.openBy : e.awardBy}</p></li>`);
    return `<h4 class="log-head">${e.heading}</h4><ol class="events">${list.reverse().join('')}</ol><h4 class="log-head">${t.versions}</h4>`;
  },
  feeds: () => [t.source.name],
});
export const { say, short, basis, talk, composer, todo, log, top, tabs, options } = panel;
export const views = (state: State) => panel.views(state, state.view === 'map' ? t.counts(14, 12) : t.sourceCount);

/* 地图 */

const rows = [18, 46, 74] as const;
const small = [23, 50, 77] as const;
const wide: Record<ThingId | Spot, Point> = {
  request: [11.5, 46], order: [11.5, 14], product: [11.5, 78],
  box: [37, rows[0]], tape: [37, rows[1]], film: [37, rows[2]],
  q0: [64.5, rows[0]], q1: [64.5, rows[1]], q2: [64.5, rows[2]],
  m0: [89, rows[0]], m1: [89, rows[1]], m2: [89, rows[2]],
  quorum: [37, 95], receipt: [64.5, 95], payment: [89, 95],
};
const narrow: Record<ThingId | Spot, Point | null> = {
  request: [25, 6], order: null, product: null,
  box: [25, small[0]], tape: [25, small[1]], film: [25, small[2]],
  q0: [75, small[0]], q1: [75, small[1]], q2: [75, small[2]],
  m0: null, m1: null, m2: null,
  quorum: [25, 95.5], receipt: [66, 6], payment: [88, 6],
};
const { place, edge } = layout(wide, narrow);
/** 收货单、付款接在最下面那家报价和供应商后面 */
const hung = (last: number): Record<SideId, NodeId> => ({ order: 'request', product: 'request', receipt: `q${last}` as 'q0', payment: `m${last}` as 'm0' });
const lastOf = (state: State) => rfqOf(state, state.focus).quotes.length - 1;

const look = (state: State): { look: Look; text: string } => {
  const draft = draftOf(state, 'quorum');
  if (draft?.check) return { look: 'draft', text: draftTag(state) };
  const { min } = current(state).ontology;
  return min === undefined ? { look: 'none', text: '' } : { look: 'on', text: tags[min]! };
};
/** 刚确认的那一条，落到图上写什么 */
export const draftTag = (state: State) => tags[spots.quorum.patches[draftOf(state, 'quorum')!.pick!]({}, state.base).min!]!;

const card = (state: State, id: NodeId, name: string, extra: string, body: string, kind = '') =>
  `<button type="button" class="thing slim ${kind}${state.lit.includes(id) ? ' lit' : ''}${state.picked === id ? ' picked' : ''}" data-id="${id}" data-key="thing-${id}" data-do="pick" style="${place(id)}"><span class="cap">${icon(isRfq(id) ? 'rfq' : id === 'request' ? 'request' : 'quote')}${name}${extra}</span>${body}</button>`;
const line = (field: string, name: string, value: string, odd = false) => `<span class="row${odd ? ' odd' : ''}" data-field="${field}"><span>${name}</span><b>${value}</b></span>`;

export function map(state: State) {
  const lit = (id: PartId) => state.lit.includes(id);
  const { tables, focus } = state;
  const { ontology } = current(state);
  const tagged = look(state);
  const asking = rfqOf(state, focus);
  const sides = hung(lastOf(state));
  const quote = (slot: Slot) => {
    const item = quoteAt(state, slot);
    const id = `q${slot}` as const;
    if (!item) return `<span class="thing slim blank" style="${place(id)}">${t.absent}</span>`;
    const chosen = asking.chosen === slot;
    return card(state, id, things[id], `<i>${item.short}</i>`, item.off ? line(`${id}.price`, t.off, '') : `<span class="row" data-field="${id}.price"><b>${priceOf(state, focus, item)}</b><span>${asking.opened ? tie(t.arrive(item.arrive)) : ''}</span></span>`, `quote${item.off ? ' off' : ''}${chosen ? ' chosen' : ''}${asking.chosen !== undefined && !chosen ? ' passed' : ''}`);
  };
  return [
    ...(Object.entries(sides) as [SideId, NodeId][]).map(([id, on]) => edge(`${on}-${id}`, on, id, 'faint', false)),
    ...rfqIds.map((id) => link(id, lit(`request-${id}`))),
    ...slots.flatMap((slot) => (quoteAt(state, slot) ? [
      fan(slot, focus, lit(`rfq-q${slot}`)),
      edge(`q${slot}-m${slot}`, `q${slot}`, `m${slot}`, '', false),
    ] : [])),
    edge('quorum-stem', 'film', 'quorum', `stem ${tagged.look}`, lit('quorum')),
    ...(Object.keys(sides) as SideId[]).map((id) => aside(id, things[id], state.picked === id, place(id))),
    card(state, 'request', things.request, `<i>${t.code(tables.request)}</i>`, `${line('request.items', f.items, tie(t.items(rfqIds.length)))}${line('request.need', f.need, tie(t.by(tables.need)))}`),
    ...rfqIds.map((id) => {
      const rfq = tables.rfqs[id];
      const stage = stageOf(rfq, tables.today);
      return card(state, id, rfq.item, `<i class="stage-of ${stage}">${t.stages[stage]}</i>`, `<span class="row${state.gap && check(tables, ontology, id).why === 'unsure' ? ' odd' : ''}" data-field="${id}.got"><span>${tie(t.due(rfq.due))}</span><b>${tie(t.got(live(rfq).length))}</b></span>`, id === focus ? 'focus' : '');
    }),
    ...slots.map(quote),
    ...slots.flatMap((slot) => { const item = quoteAt(state, slot); const id = `m${slot}` as const; return item ? [`<button type="button" class="aside maker${state.picked === id ? ' picked' : ''}" data-id="${id}" data-key="thing-${id}" data-do="pick" style="${place(id)}">${icon('maker')}${item.maker}</button>`] : []; }),
    tag('quorum', 'tape', tagged, lit('quorum'), place('quorum')),
  ].join('');
}
/** 一头连着几张单：先横着走，再上下分开。电脑和手机各画一条，看得到的只有一条 */
function branch(id: string, lit: boolean, kind: 'only-wide' | 'only-narrow', [x0, y0]: Point, [x1, y1]: Point) {
  const straight = x0 === x1 || y0 === y1;
  const line = straight ? '' : `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${y1 > y0 ? 'M0 0H50V100H100' : 'M0 100H50V0H100'}" /></svg>`;
  return `<span class="edge ${kind} ${straight ? '' : 'bent'}${lit ? ' lit' : ''}" data-id="${id}" style="--x:${Math.min(x0, x1)}%;--y:${Math.min(y0, y1)}%;--w:${x1 - x0}%;--h:${Math.abs(y1 - y0)}%;--from:${y1 < y0 ? '0 100%' : '0 0'}">${line}<i>${line}</i></span>`;
}
const link = (id: RfqId, lit: boolean) => branch(`request-${id}`, lit, 'only-wide', [21, wide.request[1]], [26.5, wide[id][1]]) + branch(`request-${id}`, lit, 'only-narrow', [25, 6], [25, narrow[id]![1]]);
const fan = (slot: Slot, focus: RfqId, lit: boolean) => branch(`rfq-q${slot}`, lit, 'only-wide', [47.5, wide[focus][1]], [55, wide[`q${slot}`][1]]) + branch(`rfq-q${slot}`, lit, 'only-narrow', [47, narrow[focus]![1]], [53, narrow[`q${slot}`]![1]]);

/* 三张表 */

export function source(state: State) {
  const { tables } = state;
  const table = (name: string, note: string, rows: [string, string][]) => `<section class="sheet"><h4>${icon('table')}${name}<i>${t.source.name}</i></h4><dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="sheet-note">${note}</p></section>`;
  const [first, second, third] = t.source.notes;
  return `<div class="sheets">${table(t.source.request, first!, [[f.id, tables.request], [f.items, notes.request.items], [f.need, t.by(tables.need)]])}
    ${table(t.source.rfqs, second!, rfqIds.map((id) => { const rfq = tables.rfqs[id]; return [`${t.code(rfq.id)} ${rfq.item}`, `${t.due(rfq.due)}${style.comma}${t.stages[stageOf(rfq, tables.today)]}`]; }))}
    ${table(t.source.quotes, third!, rfqIds.flatMap((id) => live(tables.rfqs[id]).map((quote): [string, string] => [`${tables.rfqs[id].item} · ${quote.short}`, priceOf(state, id, quote)])))}</div>`;
}

/* 详情：下面几行是现在能做什么、不能做什么、为什么 */

const yes = (ok: boolean) => `<b class="${ok ? 'can' : 'cannot'}">${ok ? t.can : t.cannot}</b>`;
function seeRow(state: State, id: RfqId): Row {
  const { opened } = rfqOf(state, id);
  return { name: t.acts.see, kind: t.action, value: `${yes(!!opened && seesPrice(state.who))}${tierMark('free')}`, note: !opened ? t.acts.seeSealed : seesPrice(state.who) ? t.acts.seeYes : t.acts.seeDenied, by: people.lead, since: t.version(4) };
}
function awardRow(state: State, id: RfqId, slot?: Slot): Row {
  const { opened, chosen, quotes } = rfqOf(state, id);
  const off = slot !== undefined && !!quotes[slot]!.off;
  const ok = !!opened && chosen === undefined && !off;
  const button = ok && slot !== undefined ? (isMine(state) ? textButton('award', t.award.pick(quotes[slot]!.short), 'award', `data-id="${id}" data-slot="${slot}"`) : textButton('become', t.award.switch, 'become')) : '';
  return { name: t.acts.award, kind: t.action, value: `${yes(ok)}${tierMark('never')}`, note: `${chosen !== undefined ? t.acts.awardDone(quotes[chosen]!.short) : off ? t.acts.awardOff : opened ? t.acts.awardYes : t.acts.awardSealed}${button}`, by: people.lead, since: t.version(6) };
}

export function detail(state: State) {
  const id = state.picked;
  const { tables, focus } = state;
  const buyer = people.buyer;
  const plain = (name: string, value: string, note: string, by: string, since: number): Row => ({ name, value, note, by, since: t.version(since) });
  const trial = isTrial(state) ? `${t.trial.text}${textButton('reset', t.trial.reset, 'reset')}` : '';
  const show = (mark: string, name: string, code: string, from: string, rows: Row[], ties: ThingId[]) => sheet({ mark, name, code, trial, from, rows, ties: ties.map((other) => [other, /^[qm]/.test(other) ? `${things[other]}${style.paren(quoteAt(state, Number(other[1]) as Slot)!.short)}` : things[other]]) });
  const here = slots.filter((slot) => quoteAt(state, slot));

  if (isRfq(id)) {
    const rfq = tables.rfqs[id];
    const verdict = check(tables, current(state).ontology, id);
    const n = state.versions.findLast(({ spot, back }) => spot === 'quorum' && !back)?.n ?? 5;
    const steps = rfq.opened ? style.day(rfq.due) : `<span class="edit"><button type="button" data-do="due" data-id="${id}" data-by="-1" data-key="due-less" aria-label="${t.earlier}">−</button><output>${style.day(rfq.due)}</output><button type="button" data-do="due" data-id="${id}" data-by="1" data-key="due-more" aria-label="${t.later}">${style.plus}</button></span>`;
    return show('rfq', things[id], t.code(rfq.id), notes.rfq.from, [
      plain(f.due, steps, rfq.opened ? notes.rfq.dueLocked : notes.rfq.due(tables.today), buyer, 3),
      { name: t.acts.open, kind: t.action, value: `${yes(verdict.ok)}${tierMark('ask')}`, note: whyOf(state, id), by: people.lead, since: t.version(n), tone: verdict.why === 'unsure' && state.gap ? 'odd' : '' },
      seeRow(state, id), awardRow(state, id),
      plain(f.state, t.stages[stageOf(rfq, tables.today)], notes.rfq.state, people.lead, 5),
      plain(f.item, t.amount(rfq.count, rfq.unit), `${rfq.item}${style.stop}${notes.rfq.item}`, buyer, 1),
      plain(f.got, t.families(live(rfq).length), notes.rfq.got, buyer, 3),
    ], id === focus ? ['request', ...here.map((slot) => `q${slot}` as const)] : ['request']);
  }
  const slot = /^[qm]\d$/.test(id) ? (Number(id[1]) as Slot) : undefined;
  const quote = slot !== undefined ? quoteAt(state, slot) : undefined;
  if (slot !== undefined && quote) {
    const rfq = tables.rfqs[focus];
    const when = !rfq.opened ? locked(t.sealed) : style.day(quote.arrive);
    if (id[0] === 'm') return show('maker', things[id], quote.maker, notes.maker.from, [
      plain(f.name, quote.maker, notes.maker.name, buyer, 2), plain(f.quoted, rfq.item, notes.maker.quoted, buyer, 3), seeRow(state, focus), awardRow(state, focus, slot),
      { name: t.acts.pay, kind: t.action, value: `${yes(false)}${tierMark('never')}`, note: t.acts.payWhy, by: t.acts.payBy, since: t.version(4) },
    ], [`q${slot}`, 'payment']);
    const off = rfq.opened ? '' : textButton('quote', quote.off ? t.restore : t.withdraw, 'quote', `data-id="${focus}" data-slot="${slot}"`);
    return show('quote', things[id], `${rfq.item} · ${quote.short}`, notes.quote.from, [
      plain(f.maker, quote.maker, `${quote.off ? t.off : notes.quote.maker}${off}`, buyer, 3),
      plain(f.price, priceOf(state, focus, quote), notes.quote.price, people.lead, 4),
      plain(f.arrive, when, notes.quote.arrive(tables.need), buyer, 3),
      seeRow(state, focus), awardRow(state, focus, slot),
    ], [focus, `m${slot}`]);
  }
  if (id === 'request') return show('request', things.request, t.code(tables.request), notes.request.from, [
    plain(f.items, t.items(rfqIds.length), notes.request.items, people.keeper, 1), plain(f.need, t.by(tables.need), notes.request.need, people.keeper, 1),
    plain(f.asker, people.keeper, notes.request.asker, people.keeper, 1), plain(f.id, tables.request, notes.request.id, buyer, 1),
  ], ['box', 'tape', 'film', 'order', 'product']);
  const { from, rows, by, since } = sides[id as SideId] ?? sides.order;
  const list = rows.map(([name, note]) => plain(name, `<i class="mute">${t.noValue}</i>`, note, by, since));
  if (id === 'payment') list.push({ name: t.acts.pay, kind: t.action, value: tierMark('never'), note: t.acts.payWhy, by, since: t.version(since) });
  return show(id, things[id], '', from, list, [hung(lastOf(state))[id as SideId]]);
}
