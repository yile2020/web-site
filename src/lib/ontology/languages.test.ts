/** 中英文两份字对照：一条不少，数字一样，英文里没有中文 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as bidsEn from '../../data-en/ontology-bids.ts';
import * as cupsEn from '../../data-en/ontology-demo.ts';
import * as shellEn from '../../data-en/ontology-shell.ts';
import * as bids from '../../data/ontology-bids.ts';
import * as cups from '../../data/ontology-demo.ts';
import * as shell from '../../data/ontology-shell.ts';
import { build } from './desk.ts';
import { ask, type QuestionId, type Who } from './rules.ts';
import * as bidRules from './bids/rules.ts';

const pairs = { shell: [shell, shellEn], cups: [cups, cupsEn], bids: [bids, bidsEn] } as const;
const chinese = /[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/;
/** 句子里有哪些数字，不管先后和重复。英文的 June、$ 和千分位不影响 */
const numbers = (line: string) => [...new Set((line.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(\.\d+)?/g) ?? []).map(Number))].sort((a, b) => a - b);

/** 两边走一遍，每个值都交给 look */
function walk(zh: unknown, en: unknown, path: string, look: (zh: unknown, en: unknown, path: string) => void) {
  assert.equal(typeof en, typeof zh, path);
  look(zh, en, path);
  if (!zh || typeof zh !== 'object' || zh instanceof RegExp) return;
  assert.ok(en, path);
  if (path !== 'shell.shell.kinds') assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort(), `${path} 两边的条目不一样`);
  for (const key of Object.keys(zh)) if (path !== 'shell.shell.kinds') walk((zh as Record<string, unknown>)[key], (en as Record<string, unknown>)[key], `${path}.${key}`, look);
}

test('每一条字两边都有，英文里没有中文', () => {
  let count = 0;
  for (const [name, [zh, en]] of Object.entries(pairs)) walk(zh, en, name, (a, b, path) => {
    if (typeof a === 'string') { count += 1; assert.equal(!b, !a, `${path} 有一边是空的`); }
    if (typeof b === 'string') assert.doesNotMatch(b, chinese, path);
    // 函数里的字也看一眼源码
    if (typeof b === 'function') assert.doesNotMatch(String(b), chinese, path);
  });
  assert.ok(count > 400, String(count));
});

test('两边的数据是同一组数', () => {
  const same = (zh: unknown, en: unknown, path: string) => { if (typeof zh === 'number' || typeof zh === 'boolean') assert.equal(en, zh, path); };
  walk(cups.tables, cupsEn.tables, 'cups', same);
  walk(bids.tables, bidsEn.tables, 'bids', same);
  assert.equal(cupsEn.tables.order.id, cups.tables.order.id);
  assert.equal(cupsEn.tables.buy.id, cups.tables.buy.id);
});

test('水杯：什么情况下问哪一句，两边的数字都一样', () => {
  for (const picks of [{}, { note: 0 }, { note: 1 }, { note: 0, link: 0 }, { note: 0, link: 1 }, { note: 0, link: 0, action: 0 }, { action: 1 }] as const) for (const arrived of [false, true]) for (const have of [20, 40, 80, 5]) for (const who of ['buyer', 'sales'] as Who[]) for (const id of Object.keys(cups.questions) as QuestionId[]) {
    const say = ({ tables, answers }: typeof cups) => {
      const { say: kind, with: v } = ask(id, { ...tables, stock: { ...tables.stock, have }, buy: { ...tables.buy, arrived } }, build(tables, picks), who);
      return { kind, numbers: numbers(answers[kind]!(v)) };
    };
    assert.deepEqual(say(cupsEn), say(cups), `${id} ${JSON.stringify(picks)}`);
  }
});

test('采购询价：没开标、开了标、选好了，两边的数字都一样', () => {
  for (const stage of [0, 1, 2]) for (const min of [undefined, 1, 3]) for (const who of ['buyer', 'keeper'] as bidRules.Who[]) for (const id of Object.keys(bids.questions) as bidRules.QuestionId[]) {
    const say = ({ tables, answers }: typeof bids) => {
      const box = { ...tables.rfqs.box, opened: stage > 0, chosen: stage > 1 ? (1 as const) : undefined };
      const { say: kind, with: v } = bidRules.ask(id, { ...tables, rfqs: { ...tables.rfqs, box } }, { min }, who);
      return { kind, numbers: numbers(answers[kind]!(v)) };
    };
    assert.deepEqual(say(bidsEn), say(bids), `${id} ${stage} ${min}`);
  }
});

test('讲解里的数字两边一样', () => {
  for (const [zh, en] of [[cups.tour.lines, cupsEn.tour.lines], [bids.bidsWords.lines, bidsEn.bidsWords.lines]] as Record<string, string>[][]) for (const key of Object.keys(zh!)) assert.deepEqual(numbers(en![key]!), numbers(zh![key]!), key);
});

test('英文里数字改成 1，前面的词跟着变', () => {
  const say = (have: number, held: number) => { const { say: kind, with: v } = ask('free', { ...cupsEn.tables, stock: { ...cupsEn.tables.stock, have, held } }, build(cupsEn.tables, { note: 0 })); return cupsEn.answers[kind]!(v); };
  assert.match(say(1, 0), /There is 1 in stock/);
  assert.match(say(20, 1), /There are 20 in stock, and 1 of them is promised/);
});
