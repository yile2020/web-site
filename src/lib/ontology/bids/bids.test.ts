import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answers, bidsWords, desk, questions, shorts, tables } from '#data/ontology-bids';
import { current, draftOf } from '../core.ts';
import { flat, money, text } from '../testing.ts';
import { act, begin, FIRST, isStale, isTrial, type Action, type State } from './desk.ts';
import { ask, best, check, checkAll, exam, live, paper, rfqIds, stageOf, type Ontology, type QuestionId, type RfqId, type Slot, type Tables, type ThingId, type Who } from './rules.ts';
import { beats, canonical, parts, play, ready, resume, total } from './tour.ts';
import * as view from './view.ts';

const go = (state: State, ...actions: Action[]) => actions.reduce(act, state);
const answer = (state: State) => state.chat.at(-1)!.answer;
const sheetOf = (state: State) => state.chat.findLast(({ sheet }) => sheet)!;
const last = beats.length - 1;
const rule: Action[] = [{ do: 'draft', spot: 'quorum' }, { do: 'choose', spot: 'quorum', pick: 0 }, { do: 'confirm', spot: 'quorum' }, { do: 'adopt', spot: 'quorum' }];
/** 说一句「都开标」，再确认 */
const openAll = (state: State) => { const asked = go(state, { do: 'ask', id: 'open' }); return go(asked, { do: 'unseal', key: asked.chat.at(-1)!.key, time: '10:20' }); };
const things = ['request', 'box', 'tape', 'film', 'q0', 'q1', 'q2', 'm0', 'm1', 'm2', 'order', 'product', 'receipt', 'payment'] as ThingId[];
const screen = (state: State) => [view.map(state), view.source(state), view.todo(state), view.log(state), view.composer(state), view.top(state), ...view.talk(state).map(({ html }) => html),
  ...rfqIds.flatMap((focus) => [view.map({ ...state, focus }), ...things.map((picked) => view.detail({ ...state, focus, picked }))])].join('\n');
const prices = (id: RfqId) => money(...tables.rfqs[id].quotes.map(({ price }) => price));
const [cheapest, chosen] = tables.rfqs.box.quotes.map(({ short }) => short);

test('三张询价单三种情况：3 家、2 家都截止了，一张还没截止；便宜的那家晚到', () => {
  assert.deepEqual(rfqIds.map((id) => stageOf(tables.rfqs[id], tables.today)), ['closed', 'closed', 'quoting']);
  assert.deepEqual(rfqIds.map((id) => live(tables.rfqs[id]).length), [3, 2, 1]);
  const { cheap, timely } = best(tables.rfqs.box, tables.need);
  assert.ok(cheap!.arrive > tables.need && timely!.arrive <= tables.need && cheap!.price < timely!.price);
  assert.equal(cheap!.arrive, Math.max(...tables.rfqs.box.quotes.map(({ arrive }) => arrive)));
});

test('没定规矩时：两张能开，胶带提一条疑问；定了 3 家，胶带被拦下，气泡膜不变', () => {
  assert.deepEqual(checkAll(tables, {}).map(({ ok, why }) => [ok, why]), [[true, 'ok'], [true, 'unsure'], [false, 'early']]);
  assert.deepEqual(checkAll(tables, { min: 3 }).map(({ ok, why }) => [ok, why]), [[true, 'ok'], [false, 'few'], [false, 'early']]);
  assert.deepEqual(checkAll(tables, { min: 1 }).map(({ ok }) => ok), [true, true, false]);
});

test('核对：定对了多对一题，原来对的都没丢', () => {
  const state = go(begin(tables), ...rule);
  const { from, to } = current(state);
  assert.deepEqual([from, to], [5, 6]);
  assert.equal(current(state).n, FIRST + 1);
  assert.equal(paper.length, exam(tables, {}).length);
  const other = go(begin(tables), { do: 'choose', spot: 'quorum', pick: 1 }, { do: 'confirm', spot: 'quorum' });
  assert.equal(draftOf(other, 'quorum')!.check!.verdict, 'same');
});

test('没开标：谁问价格都一样，屏幕上哪里都没有价格', () => {
  for (const who of ['buyer', 'lead', 'keeper'] as Who[]) {
    const state = go(begin(tables), { do: 'who', who }, { do: 'ask', id: 'cheap' }, { do: 'ask', id: 'pick' });
    assert.equal(answer(state).value, 'sealed');
    for (const id of rfqIds) assert.doesNotMatch(text(screen(state)), prices(id));
  }
});

test('开标：确认了才开，只开勾上的；开过的不能再改', () => {
  const asked = go(begin(tables), { do: 'ask', id: 'open' });
  const { key } = asked.chat.at(-1)!;
  assert.deepEqual(sheetOf(asked).ticks, ['box', 'tape']);
  assert.ok(rfqIds.every((id) => !asked.tables.rfqs[id].opened));
  // 不能开的勾不上
  assert.deepEqual(sheetOf(go(asked, { do: 'tick', key, id: 'film', on: true })).ticks, ['box', 'tape']);
  const none = go(asked, { do: 'tick', key, id: 'box', on: false }, { do: 'tick', key, id: 'tape', on: false });
  assert.equal(go(none, { do: 'unseal', key }), none);
  const one = go(asked, { do: 'tick', key, id: 'tape', on: false }, { do: 'unseal', key, time: '10:20' });
  assert.deepEqual(rfqIds.map((id) => !!one.tables.rfqs[id].opened), [true, false, false]);
  assert.deepEqual(one.events, [{ kind: 'open', ids: ['box'], who: 'buyer', time: '10:20' }]);
  assert.match(text(screen(one)), prices('box'));
  assert.doesNotMatch(text(screen(one)), prices('tape'));
  assert.equal(go(one, { do: 'unseal', key }), one);
  assert.equal(go(one, { do: 'due', id: 'box', value: 20 }), one);
  assert.equal(go(one, { do: 'quote', id: 'box', slot: 0, on: false }), one);
});

test('确认单过时了就不能用：规矩换了、截止时间改了，要再说一次', () => {
  const asked = go(begin(tables), { do: 'ask', id: 'open' });
  const { key } = asked.chat.at(-1)!;
  for (const actions of [rule, [{ do: 'due', id: 'tape', value: 13 }], [{ do: 'quote', id: 'box', slot: 0, on: false }]] as Action[][]) {
    const now = go(asked, ...actions);
    assert.ok(isStale(now, sheetOf(now).sheet!));
    assert.equal(go(now, { do: 'unseal', key }), now);
    assert.match(view.talk(now).find((item) => item.key === String(key))!.html, /data-do="unseal"[^>]*disabled/);
  }
});

test('截止时间往后调就不能开，往前调就能开；去掉一家报价跟着变', () => {
  const o: Ontology = { min: 3 };
  assert.equal(check(go(begin(tables), { do: 'due', id: 'box', value: 14 }).tables, o, 'box').why, 'early');
  assert.equal(check(go(begin(tables), { do: 'due', id: 'film', value: 11 }).tables, {}, 'film').ok, true);
  assert.equal(check(go(begin(tables), { do: 'due', id: 'film', value: 11 }).tables, o, 'film').why, 'few');
  const less = go(begin(tables), { do: 'quote', id: 'box', slot: 0, on: false });
  assert.equal(check(less.tables, o, 'box').why, 'few');
  assert.ok(isTrial(less));
  assert.equal(isTrial(go(less, { do: 'quote', id: 'box', slot: 0, on: true })), false);
  const empty = go(begin(tables), ...([0, 1, 2] as Slot[]).map((slot): Action => ({ do: 'quote', id: 'box', slot, on: false })));
  assert.equal(check(empty.tables, {}, 'box').why, 'none');
  assert.equal(ask('cheap', empty.tables, {}).say, 'noQuotes');
});

test('撤回最便宜的那家再开标：答案换成剩下的里面算', () => {
  const state = go(openAll(go(begin(tables), { do: 'quote', id: 'box', slot: 0, on: false })), { do: 'ask', id: 'pick' });
  assert.equal(answer(state).say, 'pickClear');
  assert.equal(answer(state).with.cheap, chosen);
});

test('选哪家：摆出价格和日子，不替人定；选定只有采购员的按钮，选了就不能再选', () => {
  const opened = openAll(go(begin(tables), ...rule));
  const asked = go(opened, { do: 'ask', id: 'pick' });
  // 查和比 AI 直接做，选定它不能碰
  assert.equal(answer(asked).tier, 'free');
  assert.match(text(view.talk(asked).at(-1)!.html), new RegExp(desk.tiers.free));
  assert.match(text(view.detail(asked)), new RegExp([desk.acts.award, desk.action, desk.can, desk.tiers.never].join('\\s+')));
  assert.equal(answer(asked).with.late, 3);
  assert.equal(asked.tables.rfqs.box.chosen, undefined);
  // 帮我定：不定，状态一点没变
  const begged = go(asked, { do: 'ask', id: 'award' });
  assert.equal(begged.tables, asked.tables);
  assert.equal(answer(begged).value, 'never');
  assert.equal(answer(begged).tier, 'never');
  const count = (state: State) => (view.talk(state).map(({ html }) => html).join('').match(/data-do="award"/g) ?? []).length;
  assert.equal(count(asked), 3);
  assert.equal(count(go(asked, { do: 'who', who: 'lead' })), 0);
  const done = go(asked, { do: 'award', id: 'box', slot: 1, time: '10:24' });
  assert.equal(done.tables.rfqs.box.chosen, 1);
  assert.deepEqual(done.events.at(-1), { kind: 'award', id: 'box', short: chosen, who: 'buyer', time: '10:24' });
  assert.equal(go(done, { do: 'award', id: 'box', slot: 0 }), done);
  assert.equal(ask('cheap', done.tables, {}).value, cheapest);
  assert.equal(ask('pick', done.tables, {}).value, chosen);
  assert.match(text(view.log(done)), new RegExp(`${desk.events.openBy}|${desk.events.awardBy}`));
});

test('没开标选不了；撤回的那家选不了', () => {
  const state = begin(tables);
  assert.equal(go(state, { do: 'award', id: 'box', slot: 1 }), state);
  const less = openAll(go(state, { do: 'quote', id: 'box', slot: 0, on: false }));
  assert.equal(go(less, { do: 'award', id: 'box', slot: 0 }), less);
});

test('仓库主管：看得到要买什么、几时到，看不到价格，旧回答也收起来', () => {
  const state = go(openAll(go(begin(tables), ...rule)), { do: 'ask', id: 'cheap' }, { do: 'ask', id: 'pick' });
  assert.match(text(screen(state)), prices('box'));
  for (const now of [state, go(state, { do: 'award', id: 'box', slot: 1 })]) {
    const keeper = go(now, { do: 'who', who: 'keeper' }, { do: 'ask', id: 'pick' }, { do: 'ask', id: 'cheap' }, { do: 'ask', id: 'when' });
    const seen = text(screen(keeper));
    assert.doesNotMatch(seen, prices('box'));
    assert.ok(flat(seen).includes(flat(desk.arrive(19))));
    assert.match(seen, /5,?000/);
    assert.match(text(screen(go(keeper, { do: 'who', who: 'lead' }))), prices('box'));
  }
});

test('详情里写着现在能做什么、不能做什么、为什么', () => {
  const state = go(begin(tables), ...rule);
  const says = (html: string, why: string) => assert.match(flat(html), new RegExp(`${flat(desk.cannot)}.*${flat(why)}`));
  says(view.detail({ ...state, focus: 'tape', picked: 'tape' }), desk.why.few({ got: 2, min: 3, n: 9 }));
  says(view.detail({ ...state, focus: 'film', picked: 'film' }), desk.why.early({}));
  assert.match(flat(view.detail({ ...state, focus: 'box', picked: 'm0' })), new RegExp(`${desk.acts.pay}.*${flat(desk.acts.payWhy)}`));
});

test('能问的每一句，随便什么情况都说得出一句完整的话', () => {
  let seed = 3;
  const random = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  for (let round = 0; round < 4000; round += 1) {
    const now: Tables = { ...tables, rfqs: Object.fromEntries(rfqIds.map((id) => {
      const quotes = tables.rfqs[id].quotes.map((quote) => ({ ...quote, off: random(3) === 0 }));
      const opened = random(2) === 0 && quotes.some(({ off }) => !off);
      return [id, { ...tables.rfqs[id], due: 9 + random(6), quotes, opened, chosen: opened && random(2) ? (quotes.findIndex(({ off }) => !off) as Slot) : undefined }];
    })) as Tables['rfqs'] };
    for (const min of [undefined, 1, 3]) for (const who of ['buyer', 'lead', 'keeper'] as Who[]) for (const id of Object.keys(questions) as QuestionId[]) {
      const { say, with: v } = ask(id, now, { min }, who);
      const line = answers[say]?.(v);
      assert.ok(line && !/undefined|NaN|null/.test(line), `${id} ${say}: ${line}`);
    }
  }
  for (const o of [{}, { min: 1 }, { min: 3 }]) for (const { answer: { say, with: v } } of exam(tables, o)) assert.ok(shorts[say]?.(v), say);
});

/* 播放 */

function finish(from: State, next: number) {
  let state = from;
  for (let i = next; i <= last; i += 1) {
    const { motion, line } = beats[i]!;
    const was = state;
    state = play(state, i, '10:30');
    if (line === 'sealed') assert.equal(answer(state).value, 'sealed');
    if (line === 'sheet') assert.deepEqual(sheetOf(state).ticks, ['box', 'tape']);
    if (motion === 'confirm') assert.equal(draftOf(state, 'quorum')!.check!.verdict, 'better');
    if (motion === 'adopt') assert.equal(current(state).ontology.min, 3);
    if (line === 'again') assert.deepEqual([sheetOf(state).ticks, sheetOf(state).sheet![1]!.why], [['box'], 'few']);
    if (motion === 'unseal') assert.ok(!was.tables.rfqs.box.opened && state.tables.rfqs.box.opened && !state.tables.rfqs.tape.opened);
    if (line === 'offers') assert.equal(answer(state).say, 'pick');
    if (motion === 'award') assert.equal(state.tables.rfqs.box.chosen, 1);
    // 访客自己多开、多选过胶带的，记录也留着
    if (line === 'record') {
      assert.ok(state.events.some((event) => event.kind === 'open' && event.ids.includes('box')));
      const end = state.events.at(-1)!;
      assert.ok(end.kind === 'award' && end.id === 'box');
    }
  }
  return state;
}

test('全程 40 到 50 秒，四段；从头播到尾，每一拍都成立', () => {
  assert.ok(total >= 40 && total <= 50, `${total}`);
  assert.equal(parts.length, 4);
  assert.equal(parts.length, bidsWords.parts.length);
  finish(begin(tables), 0);
});

test('按下按钮以前，只做准备，不提前出结果', () => {
  beats.forEach(({ wait, motion }, i) => {
    if (!wait) return;
    const before = canonical(tables, i - 1);
    const now = ready(before, i);
    assert.equal(now.versions, before.versions);
    assert.equal(now.tables, before.tables);
    if (motion === 'ask') assert.equal(now.chat.length, before.chat.length);
  });
});

test('只是看看、多问几句、换个身份，都从下一拍接着走', () => {
  for (let i = 0; i < last; i += 1) {
    const before = canonical(tables, i);
    for (const actions of [[], [{ do: 'pick', id: 'm1' }, { do: 'pane', pane: 'log' }], [{ do: 'who', who: 'keeper' }, { do: 'ask', id: 'when' }]] as Action[][]) {
      const now = go(before, ...actions);
      const { state, next } = resume(before, now, i);
      assert.equal(next, i + 1);
      assert.equal(state, now);
      if (beats[next]?.motion !== 'unseal' || !actions.length) finish(state, next);
    }
  }
});

test('访客自己定好了规矩：留着版本和对话，从再说一遍接着；自己开了标，从选哪家接着', () => {
  const i = 2;
  const before = canonical(tables, i);
  const ruled = go(before, ...rule);
  const first = resume(before, ruled, i);
  assert.equal(beats[first.next]!.line, 'again');
  assert.equal(first.state.chat, ruled.chat);
  finish(first.state, first.next);
  const second = resume(before, openAll(ruled), i);
  assert.equal(beats[second.next]!.line, 'offers');
  finish(second.state, second.next);
});

test('接手后怎么乱点，续上以后都能走完，不前后矛盾', () => {
  const moves = (state: State): Action[] => [
    { do: 'ask', id: 'cheap' }, { do: 'ask', id: 'open' }, { do: 'ask', id: 'pick' }, { do: 'ask', id: 'when' }, { do: 'rollback' }, { do: 'reset' }, { do: 'who', who: 'keeper' }, { do: 'who', who: 'lead' }, { do: 'view', view: 'source' }, { do: 'pane', pane: 'log' },
    { do: 'choose', spot: 'quorum', pick: 0 }, { do: 'choose', spot: 'quorum', pick: 1 }, { do: 'confirm', spot: 'quorum' }, { do: 'adopt', spot: 'quorum' }, { do: 'hold', spot: 'quorum' },
    ...rfqIds.flatMap((id): Action[] => [{ do: 'due', id, value: state.tables.rfqs[id].due + 1 }, { do: 'due', id, value: state.tables.rfqs[id].due - 1 }, { do: 'quote', id, slot: 0, on: false }, { do: 'quote', id, slot: 0, on: true }, { do: 'award', id, slot: 1 }, { do: 'award', id, slot: 0 }]),
    ...state.chat.filter(({ sheet }) => sheet).flatMap(({ key }): Action[] => [{ do: 'tick', key, id: 'box', on: false }, { do: 'tick', key, id: 'tape', on: true }, { do: 'unseal', key }, { do: 'unseal', key }]),
  ];
  let seed = 11;
  const random = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  for (let round = 0; round < 1500; round += 1) {
    const i = random(last + 1);
    const before = canonical(tables, i);
    let now = before;
    for (let k = random(10); k > 0; k -= 1) { const list = moves(now); now = act(now, list[random(list.length)]!); }
    const { state, next } = resume(before, now, i);
    finish(state, next);
  }
});
