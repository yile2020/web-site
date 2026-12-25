/** 工作台的操作和播放。状态怎么变在 lib/ontology/desk.ts，脚本和续播在 tour.ts，这里只管点了什么、画哪里、焦点去哪、什么时候走 */
import { desk as words, tables as example, tour as t } from '#data/ontology-demo';
import { act, begin, current, draftOf, type Action, type Pane, type State, type ThingId } from '../../lib/ontology/desk';
import type { PartId, QuestionId, Spot } from '../../lib/ontology/rules';
import { beats, canonical, moments, parts, play, ready, resume, type Motion } from '../../lib/ontology/tour';
import * as view from '../../lib/ontology/view';
import type { Line, Scene } from './motion';

type Mode = 'idle' | 'playing' | 'paused' | 'yours' | 'done';
type Hand = keyof typeof t.hands;

export function startDesk(stage: HTMLElement) {
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => stage.querySelector<T>(selector)!;
  const frame = find('.desk');
  const status = find('[role=status]');
  const talk = find('.talk');
  const line = find('[data-line]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = () => getComputedStyle(find('.tab.map')).display !== 'none';
  const clock = () => new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

  let state = begin(example);
  let mode: Mode = 'idle';
  /** 播到哪一拍，和接手那一刻的状态 */
  let beat = -1;
  let before = state;
  let running: Line | undefined;
  let seen = false;
  let motion: typeof import('./motion') | undefined;

  /* 画 */

  const shown = new Map<string, string>();
  function put(slot: string, html: string) {
    if (shown.get(slot) === html) return;
    const element = find(`[data-slot=${slot}]`);
    const key = element.contains(document.activeElement) && (document.activeElement as HTMLElement).dataset.key;
    element.innerHTML = html;
    shown.set(slot, html);
    if (key) find(`[data-slot=${slot}] [data-key="${key}"]`)?.focus({ preventScroll: true });
  }
  function head() {
    shown.delete('top');
    put('top', view.top(state));
    put('tabs', view.tabs(state, phone()));
  }
  const front = (map: boolean) => { frame.dataset.front = String(map); };
  const entries = new Map<number, string>();
  function chat() {
    const keep = new Set(state.chat.map(({ key }) => key));
    for (const node of [...talk.children] as HTMLElement[]) if (!keep.has(Number(node.dataset.entry))) { node.remove(); entries.delete(Number(node.dataset.entry)); }
    let added = false;
    for (const item of state.chat) {
      const html = view.entry(item, state.base);
      if (entries.get(item.key) === html) continue;
      const old = talk.querySelector(`[data-entry="${item.key}"]`);
      const box = document.createElement('template');
      box.innerHTML = html;
      if (old) old.replaceWith(box.content);
      else { talk.append(box.content); added = true; }
      entries.set(item.key, html);
    }
    if (added) talk.scrollTop = talk.scrollHeight;
  }
  /** late：顶栏和页签由动作来换 */
  function render(late = false) {
    put('map', view.map(state));
    put('views', view.views(state));
    put('source', view.source(state));
    put('detail', view.detail(state));
    const tasks = frame.querySelector<HTMLElement>('.pane.todo')!;
    const before = tasks.querySelectorAll('.results').length;
    put('todo', view.todo(state));
    put('log', view.log(state));
    put('composer', view.composer(state));
    if (!late) head();
    for (const pane of stage.querySelectorAll<HTMLElement>('[data-pane-id]')) pane.classList.toggle('on', pane.dataset.paneId === state.pane);
    chat();
    // 没有动作时直接翻到核对的结论；有动作时由动作来翻
    if (!late && !before && state.pane === 'todo' && tasks.querySelector('.results')) tasks.scrollTop = tasks.scrollHeight;
    if (state.pane === 'chat' && late) talk.scrollTop = talk.scrollHeight;
    front(state.front);
    frame.dataset.view = state.view;
    frame.dataset.sheet = String(state.sheet);
  }

  /* 走 */

  function stop() {
    motion?.finish(running, frame);
    running = undefined;
  }
  /** 状态换成 to，画出来，再补上过程。done 是动作走完以后，settled 是结果出来的那一刻 */
  function move(to: State, kind?: Motion, time = 0, done?: () => void, settled?: () => void) {
    const spot = to.open && kind === 'confirm' ? to.open : to.done;
    const label = kind === 'confirm' ? frame.querySelector('.item label.on') : null;
    const extra: Partial<Scene> = { spot, old: words.version(current(state).n), from: label?.getBoundingClientRect(), tag: kind === 'confirm' ? view.draftTag(to, spot!) : undefined };
    state = to;
    const moving = !!motion && !!kind && !calm.matches;
    render(moving);
    if (!moving) { settled?.(); return done?.(); }
    const tl = motion!.run(kind, { frame, state, phone: phone(), front, settle: () => { head(); settled?.(); }, checking: words.states.checking, ...extra }, time);
    running = tl;
    tl.eventCallback('onComplete', () => { stop(); render(); done?.(); });
    if (mode === 'playing' && !seen) tl.pause();
  }

  /* 播放条 */

  const bars = [...stage.querySelectorAll<HTMLElement>('[data-part]')];
  const lengths = parts.map((_, part) => beats.filter((item) => item.part === part).reduce((sum, { time }) => sum + time, 0));
  function progress(extra = 0) {
    const next = beats[beat + 1];
    // 正在按按钮、还没换状态时 extra 是正的，算在下一拍头上
    const now = beat < 0 ? 0 : extra > 0 && next ? next.part : beats[beat]!.part;
    const spent = beats.slice(0, beat + 1).filter(({ part }) => part === now).reduce((sum, { time }) => sum + time, extra);
    bars.forEach((bar, part) => {
      bar.style.setProperty('--done', String(part < now ? 1 : part > now ? 0 : Math.min(1, spent / lengths[part]!)));
      if (part === now && mode !== 'idle') bar.setAttribute('aria-current', 'step');
      else bar.removeAttribute('aria-current');
    });
  }
  /** 播放时按时间走进度 */
  const track = (tl: Line, spent: number) => tl.eventCallback('onUpdate', () => { if (mode === 'playing') progress(spent + tl.time()); });
  const toggle = find<HTMLButtonElement>('[data-tour=toggle]');
  function controls() {
    stage.dataset.mode = mode;
    const text = mode === 'playing' ? t.buttons.pause : mode === 'yours' ? t.buttons.resume : t.buttons.play;
    toggle.querySelector('span')!.textContent = text;
    toggle.setAttribute('aria-label', text);
    toggle.hidden = calm.matches || mode === 'done';
    find<HTMLButtonElement>('[data-tour=back]').disabled = beat < 0;
    find<HTMLButtonElement>('[data-tour=next]').disabled = mode !== 'yours' && beat >= beats.length - 1;
    find('.yours').hidden = mode !== 'yours';
    // 自动播放时不一句句打断读屏
    status.setAttribute('aria-live', mode === 'playing' ? 'off' : 'polite');
  }
  const caption = (text: string) => { if (line.textContent !== text) line.textContent = text; };
  const tell = () => { if (beat >= 0) caption(t.lines[beats[beat]!.line]); else caption(t.hands.ready); };

  /** 走下一拍。先做准备，按一下按钮，再换状态 */
  function step(i: number) {
    const item = beats[i]!;
    const auto = mode === 'playing';
    const go = () => {
      beat = i;
      // 核对还没完，先不说结果
      if (item.motion === 'confirm') caption(t.checking); else tell();
      move(play(state, i, clock()), item.motion, item.time - item.wait, () => {
        progress();
        if (!auto || mode !== 'playing') return;
        if (i + 1 < beats.length) step(i + 1);
        else { mode = 'done'; controls(); }
      }, tell);
      // beat 已经算上这一拍了，先减掉还没走的
      if (running && auto) track(running, item.wait - item.time);
      controls();
      if (!auto) progress();
    };
    if (!auto || !item.wait) return go();
    move(ready(state, i));
    const last = item.do.at(-1)!;
    const key = last.do === 'ask' ? `ask-${last.id}` : last.do === 'choose' ? `pick-${last.spot}-${last.pick}` : 'spot' in last ? `${last.do === 'draft' ? 'open' : last.do}-${last.spot}` : '';
    const target = key ? frame.querySelector(last.do === 'draft' ? '[data-entry]:last-child [data-do=open]' : `[data-key="${key}"]`) : null;
    const tl = motion!.press(target, item.wait);
    running = tl;
    track(tl, 0);
    tl.eventCallback('onComplete', () => { running = undefined; go(); });
    if (!seen) tl.pause();
  }

  function start(from: State, i: number) {
    stop();
    state = from;
    beat = i - 1;
    mode = 'playing';
    render();
    controls();
    step(i);
  }
  /** 停在第 i 拍以后 */
  function show(i: number) {
    stop();
    state = canonical(example, i, clock());
    beat = i;
    mode = i === beats.length - 1 ? 'done' : 'paused';
    render();
    controls();
    progress();
    tell();
    status.textContent = line.textContent;
  }
  /** 访客接手：停住，不重置 */
  function take() {
    if (mode === 'yours') return stop();
    stop();
    render();
    before = state;
    mode = 'yours';
    controls();
  }

  const load = async () => { if (!calm.matches) motion ??= await import('./motion').catch(() => undefined); };
  stage.addEventListener('click', async ({ target }) => {
    const button = (target as Element).closest<HTMLElement>('[data-tour], [data-part]');
    if (!button) return;
    const { tour, part } = button.dataset;
    if (!motion && !calm.matches) await load();
    if (part) {
      const i = parts[Number(part)]!;
      return motion && !calm.matches ? start(canonical(example, i - 1, clock()), i) : show(i);
    }
    if (tour === 'toggle') {
      if (mode === 'playing') { running?.pause(); mode = 'paused'; return controls(); }
      if (mode === 'yours') { stop(); const { state: from, next } = resume(before, state, beat); return start(from, next); }
      if (mode === 'paused' && running) { mode = 'playing'; controls(); running.play(); return; }
      return start(beat < 0 ? begin(example) : state, beat + 1);
    }
    if (tour === 'restart') {
      if (motion && !calm.matches) return start(begin(example), 0);
      return show(-1);
    }
    if (tour === 'back') return show(mode === 'yours' ? beat : beat - 1);
    if (tour === 'next') {
      stop();
      const from = mode === 'yours' ? resume(before, state, beat) : { state, next: beat + 1 };
      state = from.state;
      mode = 'paused';
      step(from.next);
      if (beat === beats.length - 1) { mode = 'done'; controls(); }
      status.textContent = line.textContent;
    }
  });

  /* 访客自己操作 */

  const focus = (selector: string) => frame.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  /** hint 和 spoken 等结果出来再说，不抢在动作前面 */
  function hand(action: Action, kind?: Motion, hint?: Hand | ((state: State) => Hand), target?: string, spoken?: () => string) {
    const to = act(state, action);
    if (to === state) return;
    if (kind === 'confirm') caption(t.checking);
    move(to, kind, 0, undefined, () => {
      if (hint) caption(t.hands[typeof hint === 'string' ? hint : hint(state)]);
      if (spoken) status.textContent = spoken();
    });
    if (target) focus(target);
    else if (document.activeElement === document.body) focus('.composer .ask');
  }
  function confirm(spot: Spot) {
    hand({ do: 'confirm', spot }, 'confirm', (now) => draftOf(now, spot)!.check!.verdict, '.verdict', () => find('.verdict').textContent!);
  }
  function ask(id: QuestionId) {
    const answer = () => state.chat.at(-1)!.answer;
    hand({ do: 'ask', id }, 'ask', () => (answer().gap === 'data' ? 'data' : answer().gap ? 'gap' : 'ask'), undefined, () => `${words.chat.ai}：${view.say(answer())}`);
  }
  const change = (field: 'have' | 'held', value: number) => hand({ do: 'set', field, value }, undefined, 'set');

  frame.addEventListener('click', ({ target }) => {
    const button = (target as Element).closest<HTMLElement>('button[data-do]');
    const own = mode === 'yours';
    // 播放中点哪里都算接手；点的那一下照样生效
    if (!own || button) take();
    if (!own) caption(t.hands.ready);
    if (!button) return;
    const { do: what, spot: at, id, pane, view: show, parts: path, thing, ask: question, n, field } = button.dataset;
    const spot = at as Spot;
    switch (what) {
      case 'ask': return ask(question as QuestionId);
      case 'pick': return hand({ do: 'pick', id: id as ThingId });
      case 'light': return hand({ do: 'light', parts: path!.split(' ') as PartId[], id: thing as ThingId });
      case 'open': case 'draft': return hand({ do: 'draft', spot }, 'draft', 'draft', '.item.open input');
      case 'retry': return hand({ do: 'retry', spot }, 'draft', 'draft', '.item.open input');
      case 'hold': return hand({ do: 'hold', spot }, undefined, 'hold', '.item.open input');
      case 'confirm': return confirm(spot);
      case 'adopt': return hand({ do: 'adopt', spot, time: clock() }, 'adopt', 'adopt', '.finished');
      case 'rollback': return hand({ do: 'rollback' }, undefined, 'rollback', '.tab.log');
      case 'send': return hand({ do: 'send', key: Number(n) }, undefined, 'send');
      case 'less': case 'plus': return change(field as 'have', Number(state.tables.stock[field as 'have']) + (what === 'less' ? -5 : 5));
      case 'reset': return hand({ do: 'reset' }, undefined, 'ready', '.detail input');
      case 'view': return hand({ do: 'view', view: show as State['view'] });
      case 'all': return hand({ do: 'all', on: !state.all });
      case 'shut': return hand({ do: 'sheet', on: false }, undefined, undefined, `[data-key="thing-${state.picked}"]`);
      case 'pane': return hand(pane === 'map' ? { do: 'front', on: true } : { do: 'pane', pane: pane as Pane });
    }
  });
  frame.addEventListener('change', ({ target }) => {
    const input = target as HTMLInputElement;
    if (mode !== 'yours') take();
    if (input.type === 'radio') { hand({ do: 'choose', spot: input.dataset.spot as Spot, pick: Number(input.value) as 0 | 1 }, undefined, 'draft'); return; }
    change(input.name as 'have', input.valueAsNumber);
    input.value = String(state.tables.stock[input.name as 'have']);
  });
  frame.addEventListener('keydown', (event) => { if (event.key === 'Escape' && (state.sheet || state.all)) { take(); hand(state.sheet ? { do: 'sheet', on: false } : { do: 'all', on: false }); } });
  // 播放时，还没有焦点的话，按一次 Tab 就到暂停
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || event.shiftKey || mode !== 'playing' || !seen || document.activeElement !== document.body) return;
    event.preventDefault();
    toggle.focus({ preventScroll: true });
  });

  // 「凭什么敢用」里的链接，直接跳到那一刻
  document.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLElement>('[data-moment]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    show(moments[link.dataset.moment as keyof typeof moments]);
    if (mode === 'done') { mode = 'paused'; controls(); }
    frame.scrollIntoView({ block: 'start' });
    (toggle.hidden ? find('[data-tour=next]') : toggle).focus({ preventScroll: true });
  });

  /* 进了视野才下载动画、开始播，离开就停 */

  new IntersectionObserver(([entry]) => { if (entry!.isIntersecting) void load(); }, { rootMargin: '600px 0px' }).observe(frame);
  new IntersectionObserver(async ([entry]) => {
    const { intersectionRatio, intersectionRect } = entry!;
    const enough = intersectionRatio > 0.55 || intersectionRect.height > innerHeight * 0.55;
    seen = seen ? intersectionRatio > 0.2 : enough;
    if (mode === 'playing') { if (seen) running?.play(); else running?.pause(); }
    if (mode !== 'idle' || !seen || calm.matches) return;
    await load();
    if (motion && mode === 'idle' && seen) start(begin(example), 0);
  }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.55, 0.6, 0.8] }).observe(frame);
  calm.addEventListener('change', () => { if (calm.matches && mode === 'playing') show(beat); else controls(); });

  render();
  controls();
}
