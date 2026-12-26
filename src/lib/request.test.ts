import assert from 'node:assert/strict';
import { test } from 'node:test';
import { message } from '#data/contact';
import { asText, formLink, groupMessage, mailLink, sourceOf, type Answers } from './request.ts';

const filled: Answers = { who: '甲', how: 'a@example.com', what: '第一行\n第二行' };
const time = new Date('2026-01-02T03:04:05Z');
const form = 'https://example.com/form';
const all = (answers: Answers) => [asText(answers), decodeURIComponent(formLink(form, answers)), decodeURIComponent(mailLink('a@example.com', answers)), JSON.stringify(groupMessage(answers, 'ID', time))];

test('from 只认两个固定的值', () => {
  assert.equal(sourceOf('?from=fra-demo'), 'fra-demo');
  assert.equal(sourceOf('?from=ontology&x=1'), 'ontology');
  const others = ['', '?from=', '?from=Ontology', '?from=ontology%20', '?from=toString', '?from=__proto__', '?from=constructor', '?from=%3Cscript%3Ealert(1)%3C%2Fscript%3E', `?from=${'a'.repeat(10_000)}`, `?from=ontology${'a'.repeat(10_000)}`];
  for (const search of others) assert.equal(sourceOf(search), undefined, search.slice(0, 60));
});

test('没有来源时，几种写法里都没有来源', () => {
  for (const text of all({ ...filled, from: sourceOf('?from=<b>x</b>') })) {
    assert.ok(!text.includes(message.names.source), text);
    assert.ok(!text.includes('<b>'), text);
  }
  assert.ok(asText(filled).startsWith(message.names.who));
});

test('有来源时，群消息、备用表单、邮件和复制的文字都带上', () => {
  for (const from of ['fra-demo', 'ontology'] as const) {
    const line = `${message.names.source}${message.colon}${message.sources[from]}`;
    for (const text of all({ ...filled, from })) assert.ok(text.includes(line), text);
    // 备用表单没有「来源」这一题，写在需求最前面
    const what = new URL(formLink(form, { ...filled, from })).searchParams.get(`prefill_${message.names.what}`);
    assert.equal(what, `${line}\n${filled.what}`);
    const { card } = groupMessage({ ...filled, from }, 'ID', time);
    assert.ok(card.header.title.content.includes('官网需求'));
    assert.ok(card.body.elements.every(({ text }) => text.tag === 'plain_text'));
  }
});
