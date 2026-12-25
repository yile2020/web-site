/** 「亲手转一圈」的操作。走法和答案都在 lib/ontology/，这里只管点了什么、画哪里、焦点去哪 */
import { rounds as words, tables as example, turn as t } from '#data/ontology-demo';
import { bar, card, finale, live, mainText, sandbox, sheets, spoken } from '../../lib/ontology/card';
import { back, begin, choose, END, jump, look, moments, next, roundOf, rounds, start, type Pick, type State } from '../../lib/ontology/flow';
import { picture, type Look, type Picture } from '../../lib/ontology/picture';
import { ask, type Spot, type Tables } from '../../lib/ontology/rules';
import { paint } from './paint';

const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function startTurn(root: HTMLElement) {
  const find = <T extends Element>(selector: string) => root.querySelector<T>(selector)!;
  const box = find<HTMLElement>('.box');
  const barSlot = find<HTMLElement>('.bar');
  const cardSlot = find<HTMLElement>('.card-slot');
  const status = find<HTMLElement>('[role=status]');
  const ending = find<HTMLElement>('.finale');
  const sheetSlot = find<HTMLElement>('.sheets');
  const graphs = [...root.querySelectorAll<SVGSVGElement>('.stage .graph')];
  const shown = () => graphs.find((svg) => svg.getBoundingClientRect().width > 0) ?? graphs[0]!;

  let state = begin();
  /** 收尾时访客改过的数 */
  let tables: Tables = example;

  // 动画晚一点再下载，没下载到也不影响操作
  let motion: typeof import('./motion') | undefined;
  const load = () => { if (!calm.matches && !motion) import('./motion').then((module) => { motion = module; }, () => {}); };
  if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 2000 });
  else setTimeout(load, 300);
  const moving = () => (calm.matches ? undefined : motion);

  /** 现在的图。三处各是什么状态，由走到哪一步决定 */
  function current(): Picture {
    const { round, step, pick, inUse, draft, verdict, after, lost } = look(tables, state);
    const looks: Partial<Record<Spot, Look>> = {};
    state.picks.forEach((made, i) => { if (made === 'skip' && (i < round || state.at === END)) looks[rounds[i]!.spot] = 'skip'; });
    if (state.at === END) return picture(tables, inUse, looks);
    const { spot, question } = rounds[round]!;
    if (step === 0) return picture(tables, inUse, looks);
    if (step === 1 || pick === undefined) return picture(tables, inUse, { ...looks, [spot]: 'gap' }, step === 1 ? ask(question, tables, inUse).path : []);
    looks[spot] = pick === 'skip' ? 'skip' : step === 3 && verdict === 'worse' ? 'bad' : 'draft';
    return picture(tables, draft, looks, step === 2 ? [] : verdict === 'worse' ? after[lost[0]!]!.answer.path : ask(question, tables, draft).path);
  }

  function draw() {
    const now = current();
    graphs.forEach((svg) => paint(svg, now));
    if (now.path.length > 0) moving()?.light(shown(), now.path);
    return now;
  }

  function render() {
    moving()?.finish();
    const ended = state.at === END;
    box.classList.toggle('ended', ended);
    barSlot.innerHTML = bar(example, state);
    cardSlot.innerHTML = ended ? sandbox(tables, state) : card(example, state);
    ending.hidden = !ended;
    if (ended) {
      const { inUse } = look(example, state);
      const words = finale(example, start(example), inUse);
      find('.finale h3').textContent = words.title;
      find('.finale .why').textContent = words.text;
      find<HTMLElement>('.finale .keep').hidden = !words.grown;
      find('.finale .now-text').textContent = words.now;
      paint(find('.finale .now .graph'), picture(example, inUse));
    }
    draw();
    status.textContent = spoken(example, state);
  }

  /** 焦点放到这一步的标题上。整块不在屏幕里时，才把它挪到页头下面 */
  function settle() {
    (state.at === END ? find<HTMLElement>('.finale h3') : find<HTMLElement>('.card-slot h3')).focus({ preventScroll: true });
    const { top } = box.getBoundingClientRect();
    const main = find('.card-slot .go').getBoundingClientRect();
    if (top < 56 || (main.bottom > innerHeight - 70 && top > 90)) box.scrollIntoView({ block: 'start' });
  }
  function go(to: State) {
    if (to.at !== END) tables = example;
    const changed = to !== state;
    state = to;
    if (!changed) return;
    render();
    if (tables === example) sheetSlot.innerHTML = sheets(tables);
    settle();
  }

  function setNumber(id: 'have' | 'held', value: number) {
    const number = Math.min(99, Math.max(0, Math.round(Number.isFinite(value) ? value : 0)));
    tables = { ...tables, stock: { ...tables.stock, [id]: number } };
    find('.live').innerHTML = live(tables, look(tables, state).inUse);
    sheetSlot.innerHTML = sheets(tables);
    const { path } = ask('when', tables, look(tables, state).inUse);
    const now = { ...current(), path };
    graphs.forEach((svg) => paint(svg, now));
    moving()?.light(shown(), path);
    return number;
  }

  root.addEventListener('click', ({ target }) => {
    const button = (target as Element).closest<HTMLButtonElement>('button');
    if (!button) return;
    const { do: action, at, step } = button.dataset;
    if (at) return go(jump(state, Number(at)));
    if (step) {
      const [id, by] = step.split(':') as ['have' | 'held', string];
      const input = find<HTMLInputElement>(`#turn-${id}`);
      input.value = String(setNumber(id, Number(input.value) + Number(by)));
      return;
    }
    if (action === 'next') go(next(example, state));
    if (action === 'back') go(back(state));
    if (action === 'restart') go(begin());
    if (action === 'confirm') {
      const line = button.parentElement!;
      line.textContent = t.confirmed;
      line.tabIndex = -1;
      line.focus({ preventScroll: true });
    }
  });
  root.addEventListener('change', ({ target }) => {
    const input = target as HTMLInputElement;
    if (input.type === 'number') input.value = String(setNumber(input.id === 'turn-have' ? 'have' : 'held', input.valueAsNumber));
    if (input.name !== 'pick') return;
    // 不重画卡片，焦点留在选项上
    state = choose(state, input.value === 'skip' ? 'skip' : (Number(input.value) as Pick));
    const main = find<HTMLButtonElement>('.card-slot .go .btn');
    main.disabled = false;
    main.textContent = mainText(state);
    barSlot.innerHTML = bar(example, state);
    draw();
    const { spot } = rounds[roundOf(state)]!;
    moving()?.grow(shown(), spot);
    status.textContent = input.value === 'skip' ? '' : t.picked(words[roundOf(state)]!.choices[Number(input.value)]!);
  });
  root.addEventListener('input', ({ target }) => {
    const input = target as HTMLInputElement;
    if (input.type === 'number' && input.value !== '') setNumber(input.id === 'turn-have' ? 'have' : 'held', input.valueAsNumber);
  });

  // 「凭什么敢用」里的链接，直接跳到那一刻
  document.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLElement>('[data-moment]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    state = moments[link.dataset.moment as keyof typeof moments];
    tables = example;
    render();
    sheetSlot.innerHTML = sheets(tables);
    box.scrollIntoView({ block: 'start' });
    find<HTMLElement>('.card-slot h3').focus({ preventScroll: true });
  });

  render();
  root.classList.add('ready');
}
