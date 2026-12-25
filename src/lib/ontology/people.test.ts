/** 水杯那个例子后来补的三处：摆依据、看状态分三档、换个人问 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answers, desk, drafts, people, proof, questions, shorts, tables } from '#data/ontology-demo';
import { act, begin, build, current, draftOf, isTrial, type Action, type State } from './desk.ts';
import { ask, exam, matches, paper, score, type QuestionId, type ThingId, type Who } from './rules.ts';
import { beats, canonical, moments, parts, resume } from './tour.ts';
import { flat, money, text } from './testing.ts';
import * as view from './view.ts';

const go = (state: State, ...actions: Action[]) => actions.reduce(act, state);
const answer = (state: State) => state.chat.at(-1)!.answer;
const full = build(tables, { note: 0, link: 0, action: 0 });
const ready = () => canonical(tables, beats.findIndex(({ line }) => line === 'actionAdopted'));
const things = ['order', 'client', 'product', 'stock', 'buy', 'maker', 'delivery', 'invoice', 'price', 'bin', 'address', 'payment'] as ThingId[];
/** 屏幕上看得到、读得到的全部 */
const screen = (state: State) => [view.map(state), view.source(state), view.todo(state), view.log(state), view.composer(state), view.top(state), ...view.talk(state).map(({ html }) => html),
  ...things.map((picked) => view.detail({ ...state, picked }))].join('\n');

test('依据：对得上几次由表里数出来，至少有一次对不上，差几个也算出来', () => {
  const ok = matches(tables);
  assert.ok(ok > 0 && ok < tables.arrivals.length);
  const state = go(begin(tables), { do: 'draft', spot: 'link' }, { do: 'proof', on: true });
  const html = view.todo(state);
  assert.ok(flat(html).includes(flat(proof.text(tables.arrivals.length, ok))));
  const off = tables.arrivals.find(({ bought, stored }) => bought !== stored)!;
  assert.ok(flat(html).includes(flat(proof.off(off.bought - off.stored))));
  // 换一份全对得上的表，次数跟着变
  const all = { ...tables, arrivals: tables.arrivals.map(({ date, bought }) => ({ date, bought, stored: bought })) };
  assert.equal(matches(all), tables.arrivals.length);
});

test('另外两条没有数据依据，照实说', () => {
  for (const spot of ['note', 'action'] as const) assert.ok(flat(view.todo(go(begin(tables), { do: 'draft', spot }))).includes(flat(drafts[spot].proof)));
});

test('改成已到货：不用催了，存货加上这一批，几句答案对得起来；改回来全部恢复', () => {
  const before = ready();
  const state = go(before, { do: 'arrive', on: true });
  const { stock, buy } = state.tables;
  assert.equal(stock.have, tables.stock.have + tables.buy.count);
  assert.ok(isTrial(state));
  const say = (id: QuestionId) => ask(id, state.tables, full);
  assert.equal(say('remind').value, 'arrived');
  assert.equal(say('have').value, 80);
  assert.equal(say('free').value, 65);
  assert.equal(say('ship').value, 'yes');
  assert.equal(say('when').value, 'now');
  assert.equal(go(state, { do: 'arrive', on: true }), state);
  const back = go(state, { do: 'arrive', on: false });
  assert.deepEqual(back.tables, before.tables);
  assert.equal(isTrial(back), false);
  assert.equal(buy.arrived, true);
});

test('到货了还是不够：说差几个，不把同一批货再加一遍', () => {
  const state = go(ready(), { do: 'arrive', on: true }, { do: 'set', field: 'have', value: 40 });
  const { value, say } = ask('when', state.tables, full);
  assert.equal(value, 'short 25');
  assert.equal(say, 'whenArrivedShort');
  assert.equal(ask('ship', state.tables, full).value, 'short 25');
});

test('催过的那句话：到货以后按不动，也发不出去', () => {
  const asked = go(ready(), { do: 'ask', id: 'remind' });
  const key = asked.chat.at(-1)!.key;
  const arrived = go(asked, { do: 'arrive', on: true });
  assert.equal(go(arrived, { do: 'send', key }), arrived);
  assert.match(view.talk(arrived).at(-1)!.html, new RegExp(`<button[^>]*disabled>${desk.urge}`));
  assert.equal(go(arrived, { do: 'arrive', on: false }, { do: 'send', key }).chat.at(-1)!.sent, true);
});

test('三档：查数直接做，催供应商先问人，付款不能碰；详情里都看得到', () => {
  const state = ready();
  assert.equal(ask('remind', tables, full).tier, 'ask');
  assert.equal(ask('pay', tables, full).tier, 'never');
  assert.match(text(view.detail({ ...state, picked: 'maker' })), new RegExp(desk.tiers.ask));
  assert.match(text(view.detail({ ...state, picked: 'payment' })), new RegExp(desk.tiers.never));
  assert.match(text(view.detail({ ...state, picked: 'stock' })), new RegExp(desk.tiers.free));
});

test('进价和付款不进那 10 道题，成绩还是 5 到 9', () => {
  assert.equal(paper.length, 10);
  assert.ok(!paper.includes('cost' as never) && !paper.includes('pay' as never));
  assert.equal(score(exam(tables, build(tables, {}))), 5);
  assert.equal(score(exam(tables, full)), 9);
});

test('换成没有权限的身份：图、详情、对话、依据、问过的旧回答里都没有进价', () => {
  const { cost, count } = tables.buy;
  const leak = money(cost, cost * count);
  const asked = go(ready(), { do: 'ask', id: 'cost' });
  assert.equal(answer(asked).value, cost);
  assert.match(text(screen(asked)), leak);
  for (const who of ['sales', 'keeper'] as Who[]) {
    const state = go(asked, { do: 'who', who }, { do: 'ask', id: 'cost' });
    assert.equal(answer(state).value, null);
    assert.equal(answer(state).denied, true);
    for (const now of [state, { ...state, view: 'source' as const }, go(state, { do: 'arrive', on: true })]) assert.doesNotMatch(text(screen(now)), leak);
    // 属性里也不能留着
    assert.doesNotMatch(screen(state), new RegExp(`"[^"]*(${money(cost * count).source})`));
    // 换回采购员，又看得到了
    assert.match(text(screen(go(state, { do: 'who', who: 'buyer' }))), leak);
  }
});

test('换身份只换看得到什么，别的都不动；对话里隔一道', () => {
  const before = ready();
  const state = go(before, { do: 'who', who: 'sales' });
  assert.equal(state.versions, before.versions);
  assert.equal(state.tables, before.tables);
  assert.ok(flat(view.talk(state).at(-1)!.html).includes(flat(desk.chat.now(people.sales))));
});

test('不是该确认的人：按钮写请谁确认，点了就换成那个人', () => {
  const state = go(begin(tables), { do: 'draft', spot: 'note' }, { do: 'choose', spot: 'note', pick: 0 });
  assert.ok(view.todo(state).includes(desk.todo.confirm(people.keeper, false)));
  const done = go(state, { do: 'confirm', spot: 'note' });
  assert.equal(done.who, 'keeper');
  assert.equal(draftOf(done, 'note')!.check!.verdict, 'better');
});

test('自动播放里看得到一次：同一句话，换个人答得不一样', () => {
  const state = canonical(tables, moments.who);
  const [first, second] = state.chat.slice(-2);
  assert.deepEqual([first!.id, second!.id], ['cost', 'cost']);
  assert.deepEqual([first!.who, second!.who], ['buyer', 'sales']);
  assert.notEqual(first!.answer.value, second!.answer.value);
});

test('接手时改成已到货、换了身份，接着播都不矛盾', () => {
  const i = moments.unknown;
  const before = canonical(tables, i);
  const arrived = resume(before, go(before, { do: 'arrive', on: true }), i);
  assert.equal(arrived.state.tables, tables);
  assert.equal(arrived.next, parts[1]);
  const other = resume(before, go(before, { do: 'who', who: 'sales' }), i);
  assert.equal(other.next, i + 1);
  assert.equal(current(other.state).n, current(before).n);
});

test('能问的每一句，有没有补说明、到没到货、什么身份，都说得出一句完整的话', () => {
  const ontologies = [{}, { note: 0 }, { note: 1 }, { link: 0 }, { link: 1 }, { note: 0, link: 0 }, { note: 0, link: 0, action: 0 }, { action: 1 }] as const;
  for (const picks of ontologies) for (const arrived of [false, true]) for (const who of ['buyer', 'lead', 'sales', 'keeper'] as Who[]) for (const id of Object.keys(questions) as QuestionId[]) {
    const now = { ...tables, buy: { ...tables.buy, arrived } };
    const reply = ask(id, now, build(tables, picks), who);
    const line = answers[reply.say]?.(reply.with);
    assert.ok(line && !/undefined|NaN|null/.test(line), `${id} ${reply.say}: ${line}`);
    if (paper.includes(id as never) && who === 'buyer' && !arrived) assert.ok(!/undefined|NaN/.test(shorts[reply.say]!(reply.with)));
  }
});
