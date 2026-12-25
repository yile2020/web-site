import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tables } from '../../data/ontology-demo.ts';
import { act, begin, build, current, draftOf, FIRST, isTrial, previous, waiting, type Action, type State } from './desk.ts';
import { ask, paper, type Spot } from './rules.ts';

const go = (state: State, ...actions: Action[]) => actions.reduce(act, state);
const fill = (spot: Spot, pick: 0 | 1): Action[] => [{ do: 'draft', spot }, { do: 'choose', spot, pick }, { do: 'confirm', spot }, { do: 'adopt', spot }];
const answer = (state: State) => state.chat.at(-1)!.answer;

test('刚打开：第 12 版在用，没有待确认的', () => {
  const state = begin(tables);
  assert.equal(current(state).n, FIRST);
  assert.equal(state.drafts.length, 0);
  assert.equal(previous(state), undefined);
  assert.equal(go(state, { do: 'rollback' }), state);
});

test('答不了就起草一条，同一处不重复；退货那题没有可补的', () => {
  const state = go(begin(tables), { do: 'ask', id: 'free' }, { do: 'ask', id: 'ship' });
  assert.deepEqual(state.drafts.map(({ spot }) => spot), ['note']);
  assert.equal(state.gap, 'note');
  assert.equal(state.picked, 'stock');
  assert.equal(go(begin(tables), { do: 'ask', id: 'returned' }).drafts.length, 0);
  assert.deepEqual(waiting(state, 'note'), ['free', 'ship', 'when']);
});

test('选错被拦下，不能换上；重新选对的，照样能换上', () => {
  const wrong = go(begin(tables), ...fill('note', 1));
  assert.equal(current(wrong).n, FIRST);
  assert.equal(draftOf(wrong, 'note')!.check!.verdict, 'worse');
  const fixed = go(wrong, { do: 'retry', spot: 'note' }, ...fill('note', 0));
  assert.equal(current(fixed).n, FIRST + 1);
  assert.equal(fixed.drafts.length, 0);
  assert.equal(answer(go(fixed, { do: 'ask', id: 'free' })).value, 5);
});

test('没选说法不能确认，没核对不能换上', () => {
  const state = go(begin(tables), { do: 'draft', spot: 'note' });
  assert.equal(act(state, { do: 'confirm', spot: 'note' }), state);
  assert.equal(act(go(state, { do: 'choose', spot: 'note', pick: 0 }), { do: 'adopt', spot: 'note' }).versions.length, 1);
});

test('先不确认：不算数，还留在待确认里，AI 继续说不知道', () => {
  const state = go(begin(tables), { do: 'ask', id: 'free' }, { do: 'hold', spot: 'note' }, { do: 'ask', id: 'free' });
  assert.equal(current(state).n, FIRST);
  assert.equal(draftOf(state, 'note')!.held, true);
  assert.equal(answer(state).value, null);
});

test('「B7 蓝杯」选错能换上，那句话还是答不了，再起草一条可以改回来', () => {
  const state = go(begin(tables), ...fill('note', 0), ...fill('link', 1), { do: 'ask', id: 'when' });
  assert.equal(current(state).n, FIRST + 2);
  assert.equal(answer(state).value, null);
  assert.ok(draftOf(state, 'link'));
  assert.equal(answer(go(state, ...fill('link', 0), { do: 'ask', id: 'when' })).value, 15);
});

test('退回上一版：答案真的跟着变，版本号不重复用，前面的对话不改', () => {
  const full = go(begin(tables), ...fill('note', 0), { do: 'ask', id: 'free' });
  const back = go(full, { do: 'rollback' }, { do: 'ask', id: 'free' });
  assert.equal(current(back).n, FIRST);
  assert.equal(back.versions.at(-1)!.back, true);
  assert.equal(answer(back).value, null);
  assert.equal(back.chat.at(-2)!.answer.value, 5);
  assert.equal(current(go(back, ...fill('note', 0))).n, FIRST + 2);
});

test('换上别的一版以后，没换上的核对结果作废', () => {
  const state = go(begin(tables), { do: 'choose', spot: 'action', pick: 0 }, { do: 'confirm', spot: 'action' }, ...fill('note', 0));
  assert.equal(draftOf(state, 'action')!.check, undefined);
  assert.equal(draftOf(state, 'action')!.pick, 0);
});

test('改数字：答案按新的数，核对还用原来的数', () => {
  const state = go(begin(tables), ...fill('note', 0), { do: 'set', field: 'have', value: 80 }, { do: 'ask', id: 'free' });
  assert.equal(answer(state).value, 65);
  assert.equal(state.chat.at(-1)!.trial, true);
  const next = go(state, ...fill('link', 0));
  assert.equal(current(next).to, 8);
  assert.equal(isTrial(go(next, { do: 'reset' })), false);
  assert.equal(act(state, { do: 'set', field: 'held', value: Number.NaN }).tables.stock.held, 0);
  assert.equal(act(state, { do: 'set', field: 'held', value: 500 }).tables.stock.held, 99);
});

test('随时问 10 道题，答案都和规则一致', () => {
  const picks = [[], ...[0, 1].map((n) => fill('link', n as 0 | 1)), [...fill('note', 0), ...fill('link', 0), ...fill('action', 0)]] as Action[][];
  for (const actions of picks) for (const id of paper) {
    const state = go(begin(tables), ...actions);
    assert.deepEqual(answer(act(state, { do: 'ask', id })), ask(id, tables, current(state).ontology));
  }
});

test('只有要人确认的那句话能发', () => {
  const state = go(begin(tables), ...fill('action', 0), { do: 'ask', id: 'remind' });
  assert.equal(go(state, { do: 'send', key: state.chat.at(-1)!.key }).chat.at(-1)!.sent, true);
  assert.equal(go(state, { do: 'send', key: 1 }).chat[0]!.sent, undefined);
  assert.deepEqual(current(state).ontology, build(tables, { action: 0 }));
});
