import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answers, shorts, tables } from '../../data/ontology-demo.ts';
import { back, begin, built, choose, END, jump, look, moments, next, start, type Pick, type State } from './flow.ts';
import { ask, exam, paper, score, type Answer } from './rules.ts';

const say = (answer: Answer) => answers[answer.say]!(answer.with);
/** 走完一圈，停在考试那一步 */
const toTest = (state: State, pick: Pick) => next(tables, choose(next(tables, next(tables, state)), pick));
const walk = (...picks: Pick[]) => picks.reduce((state, pick, i) => (i ? toTest(next(tables, state), pick) : toTest(state, pick)), begin());

test('开始时答对 5 题，头五题对，后五题答不了', () => {
  assert.deepEqual(exam(tables, start(tables)).map(({ mark }) => mark), [...Array(5).fill('right'), ...Array(5).fill('blank')]);
});

test('三圈都选对：5 → 7 → 8 → 9，退货那题一直答不了', () => {
  const seen = [5];
  let state = begin();
  for (const _ of [0, 1, 2]) {
    state = toTest(state, 0);
    const view = look(tables, state);
    assert.equal(view.verdict, 'better');
    seen.push(score(view.after));
    state = next(tables, state);
  }
  assert.deepEqual(seen, [5, 7, 8, 9]);
  assert.equal(state.at, END);
  assert.equal(look(tables, state).after.at(-1)!.mark, 'blank');
});

test('补之前和补之后的回答', () => {
  const at = (n: number) => built(tables, [0, 0, 0], n);
  assert.equal(say(ask('free', tables, at(0))), '仓库里有 20 个。旁边还有一栏「预留 15」，没人说明过，我不能判断。');
  assert.equal(say(ask('free', tables, at(1))), '能发 5 个。有 20 个，其中 15 个已经答应给别人。');
  assert.equal(say(ask('when', tables, at(1))), '要 50 个，现在能发 5 个。有没有补货，我查不到。');
  assert.equal(say(ask('when', tables, at(2))), '补的 60 个 15 日到，到了就能发。');
  assert.equal(say(ask('remind', tables, at(2))), '没人说过谁能催，我不能动。');
  assert.equal(ask('remind', tables, at(3)).value, 'buyer');
});

test('圈 1 选错：第 1 题变成 35，拦下，只能回去重选', () => {
  const state = walk(1);
  const view = look(tables, state);
  assert.equal(view.verdict, 'worse');
  assert.deepEqual(view.lost, [0]);
  assert.equal(view.after[0]!.answer.value, 35);
  const after = next(tables, state);
  assert.equal(after.at, 2);
  assert.equal(look(tables, after).inUse.held, undefined);
  // 重选对的，照样能过
  assert.equal(score(look(tables, next(tables, choose(after, 0))).after), 7);
});

test('圈 2 选错：没有变差，能换上，但第 8 题还是答不了', () => {
  const state = walk(0, 1);
  const view = look(tables, state);
  assert.equal(view.verdict, 'same');
  assert.equal(score(view.after), 7);
  assert.equal(view.after[7]!.mark, 'blank');
  assert.equal(next(tables, state).at, 8);
  assert.equal(score(look(tables, next(tables, walk(0, 1, 0))).after), 8);
});

test('圈 3 选错：第 5 题由对变错，拦下', () => {
  const view = look(tables, walk(0, 0, 1));
  assert.equal(view.verdict, 'worse');
  assert.deepEqual(view.lost, [4]);
  assert.equal(next(tables, walk(0, 0, 1)).at, 10);
});

test('先不确认：不算数，业务本体不变，AI 继续说不知道', () => {
  const view = look(tables, walk('skip'));
  assert.deepEqual(view.draft, view.inUse);
  assert.equal(score(view.after), 5);
  assert.equal(ask('free', tables, view.draft).value, null);
  const end = next(tables, walk('skip', 'skip', 'skip'));
  assert.equal(end.at, END);
  assert.equal(score(look(tables, end).after), 5);
  // 「预留」没说清，补上采购单的关系也不能答应日子
  assert.equal(ask('when', tables, built(tables, ['skip', 0])).say, 'whenUnsure');
});

test('没选不能去考；上一步、点回去、改选择', () => {
  const fill = next(tables, next(tables, begin()));
  assert.equal(next(tables, fill), fill);
  assert.equal(back(begin()).at, 0);
  const far = walk(0, 0);
  assert.equal(jump(far, 2).at, 2);
  assert.equal(jump(far, 9).at, far.at);
  const changed = choose(jump(far, 2), 'skip');
  assert.deepEqual(changed.picks, ['skip']);
  assert.equal(changed.reached, 2);
});

test('改存货和预留，答案跟着变', () => {
  const full = built(tables, [0, 0, 0]);
  const when = (have: number, held: number) => ask('when', { ...tables, stock: { ...tables.stock, have, held } }, full);
  const free = (have: number, held: number) => ask('free', { ...tables, stock: { ...tables.stock, have, held } }, full);
  assert.equal(free(80, 15).value, 65);
  assert.equal(when(80, 15).value, 'now');
  assert.equal(when(20, 15).value, 15);
  assert.equal(free(10, 40).value, 0);
  assert.equal(free(10, 40).say, 'freeOver');
  assert.equal(when(10, 40).value, 'short 20');
});

test('三个跳转点停在对的地方', () => {
  assert.equal(ask('free', tables, look(tables, moments.unknown).inUse).value, null);
  assert.equal(look(tables, moments.blocked).verdict, 'worse');
  assert.equal(ask('remind', tables, look(tables, moments.confirm).draft).value, 'buyer');
});

test('每种回答在考试里都有话说', () => {
  for (const picks of [[], [0], [1], [0, 0], [0, 1], ['skip', 0], [0, 0, 0], [0, 0, 1]] as Pick[][]) {
    for (const { answer } of exam(tables, built(tables, picks))) assert.ok(shorts[answer.say]!(answer.with));
  }
  assert.equal(paper.length, 10);
});
