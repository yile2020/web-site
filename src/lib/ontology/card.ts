/** 演示里会变的那几块：顶上的进度、右边的卡片、收尾的数字。
    构建时用它写出首屏，浏览器里用同一份重画，两边不会不一样。字都来自 data/，访客只能填数字 */
import { answers, examQuestions, questions, rounds as words, shorts, turn as t } from '#data/ontology-demo';
import { END, look, roundOf, rounds, stepOf, type State } from './flow';
import { trail } from './picture';
import { ask, exam, score, type Answer, type Mark, type Ontology, type Results, type Tables } from './rules';

/** 数字和量词不拆到两行 */
const tie = (text: string) => text.replace(/(\d) (?=[个日题])/g, '$1\u00a0');
export const say = (answer: Answer) => tie(answers[answer.say]!(answer.with));
const short = (answer: Answer) => tie(shorts[answer.say]!(answer.with));
const button = (action: string, text: string, kind = 'btn', more = '') => `<button type="button" class="${kind}" data-do="${action}" ${more}>${text}</button>`;
const signs: Record<Mark, string> = { right: '✓', wrong: '✕', blank: '–' };

const ring = (filled: number) => `<svg viewBox="0 0 40 40" aria-hidden="true">${[0, 1, 2, 3].map((i) => `<circle cx="20" cy="20" r="15" pathLength="100" stroke-dasharray="19 81" stroke-dashoffset="${-3 - i * 25}" class="${i < filled ? 'full' : i === filled ? 'here' : ''}" />`).join('')}</svg>`;

export function bar(tables: Tables, state: State) {
  const { at, reached } = state;
  const round = roundOf(state);
  const step = stepOf(state);
  const ended = at === END;
  const right = score(look(tables, state).before);
  const laps = words.map(({ adds }, i) => {
    const filled = i * 4 + 4 <= at ? 4 : i === round ? step : -1;
    return `<li class="${i === round && !ended ? 'now' : ''}"><button type="button" data-at="${i * 4}" ${i * 4 > reached ? 'disabled' : ''} ${i === round && !ended ? 'aria-current="true"' : ''}>${ring(filled)}<span>${t.round(i + 1)}<small>${adds}</small></span></button></li>`;
  }).join('');
  const list = t.steps.map((name, i) => {
    const target = round * 4 + i;
    return `<li><button type="button" data-at="${target}" ${target > reached ? 'disabled' : ''} ${!ended && i === step ? 'aria-current="step"' : ''}>${name}</button></li>`;
  }).join('');
  return `<ol class="laps">${laps}</ol>
    <p class="place">${ended ? t.end : `${t.of(round + 1)}<b>${t.steps[step]}</b>`}</p>
    <ol class="steps">${list}</ol>
    <p class="score"><span class="sr-only">${t.scoreLabel(right)}</span><span aria-hidden="true">${t.score}<b>${t.scoreOf(right)}</b></span><i aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < right ? 'on' : ''}"></i>`).join('')}</i></p>`;
}

const asked = (text: string) => `<p class="say you"><span>${t.you}</span>${text}</p>`;
const answered = (answer: Answer, extra = '') => `<div class="say ai"><span>${t.ai}</span><div><p>${say(answer)}</p>${extra}<small>${t.path}${trail(answer.path)}</small></div></div>`;

/** 考试的对照：两行十列，变了的那几题标出来 */
function sheet(before: Results, after: Results) {
  const cells = (results: Results) => results.map(({ mark }, i) => `<td class="${mark}${before[i]!.mark !== after[i]!.mark ? ' moved' : ''}" style="--i:${i}"><span aria-hidden="true">${signs[mark]}</span><span class="sr-only">${t.marks[mark]}</span></td>`).join('');
  return `<table><caption>${t.exam}</caption>
    <thead><tr><td></td>${before.map((_, i) => `<th scope="col">${i + 1}</th>`).join('')}</tr></thead>
    <tbody><tr><th scope="row">${t.old}</th>${cells(before)}</tr><tr class="fresh"><th scope="row">${t.fresh}</th>${cells(after)}</tr></tbody></table>`;
}
/** 每道题新旧两版各答了什么 */
function every(before: Results, after: Results) {
  return `<details><summary>${t.all}</summary><ol>${after.map(({ id, answer, mark }, i) => {
    const was = short(before[i]!.answer);
    const now = short(answer);
    return `<li class="${mark}"><span>${examQuestions[id]}</span><b>${was === now ? now : `${was} → ${now}`}</b></li>`;
  }).join('')}</ol></details>`;
}

const foot = (main: string, state: State) => `<div class="go">${main}</div>
  <p class="nav">${button('back', t.buttons.back, 'quiet', state.at === 0 ? 'disabled' : '')}${button('restart', t.buttons.restart, 'quiet', state.at === 0 && state.reached === 0 ? 'disabled' : '')}</p>`;

export const mainText = (state: State) => {
  const pick = state.picks[roundOf(state)];
  return pick === undefined ? t.buttons.need : pick === 'skip' ? t.buttons.testSkip : t.buttons.test;
};

/** 三圈里每一步的卡片 */
export function card(tables: Tables, state: State) {
  const { round, step, pick, inUse, draft, before, after, lost, verdict } = look(tables, state);
  const word = words[round]!;
  const { question } = rounds[round]!;
  const last = round === 2;
  const title = (text: string) => `<h3 tabindex="-1">${text}</h3>`;

  if (step === 0) return `${title(t.steps[0]!)}<p>${word.who}</p>${asked(questions[question])}${foot(button('next', t.buttons.ask), state)}`;
  if (step === 1) {
    return `${title(t.steps[1]!)}${asked(questions[question])}${answered(ask(question, tables, inUse))}
      <p class="gap"><b>${t.missing}</b>${word.gap}</p>${foot(button('next', t.buttons.fill), state)}`;
  }
  if (step === 2) {
    const option = (value: string, text: string, hint = '') => `<label><input type="radio" name="pick" value="${value}" ${String(pick) === value ? 'checked' : ''} /><span>${text}${hint && `<small>${hint}</small>`}</span></label>`;
    return `${title(t.steps[2]!)}<fieldset><legend>${word.fill}</legend>${word.choices.map((text, i) => option(String(i), text)).join('')}${option('skip', t.skip, t.skipHint)}</fieldset>
      ${foot(button('next', mainText(state), 'btn', pick === undefined ? 'disabled' : ''), state)}`;
  }

  const [a, b] = [score(before), score(after)];
  if (verdict === 'worse') {
    const i = lost[0]!;
    return `<div class="verdict bad">${title(t.verdicts.worse.title)}<p>${t.verdicts.worse.text(i + 1, short(before[i]!.answer), short(after[i]!.answer))}${word.wrong}</p></div>
      ${sheet(before, after)}${foot(button('next', t.buttons.retry), state)}${every(before, after)}`;
  }
  const answer = ask(question, tables, draft);
  const letter = answer.value === 'buyer' ? `<blockquote>${t.message(tables)}</blockquote><p class="confirm">${button('confirm', t.buttons.confirm, 'btn plain')}</p>` : '';
  const skipped = pick === 'skip';
  const head = verdict === 'better' ? { title: t.verdicts.better.title(a, b), text: t.verdicts.better.text } : skipped ? { title: t.verdicts.skip.title(a), text: t.verdicts.skip.text } : t.verdicts.same;
  const go = skipped ? (last ? t.buttons.finishSkip : t.buttons.useSkip) : last ? t.buttons.finish : t.buttons.use;
  return `<div class="verdict ${verdict === 'better' ? 'good' : ''}">${title(head.title)}<p>${head.text}</p></div>
    ${sheet(before, after)}
    <p class="again">${t.again}<b>${questions[question]}</b></p>${answered(answer, letter)}
    ${foot(button('next', go) + (verdict === 'same' ? button('back', t.buttons.retry, 'btn plain') : ''), state)}${every(before, after)}`;
}

/** 收尾：标题和两张小图下面的字 */
export function finale(tables: Tables, start: Ontology, now: Ontology) {
  const [a, b] = [start, now].map((ontology) => score(exam(tables, ontology))) as [number, number];
  const f = t.finale;
  const parts = [now.held && f.added.note, now.same[tables.buy.item] === tables.stock.code && f.added.link, now.remind && f.added.action].filter((text): text is string => !!text);
  return { title: f.title(a, b), grown: b > a, text: b > a ? f.better : f.same, now: parts.length ? f.more(parts.join('、')) : f.none, rest: b === 9 ? f.rest : f.restMore(10 - b) };
}

/** 改数字以后重算的两句 */
export const live = (tables: Tables, now: Ontology) => (['free', 'when'] as const).map((id) => {
  const answer = ask(id, tables, now);
  return `<div><dt>${questions[id]}</dt><dd>${say(answer)}</dd></div>`;
}).join('');

/** 收尾的卡片：改两个数 */
export function sandbox(tables: Tables, state: State) {
  const { inUse } = look(tables, state);
  const f = t.finale;
  const field = (id: 'have' | 'held', name: string) => `<div class="field"><label for="turn-${id}">${name}</label><button type="button" data-step="${id}:-5" aria-label="${f.less(name)}">−</button><input id="turn-${id}" type="number" inputmode="numeric" min="0" max="99" value="${tables.stock[id]}" /><button type="button" data-step="${id}:5" aria-label="${f.plus(name)}">＋</button></div>`;
  return `<h3 tabindex="-1">${f.try}</h3>${field('have', f.have)}${field('held', f.held)}
    <dl class="live" aria-live="polite">${live(tables, inUse)}</dl>
    <p class="rest">${finale(tables, inUse, inUse).rest}</p>
    <div class="go"><a class="btn" href="#missing">${t.buttons.on}</a></div>
    <p class="nav">${button('back', t.buttons.back, 'quiet')}${button('restart', t.buttons.restart, 'quiet')}</p>`;
}

/** 读屏听到的一句：这一步发生了什么 */
export function spoken(tables: Tables, state: State) {
  if (state.at === END) return '';
  const { round, step, inUse, draft, verdict } = look(tables, state);
  const { question } = rounds[round]!;
  if (step === 1) return `${t.ai}：${say(ask(question, tables, inUse))}${t.missing}：${words[round]!.gap}`;
  if (step === 3 && verdict !== 'worse') return `${questions[question]}${t.ai}：${say(ask(question, tables, draft))}`;
  return '';
}

export const sheets = (tables: Tables) => t.tables.list(tables).map(({ name, rows }) => `<div><h4>${name}</h4><dl>${rows.map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl></div>`).join('');
