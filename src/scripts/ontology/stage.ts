/** 工作台的操作和播放，两个例子共用一个窗口。状态怎么变、画成什么、讲什么，都由各个例子给（cups.ts、bids.ts），
    这里只管点了什么、画哪里、焦点去哪、什么时候走，和两个例子之间怎么切 */
import { player as p, shell, style } from '#data/ontology-shell';
import { draftOf, current, type Action as CoreAction, type Kinds, type State } from '../../lib/ontology/core';
import type { Beat } from '../../lib/ontology/play';
import type { Line, Makers, Scene as Shot } from './motion';

type AnyState = State<Kinds>;
type AnyAction = CoreAction<Kinds> | { do: string; [more: string]: unknown };
/** 访客点了一下，要做什么。hint 是讲解里说哪句，focus 是焦点放哪，spoken 念给读屏 */
export interface Move { action: AnyAction; motion?: string; hint?: string | ((state: AnyState) => string); focus?: string; spoken?: (state: AnyState) => string }
/** 一个例子要给的东西 */
export interface Example {
  begin: () => AnyState;
  act: (state: AnyState, action: AnyAction) => AnyState;
  tour: {
    beats: Beat[]; parts: number[]; moments: Record<string, number>;
    play: (state: AnyState, i: number, time: string) => AnyState;
    ready: (state: AnyState, i: number) => AnyState;
    canonical: (i: number, time: string) => AnyState;
    resume: (before: AnyState, now: AnyState, i: number) => { state: AnyState; next: number };
  };
  words: { parts: string[]; checking: string; lines: Record<string, string>; hands: Record<string, string> };
  view: {
    map: (state: AnyState) => string; views: (state: AnyState) => string; source: (state: AnyState) => string; detail: (state: AnyState) => string;
    todo: (state: AnyState) => string; log: (state: AnyState) => string; composer: (state: AnyState) => string; top: (state: AnyState) => string;
    tabs: (state: AnyState, alone: boolean) => string; talk: (state: AnyState) => { key: string; html: string }[]; options: string;
    /** 刚问的那句，答的是什么 */
    say: (answer: AnyState['chat'][number]['answer']) => string;
    /** 刚确认的那一条，落到图上写什么 */
    draftTag: (state: AnyState, spot: string) => string;
  };
  /** 只有这个例子才有的按钮和输入框 */
  click: (data: DOMStringMap, state: AnyState) => Move | undefined;
  change: (input: HTMLInputElement, state: AnyState) => Move | undefined;
  /** 播放时要按的是哪个按钮；共用的几种不用写 */
  target?: (action: AnyAction, state: AnyState) => string | undefined;
  makers: () => Promise<Makers>;
}
export type ExampleId = keyof typeof p.scenes;

type Mode = 'idle' | 'playing' | 'paused' | 'yours' | 'done';
/** 各记各的进度：播到哪一拍、接手那一刻的状态 */
interface Session { example: Example; state: AnyState; before: AnyState; mode: Mode; beat: number; line: string; makers: Makers }

export function startStage(root: HTMLElement, first: Example, others: Record<Exclude<ExampleId, 'cups'>, () => Promise<Example>>) {
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const stage = find('.stage');
  const frame = find('.desk');
  const status = find('[role=status]');
  const talk = find('.talk');
  const line = find('[data-line]');
  const person = find<HTMLSelectElement>('.who select');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = () => getComputedStyle(find('.tab.map')).display !== 'none';
  const clock = () => new Date().toLocaleTimeString(style.clock, { hour: '2-digit', minute: '2-digit' });

  const open = (example: Example): Session => { const state = example.begin(); return { example, state, before: state, mode: 'idle', beat: -1, line: example.words.hands.ready!, makers: {} }; };
  const sessions: Partial<Record<ExampleId, Session>> = { cups: open(first) };
  let id: ExampleId = 'cups';
  /** 眼前的这个例子 */
  let s = sessions.cups!;
  let running: Line | undefined;
  let seen = false;
  let motion: typeof import('./motion') | undefined;
  const live = () => !!motion && !calm.matches;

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
    put('top', s.example.view.top(s.state));
    put('tabs', s.example.view.tabs(s.state, phone()));
  }
  const front = (map: boolean) => { frame.dataset.front = String(map); };
  const entries = new Map<string, string>();
  function chat() {
    const list = s.example.view.talk(s.state);
    const keep = new Set(list.map(({ key }) => key));
    for (const node of [...talk.children] as HTMLElement[]) if (!keep.has(node.dataset.entry!)) { node.remove(); entries.delete(node.dataset.entry!); }
    let added = false;
    for (const { key, html } of list) {
      const old = talk.querySelector<HTMLElement>(`[data-entry="${key}"]`);
      if (entries.get(key) === html) continue;
      const box = document.createElement('template');
      box.innerHTML = html;
      if (old) {
        const held = old.contains(document.activeElement) && (document.activeElement as HTMLElement).dataset.key;
        old.replaceWith(box.content);
        if (held) talk.querySelector<HTMLElement>(`[data-key="${held}"]`)?.focus({ preventScroll: true });
      } else { talk.append(box.content); added = true; }
      entries.set(key, html);
    }
    if (added) talk.scrollTop = talk.scrollHeight;
  }
  /** 身份换了，框闪一下 */
  function whoami() {
    if (person.value === s.state.who) return;
    person.value = s.state.who;
    const box = person.parentElement!;
    box.classList.remove('hit');
    void box.offsetWidth;
    box.classList.add('hit');
  }
  /** late：顶栏和页签由动作来换 */
  function render(late = false) {
    const { state, example: { view } } = s;
    put('map', view.map(state));
    put('views', view.views(state));
    put('source', view.source(state));
    put('detail', view.detail(state));
    const tasks = frame.querySelector<HTMLElement>('.pane.todo')!;
    const results = tasks.querySelectorAll('.results').length;
    put('todo', view.todo(state));
    put('log', view.log(state));
    put('composer', view.composer(state));
    if (!late) head();
    whoami();
    for (const pane of stage.querySelectorAll<HTMLElement>('[data-pane-id]')) pane.classList.toggle('on', pane.dataset.paneId === state.pane);
    chat();
    // 没有动作时直接翻到核对的结论；有动作时由动作来翻
    if (!late && !results && state.pane === 'todo' && tasks.querySelector('.results')) tasks.scrollTop = tasks.scrollHeight;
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
  function move(to: AnyState, kind?: string, time = 0, done?: () => void, settled?: () => void) {
    const spot = to.open && kind === 'confirm' ? to.open : to.done;
    const label = kind === 'confirm' ? frame.querySelector('.item label.on') : null;
    const extra: Partial<Shot> = { spot, old: shell.version(current(s.state).n), from: label?.getBoundingClientRect(), tag: kind === 'confirm' ? s.example.view.draftTag(to, spot!) : undefined };
    s.state = to;
    const moving = live() && !!kind;
    render(moving);
    if (!moving) { settled?.(); return done?.(); }
    const tl = motion!.run(kind, { frame, state: to, phone: phone(), front, settle: () => { head(); settled?.(); }, checking: shell.states.checking, ...extra }, s.makers, time);
    running = tl;
    tl.eventCallback('onComplete', () => { stop(); render(); done?.(); });
    if (s.mode === 'playing' && !seen) tl.pause();
  }

  /* 播放条 */

  const list = find('.controls ol');
  let bars = [...list.querySelectorAll<HTMLElement>('[data-part]')];
  function progress(extra = 0) {
    const { beats, parts } = s.example.tour;
    const next = beats[s.beat + 1];
    // 正在按按钮、还没换状态时 extra 是正的，算在下一拍头上
    const now = s.beat < 0 ? 0 : extra > 0 && next ? next.part : beats[s.beat]!.part;
    const spent = beats.slice(0, s.beat + 1).filter(({ part }) => part === now).reduce((sum, { time }) => sum + time, extra);
    const length = beats.slice(parts[now]).filter(({ part }) => part === now).reduce((sum, { time }) => sum + time, 0);
    bars.forEach((bar, part) => {
      bar.style.setProperty('--done', String(part < now ? 1 : part > now ? 0 : Math.min(1, spent / length)));
      if (part === now && s.mode !== 'idle') bar.setAttribute('aria-current', 'step');
      else bar.removeAttribute('aria-current');
    });
  }
  /** 播放时按时间走进度 */
  const track = (tl: Line, spent: number) => tl.eventCallback('onUpdate', () => { if (s.mode === 'playing') progress(spent + tl.time()); });
  const toggle = find<HTMLButtonElement>('[data-tour=toggle]');
  function controls() {
    const { mode, beat } = s;
    stage.dataset.mode = mode;
    const text = mode === 'playing' ? p.buttons.pause : mode === 'yours' ? p.buttons.resume : p.buttons.play;
    toggle.querySelector('span')!.textContent = text;
    toggle.setAttribute('aria-label', text);
    toggle.hidden = calm.matches || mode === 'done';
    find<HTMLButtonElement>('[data-tour=back]').disabled = beat < 0;
    find<HTMLButtonElement>('[data-tour=next]').disabled = mode !== 'yours' && beat >= s.example.tour.beats.length - 1;
    find('.yours').hidden = mode !== 'yours';
    // 水杯那个走完了，才请访客看下一个
    find('.onward').hidden = id !== 'cups' || mode !== 'done';
    // 自动播放时不一句句打断读屏
    status.setAttribute('aria-live', mode === 'playing' ? 'off' : 'polite');
  }
  const caption = (text: string) => { s.line = text; if (line.textContent !== text) line.textContent = text; };
  const tell = () => { const { tour, words } = s.example; caption(s.beat >= 0 ? words.lines[tour.beats[s.beat]!.line]! : words.hands.ready!); };

  /** 播放时要按下去的那个按钮 */
  function button(action: AnyAction) {
    const own = s.example.target?.(action, s.state);
    if (own) return frame.querySelector(own);
    const { spot, id: question, pick } = action as { spot?: string; id?: string; pick?: number };
    switch (action.do) {
      case 'ask': return frame.querySelector(`[data-key="ask-${question}"]`);
      case 'choose': return frame.querySelector(`[data-key="pick-${spot}-${pick}"]`);
      case 'draft': return frame.querySelector('[data-entry]:last-child [data-do=open]');
      default: return spot ? frame.querySelector(`[data-key="${action.do}-${spot}"]`) : null;
    }
  }
  /** 走下一拍。先做准备，按一下按钮，再换状态 */
  function step(i: number) {
    const { tour, words } = s.example;
    const item = tour.beats[i]!;
    const auto = s.mode === 'playing';
    const go = () => {
      s.beat = i;
      // 核对还没完，先不说结果
      if (item.motion === 'confirm') caption(words.checking); else tell();
      move(tour.play(s.state, i, clock()), item.motion, item.time - item.wait, () => {
        progress();
        if (!auto || s.mode !== 'playing') return;
        if (i + 1 < tour.beats.length) step(i + 1);
        else { s.mode = 'done'; controls(); }
      }, tell);
      // beat 已经算上这一拍了，先减掉还没走的
      if (running && auto) track(running, item.wait - item.time);
      controls();
      if (!auto) progress();
    };
    if (!auto || !item.wait) return go();
    move(tour.ready(s.state, i));
    const tl = motion!.press(button(item.do.at(-1)!), item.wait);
    running = tl;
    track(tl, 0);
    tl.eventCallback('onComplete', () => { running = undefined; go(); });
    if (!seen) tl.pause();
  }

  function start(from: AnyState, i: number) {
    stop();
    s.state = from;
    s.beat = i - 1;
    s.mode = 'playing';
    render();
    controls();
    // 要按的按钮还没按下，先说刚才那一拍
    tell();
    step(i);
  }
  /** 停在第 i 拍以后 */
  function show(i: number) {
    stop();
    s.state = s.example.tour.canonical(i, clock());
    s.beat = i;
    s.mode = i === s.example.tour.beats.length - 1 ? 'done' : 'paused';
    render();
    controls();
    progress();
    tell();
    status.textContent = line.textContent;
  }
  /** 访客接手：停住，不重置 */
  function take() {
    if (s.mode === 'yours') return stop();
    stop();
    render();
    s.before = s.state;
    s.mode = 'yours';
    controls();
  }
  const pause = () => { running?.pause(); s.mode = 'paused'; controls(); };

  const load = async () => {
    if (calm.matches) return;
    motion ??= await import('./motion').catch(() => undefined);
    const session = s;
    if (motion && !Object.keys(session.makers).length) session.makers = await session.example.makers().catch(() => ({}));
  };
  find('.player').addEventListener('click', async ({ target }) => {
    const pressed = (target as Element).closest<HTMLElement>('[data-tour], [data-part]');
    if (!pressed) return;
    const { tour: what, part } = pressed.dataset;
    if (what === 'other') return void swap('bids', true);
    if (!motion) await load();
    const { tour } = s.example;
    if (part) {
      const i = tour.parts[Number(part)]!;
      return live() ? start(tour.canonical(i - 1, clock()), i) : show(i);
    }
    if (what === 'toggle') {
      if (s.mode === 'playing') return pause();
      if (s.mode === 'yours') { stop(); const { state: from, next } = tour.resume(s.before, s.state, s.beat); return start(from, next); }
      if (s.mode === 'paused' && running) { s.mode = 'playing'; controls(); running.play(); return; }
      return s.beat < 0 ? start(s.example.begin(), 0) : start(s.state, s.beat + 1);
    }
    if (what === 'restart') return live() ? start(s.example.begin(), 0) : show(-1);
    if (what === 'back') return show(s.mode === 'yours' ? s.beat : s.beat - 1);
    if (what === 'next') {
      stop();
      const from = s.mode === 'yours' ? tour.resume(s.before, s.state, s.beat) : { state: s.state, next: s.beat + 1 };
      s.state = from.state;
      s.mode = 'paused';
      step(from.next);
      if (s.beat === tour.beats.length - 1) { s.mode = 'done'; controls(); }
      status.textContent = line.textContent;
    }
  });

  /* 两个例子之间切换：前一个停下，各记各的进度 */

  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-example]')];
  /** 段名换成这个例子的。照着现有的那一格复制，页面里的样式才跟得过来 */
  const cell = list.firstElementChild!.cloneNode(true) as HTMLElement;
  function parts() {
    list.replaceChildren(...s.example.words.parts.map((name, i) => {
      const item = cell.cloneNode(true) as HTMLElement;
      item.querySelector('span')!.textContent = name;
      item.querySelector('button')!.dataset.part = String(i);
      return item;
    }));
    bars = [...list.querySelectorAll<HTMLElement>('[data-part]')];
  }
  let wanted: ExampleId = id;
  /** go：没播过的，切过去就开始播 */
  async function swap(to: ExampleId, go: boolean) {
    wanted = to;
    if (to !== id) {
      if (!sessions[to]) {
        const tab = tabs.find(({ dataset }) => dataset.example === to)!;
        tab.setAttribute('aria-busy', 'true');
        const example = await others[to as 'bids']().catch(() => undefined);
        tab.removeAttribute('aria-busy');
        if (!example) return caption(p.failed);
        sessions[to] = open(example);
        // 等的时候又点了别的
        if (wanted !== to) return;
      }
      if (s.mode === 'playing') s.mode = 'paused';
      stop();
      id = to;
      s = sessions[to]!;
      shown.clear();
      entries.clear();
      talk.replaceChildren();
      person.innerHTML = s.example.view.options;
      person.value = s.state.who;
      frame.dataset.example = to;
      parts();
      render();
      talk.scrollTop = talk.scrollHeight;
      controls();
      progress();
      caption(s.line);
      for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.example === to));
      history.replaceState(history.state, '', to === 'bids' ? `#${p.hash}` : `${location.pathname}${location.search}`);
    }
    if (!go || s.mode !== 'idle' || calm.matches) return;
    await load();
    if (live() && s.mode === 'idle' && wanted === to) { seen = true; start(s.example.begin(), 0); }
  }
  for (const tab of tabs) tab.addEventListener('click', () => void swap(tab.dataset.example as ExampleId, true));
  const byAddress = async () => {
    if (location.hash !== `#${p.hash}`) return;
    frame.scrollIntoView({ block: 'start' });
    // 直接用网址打开的，先摆好，等访客点播放
    await swap('bids', false);
  };
  addEventListener('hashchange', byAddress);

  /* 访客自己操作 */

  const focus = (selector: string) => frame.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  /** hint 和 spoken 等结果出来再说，不抢在动作前面 */
  function hand({ action, motion: kind, hint, focus: target, spoken }: Move) {
    const to = s.example.act(s.state, action);
    if (to === s.state) return;
    const { checking, hands } = s.example.words;
    if (kind === 'confirm') caption(checking);
    move(to, kind, 0, undefined, () => {
      if (hint) caption(hands[typeof hint === 'string' ? hint : hint(s.state)]!);
      if (spoken) status.textContent = spoken(s.state);
    });
    if (target) focus(target);
    else if (document.activeElement === document.body) focus('.composer .ask');
  }
  const answer = (state: AnyState) => state.chat.at(-1)!.answer;
  /** 两个例子都有的按钮 */
  function common({ do: what, spot, id: thing, pane, view, parts: path, thing: on, ask }: DOMStringMap): Move | undefined {
    const { state } = s;
    switch (what) {
      case 'ask': return {
        action: { do: 'ask', id: ask! }, motion: 'ask',
        hint: (now) => { const { gap, denied, tier } = answer(now); return gap === 'data' ? 'data' : gap ? 'gap' : denied ? 'denied' : tier === 'never' ? 'never' : 'ask'; },
        spoken: (now) => `${shell.chat.ai}${style.colon}${s.example.view.say(answer(now))}`,
      };
      case 'pick': return { action: { do: 'pick', id: thing! } };
      case 'light': return { action: { do: 'light', parts: path!.split(' '), id: on! } };
      case 'open': case 'draft': return { action: { do: 'draft', spot: spot! }, motion: 'draft', hint: 'draft', focus: '.item.open fieldset input' };
      case 'retry': return { action: { do: 'retry', spot: spot! }, motion: 'draft', hint: 'draft', focus: '.item.open fieldset input' };
      case 'hold': return { action: { do: 'hold', spot: spot! }, hint: 'hold', focus: '.item.open fieldset input' };
      case 'confirm': return { action: { do: 'confirm', spot: spot! }, motion: 'confirm', hint: (now) => draftOf(now, spot!)!.check!.verdict, focus: '.verdict', spoken: () => find('.verdict').textContent! };
      case 'adopt': return { action: { do: 'adopt', spot: spot!, time: clock() }, motion: 'adopt', hint: 'adopt', focus: '.finished' };
      case 'rollback': return { action: { do: 'rollback' }, hint: 'rollback', focus: '.tab.log' };
      case 'proof': return { action: { do: 'proof', on: !state.proof } };
      case 'view': return { action: { do: 'view', view: view as 'map' } };
      case 'all': return { action: { do: 'all', on: !state.all } };
      case 'shut': return { action: { do: 'sheet', on: false }, focus: `[data-key="thing-${state.picked}"]` };
      case 'pane': return { action: pane === 'map' ? { do: 'front', on: true } : { do: 'pane', pane: pane as 'chat' } };
      default: return undefined;
    }
  }

  frame.addEventListener('click', ({ target }) => {
    const pressed = (target as Element).closest<HTMLElement>('button[data-do]');
    const own = s.mode === 'yours';
    // 播放中点哪里都算接手；点的那一下照样生效
    if (!own || pressed) take();
    if (!own) caption(s.example.words.hands.ready!);
    if (!pressed) return;
    // 记时间的动作，时间由这里给
    const todo = common(pressed.dataset) ?? s.example.click({ ...pressed.dataset, time: clock() }, s.state);
    if (todo) hand(todo);
  });
  frame.addEventListener('change', ({ target }) => {
    const input = target as HTMLInputElement;
    if (s.mode !== 'yours') take();
    if (target === person) return hand({ action: { do: 'who', who: person.value }, hint: 'who', focus: '.who select' });
    if (input.type === 'radio') return hand({ action: { do: 'choose', spot: input.dataset.spot!, pick: Number(input.value) as 0 | 1 }, hint: 'draft' });
    const todo = s.example.change(input, s.state);
    if (todo) hand(todo);
  });
  frame.addEventListener('keydown', (event) => { if (event.key === 'Escape' && (s.state.sheet || s.state.all)) { take(); hand({ action: s.state.sheet ? { do: 'sheet', on: false } : { do: 'all', on: false } }); } });
  // 播放时，还没有焦点的话，按一次 Tab 就到暂停
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || event.shiftKey || s.mode !== 'playing' || !seen || document.activeElement !== document.body) return;
    event.preventDefault();
    toggle.focus({ preventScroll: true });
  });

  // 「凭什么敢用」里的链接，直接跳到水杯那个例子的那一刻
  document.addEventListener('click', async (event) => {
    const link = (event.target as Element).closest<HTMLElement>('[data-moment]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    await swap('cups', false);
    show(s.example.tour.moments[link.dataset.moment!]!);
    frame.scrollIntoView({ block: 'start' });
    (toggle.hidden ? find('[data-tour=next]') : toggle).focus({ preventScroll: true });
  });

  /* 进了视野才下载动画、开始播，离开就停。只有水杯那个会自己开始 */

  new IntersectionObserver(([entry]) => { if (entry!.isIntersecting) void load(); }, { rootMargin: '600px 0px' }).observe(frame);
  new IntersectionObserver(async ([entry]) => {
    const { intersectionRatio, intersectionRect } = entry!;
    const enough = intersectionRatio > 0.55 || intersectionRect.height > innerHeight * 0.55;
    seen = seen ? intersectionRatio > 0.2 : enough;
    if (s.mode === 'playing') { if (seen) running?.play(); else running?.pause(); }
    if (wanted !== 'cups' || s.mode !== 'idle' || !seen || calm.matches || location.hash === `#${p.hash}`) return;
    await load();
    if (live() && wanted === 'cups' && s.mode === 'idle' && seen) start(s.example.begin(), 0);
  }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.55, 0.6, 0.8] }).observe(frame);
  calm.addEventListener('change', () => { if (calm.matches && s.mode === 'playing') show(s.beat); else controls(); });

  render();
  controls();
  void byAddress();
}
