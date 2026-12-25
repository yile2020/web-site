import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answers, shorts, tables } from '#data/ontology-demo';
import { build, spots, start, type Pick } from './desk.ts';
import { en } from './testing.ts';
import { ask, compare, exam, paper, score, type Answer, type Ontology, type Spot } from './rules.ts';

const say = (answer: Answer) => answers[answer.say]!(answer.with);
const right = (ontology: Ontology) => score(exam(tables, ontology));
const at = (note?: Pick, link?: Pick, action?: Pick) => build(tables, { note, link, action });
const check = (before: Ontology, spot: Spot, pick: Pick) => compare(exam(tables, before), exam(tables, spots[spot].patches[pick](before, tables)));

test('开始时答对 5 题，头五题对，后五题答不了', () => {
  assert.deepEqual(exam(tables, start(tables)).map(({ mark }) => mark), [...Array(5).fill('right'), ...Array(5).fill('blank')]);
});

test('三处都补对：5 → 7 → 8 → 9，退货那题一直答不了', () => {
  assert.deepEqual([at(), at(0), at(0, 0), at(0, 0, 0)].map(right), [5, 7, 8, 9]);
  assert.equal(exam(tables, at(0, 0, 0)).at(-1)!.mark, 'blank');
});

test('补之前和补之后的回答', () => {
  const said = en ? {
    unsure: 'There are 20 in stock. Another column says “Held 15”, but nobody has explained what that means, so I can’t tell.',
    free: 'You can ship 5. There are 20 in stock, and 15 of them are promised to others.',
    when: 'June 15. Another 60 arrive that day, and then it can ship.',
    remind: 'Nobody has said who may remind a supplier, so I can’t do it.',
  } : {
    unsure: '仓库里有 20 个。旁边还有一栏「预留 15」，没人说明过是什么意思，我不能判断。',
    free: '还能发 5 个。有 20 个，其中 15 个已经答应给别人。',
    when: '15 日。补的 60 个 15 日到，到了就能发。',
    remind: '没人说过谁能催供应商，我不能动。',
  };
  assert.equal(say(ask('free', tables, at())), said.unsure);
  assert.equal(say(ask('free', tables, at(0))), said.free);
  assert.equal(ask('when', tables, at(0)).gap, 'link');
  assert.equal(say(ask('when', tables, at(0, 0))), said.when);
  assert.equal(say(ask('remind', tables, at(0, 0))), said.remind);
  assert.equal(ask('remind', tables, at(0, 0, 0)).value, 'buyer');
});

test('「预留」选错：第 1 题变成 35，变差', () => {
  const { verdict, lost } = check(at(), 'note', 1);
  assert.equal(verdict, 'worse');
  assert.deepEqual(lost, [0]);
  assert.equal(ask('have', tables, at(1)).value, 35);
});

test('「B7 蓝杯」选错：没有变差，但第 8 题还是答不了', () => {
  assert.equal(check(at(0), 'link', 1).verdict, 'same');
  assert.equal(right(at(0, 1)), 7);
  assert.equal(ask('when', tables, at(0, 1)).value, null);
  assert.equal(right(at(0, 1, 0)), 8);
});

test('催供应商选错：第 5 题由对变错，变差', () => {
  const { verdict, lost } = check(at(0, 0), 'action', 1);
  assert.equal(verdict, 'worse');
  assert.deepEqual(lost, [4]);
});

test('「预留」没说清，补上采购单的关系也不能答应日子', () => {
  assert.equal(ask('when', tables, at(undefined, 0)).say, 'whenUnsure');
});

test('改存货和预留，答案跟着变', () => {
  const full = at(0, 0, 0);
  const when = (have: number, held: number) => ask('when', { ...tables, stock: { ...tables.stock, have, held } }, full);
  const free = (have: number, held: number) => ask('free', { ...tables, stock: { ...tables.stock, have, held } }, full);
  assert.equal(free(80, 15).value, 65);
  assert.equal(when(80, 15).value, 'now');
  assert.equal(when(20, 15).value, 15);
  assert.equal(free(10, 40).value, 0);
  assert.equal(free(10, 40).say, 'freeOver');
  assert.equal(when(10, 40).value, 'short 20');
});

test('每种回答在对话和核对里都有话说', () => {
  const picks = [undefined, 0, 1] as const;
  for (const note of picks) for (const link of picks) for (const action of picks) {
    for (const { answer } of exam(tables, at(note, link, action))) assert.ok(shorts[answer.say]!(answer.with) && say(answer));
  }
  assert.equal(paper.length, 10);
});
