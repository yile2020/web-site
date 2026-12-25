import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tables, tour } from '../../data/ontology-demo.ts';
import { act, begin, build, current, draftOf, FIRST, type Action, type State } from './desk.ts';
import type { Spot } from './rules.ts';
import { beats, canonical, moments, parts, play, ready, resume, total } from './tour.ts';

const go = (state: State, ...actions: Action[]) => actions.reduce(act, state);
const fill = (spot: Spot, pick: 0 | 1): Action[] => [{ do: 'draft', spot }, { do: 'choose', spot, pick }, { do: 'confirm', spot }, { do: 'adopt', spot }];
const last = beats.length - 1;
const full = build(tables, { note: 0, link: 0, action: 0 });

/** 从 next 播到结尾，每一拍都要真的发生它该发生的事 */
function finish(from: State, next: number) {
  let state = from;
  for (let i = next; i <= last; i += 1) {
    const { motion, line } = beats[i]!;
    const was = state;
    state = play(state, i);
    if (motion === 'adopt') assert.equal(current(state).n, Math.max(...was.versions.map(({ n }) => n)) + 1, `第 ${i} 拍没有换上`);
    if (motion === 'confirm') assert.equal(draftOf(state, state.open!)!.check!.verdict, line === 'blocked' ? 'worse' : 'better', `第 ${i} 拍核对的结果不对`);
    const value = state.chat.at(-1)!.answer.value;
    if (line === 'unknown' || line === 'noSupply' || line === 'noAction') assert.equal(value, null, `第 ${i} 拍应该答不了`);
    if (line === 'free') assert.equal(value, 5);
    if (line === 'when') assert.equal(value, 15);
    if (line === 'letter') assert.equal(value, 'buyer');
  }
  assert.deepEqual(current(state).ontology, full);
  return state;
}

// 加了「换个人问」以后变长，说明里放宽到 60 秒
test('全程 40 到 60 秒，五段都有；从头播到尾，每一拍都成立', () => {
  assert.ok(total >= 40 && total <= 60, `${total}`);
  assert.deepEqual([...new Set(beats.map(({ part }) => part))], [0, 1, 2, 3, 4]);
  assert.equal(parts.length, tour.parts.length);
  const state = finish(begin(tables), 0);
  assert.equal(current(state).n, FIRST + 3);
  assert.equal(state.drafts.length, 0);
});

test('按下按钮以前，只做准备，不提前出结果', () => {
  beats.forEach(({ wait, motion }, i) => {
    if (!wait) return;
    const before = canonical(tables, i - 1);
    const now = ready(before, i);
    assert.equal(now.versions, before.versions);
    if (motion === 'ask') assert.equal(now.chat.length, before.chat.length);
    if (motion === 'confirm') assert.equal(now, before);
  });
});

test('任何一拍接手，什么都没动、只是看看、多问几句，都从下一拍接着走', () => {
  for (let i = 0; i < last; i += 1) {
    const before = canonical(tables, i);
    for (const actions of [[], [{ do: 'pick', id: 'invoice' }, { do: 'pane', pane: 'log' }], [{ do: 'ask', id: 'returned' }, { do: 'ask', id: 'maker' }]] as Action[][]) {
      const now = go(before, ...actions);
      const { state, next } = resume(before, now, i);
      assert.equal(next, i + 1);
      assert.equal(state, now);
      finish(state, next);
    }
  }
});

test('自己补对了一处：留着访客的版本和对话，从下一处接着', () => {
  const before = canonical(tables, moments.unknown);
  const now = go(before, ...fill('note', 0), { do: 'ask', id: 'ship' });
  const { state, next } = resume(before, now, moments.unknown);
  assert.equal(next, parts[2]);
  assert.equal(state.versions, now.versions);
  assert.equal(state.chat, now.chat);
  finish(state, next);
});

test('退回了一版：从该补的那一处重新走，版本号接着往上', () => {
  const i = parts[3]!;
  const before = canonical(tables, i);
  const now = go(before, { do: 'rollback' });
  const { state, next } = resume(before, now, i);
  assert.equal(next, parts[2]);
  assert.equal(current(finish(state, next)).n, FIRST + 4);
});

test('跳着补、补错了，续不上：回到这一段的开头', () => {
  const i = parts[2]! + 1;
  const before = canonical(tables, i);
  for (const actions of [fill('link', 1), fill('action', 0)]) {
    const { state, next } = resume(before, go(before, ...actions), i);
    assert.equal(next, parts[2]);
    assert.deepEqual(state, canonical(tables, next - 1));
    finish(state, next);
  }
});

test('改过数字再接着播：先改回原来的数', () => {
  const before = canonical(tables, moments.unknown);
  const { state, next } = resume(before, go(before, { do: 'set', field: 'have', value: 90 }), moments.unknown);
  assert.equal(state.tables, tables);
  assert.equal(next, parts[1]);
  finish(state, next);
});

test('接手后怎么乱点，续上以后都能走完，不前后矛盾', () => {
  const spots = ['note', 'link', 'action'] as const;
  const moves: Action[] = [
    { do: 'ask', id: 'free' }, { do: 'ask', id: 'when' }, { do: 'ask', id: 'remind' }, { do: 'rollback' }, { do: 'set', field: 'held', value: 0 }, { do: 'reset' }, { do: 'pane', pane: 'chat' }, { do: 'view', view: 'source' },
    ...spots.flatMap((spot): Action[] => [{ do: 'draft', spot }, { do: 'hold', spot }, { do: 'choose', spot, pick: 0 }, { do: 'choose', spot, pick: 1 }, { do: 'confirm', spot }, { do: 'adopt', spot }, { do: 'retry', spot }]),
  ];
  let seed = 7;
  const random = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  for (let round = 0; round < 1500; round += 1) {
    const i = random(last + 1);
    const before = canonical(tables, i);
    const now = go(before, ...Array.from({ length: random(9) }, () => moves[random(moves.length)]!));
    const { state, next } = resume(before, now, i);
    finish(state, next);
  }
});

test('走完以后什么都没动，再放是从头', () => {
  const end = canonical(tables, last);
  assert.equal(resume(end, end, last).next, 0);
});

test('三个跳转点停在对的地方', () => {
  assert.equal(canonical(tables, moments.unknown).chat.at(-1)!.answer.value, null);
  assert.equal(draftOf(canonical(tables, moments.blocked), 'note')!.check!.verdict, 'worse');
  assert.equal(canonical(tables, moments.confirm).chat.at(-1)!.answer.value, 'buyer');
});
