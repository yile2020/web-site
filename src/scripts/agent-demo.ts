/** 首页智能体演示的走法，快滚到时才由 AgentFlow.astro 加载。
    全部按 data/agent-demo.ts 写好的步骤走，不联网、不存储。
    首屏内容已经在 HTML 里，停在第一句话的「等你确认」 */
import { demoText as words, orders, refused, scenes, unchanged, waitingResult, type Draft, type LogEntry, type Scene, type Step } from '#data/agent-demo';

type Child = Node | string;
/** 建一个元素。文字都走文字节点，不拼 HTML */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...children: Child[]) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

// 下面几个的结构和 AgentFlow.astro 里的首屏一致，改的时候两边一起改
const sayLine = (text: string) => el('p', { className: 'demo-say' }, el('span', {}, words.says), text);
function stepItem({ kind, name, note, hold }: Step) {
  const icon = el('i', {}, kind);
  icon.ariaHidden = 'true';
  return el('li', { className: hold ? 'hold' : '' }, icon, el('p', {}, el('b', {}, name), el('small', {}, note)));
}
const logItem = ({ what, result, hold }: LogEntry) => el('li', {}, el('span', {}, words.user), what, el('b', { className: hold ? 'hold' : '' }, result));

/** 可以接住焦点的一块，焦点落上去时读屏念一遍 summary */
function card(className: string, title: string, summary: string, ...children: Child[]) {
  const node = el('div', { className, tabIndex: -1 }, el('b', {}, title), ...children);
  node.role = 'group';
  node.ariaLabel = `${title}${words.colon}${summary}`;
  return node;
}
const button = (text: string, className: string, onclick: () => void) => el('button', { type: 'button', className, onclick }, text);

/** Safari 没有 requestIdleCallback */
const whenIdle = (work: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(work, { timeout: 500 }) : setTimeout(work, 50));

export function startDemo(root: HTMLElement) {
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const talk = find('.demo-talk-log');
  const log = find('.demo-log');
  const changed = find('.demo-changed');
  const status = find('[role=status]');
  const picks = [...root.querySelectorAll<HTMLButtonElement>('.demo-pick button')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  /** 每次重新开始加一；走到一半发现对不上，说明已经换了一句，就停下 */
  let run = 0;

  const pause = () => new Promise((resolve) => setTimeout(resolve, calm.matches ? 0 : 650));
  function add<T extends HTMLElement>(parent: HTMLElement, node: T) {
    node.classList.add('demo-in');
    parent.append(node);
    return node;
  }
  /** 原来有焦点的按钮被换掉了，把焦点接到新出来的一块上；它不在画面里才滚动 */
  function moveFocus(node: HTMLElement) {
    node.focus({ preventScroll: true });
    node.scrollIntoView({ block: 'nearest' });
  }

  function showChanged(text: string, on: boolean) {
    changed.textContent = text;
    changed.classList.toggle('gray', !on);
  }
  const cell = (order: string, field: string) => find(`[data-order="${order}"] [data-field="${field}"]`);
  function resetTable() {
    for (const order of orders) {
      for (const field of ['quantity', 'state'] as const) cell(order.id, field).textContent = order[field];
      find(`[data-order="${order.id}"]`).classList.remove('changed');
    }
    root.querySelectorAll('.new').forEach((node) => node.classList.remove('new'));
    showChanged(unchanged, false);
  }

  function endingCard({ title, text }: { title: string; text: string }, { next }: Scene) {
    return card('demo-end', title, text, el('p', {}, text), button(next.label, 'demo-next', () => {
      moveFocus(picks.find((pick) => pick.dataset.scene === next.id)!);
      play(scenes.find(({ id }) => id === next.id)!);
    }));
  }

  /** 本人点了确认或先不做 */
  function decide(scene: Scene, draft: Draft, agreed: boolean) {
    find('.demo-ask').remove();
    log.lastElementChild!.remove();
    if (agreed) {
      const { order, field, value } = draft.change;
      const target = cell(order, field);
      target.textContent = value;
      target.classList.add('new');
      target.closest('tr')!.classList.add('changed');
      showChanged(words.changed, true);
    }
    add(log, logItem(agreed ? { what: draft.done, result: words.confirmed } : { what: draft.done, result: refused.result, hold: true }));
    moveFocus(add(talk, endingCard(agreed ? draft.ending : refused.ending, scene)));
  }

  function draftCard(scene: Scene, draft: Draft) {
    return card(
      'demo-ask',
      words.plan,
      draft.rows.map((row) => row.join(' ')).join(words.comma),
      el('dl', {}, ...draft.rows.map(([name, value]) => el('div', {}, el('dt', {}, name), el('dd', {}, value)))),
      el('p', { className: 'demo-buttons' },
        button(words.no, 'btn plain', () => decide(scene, draft, false)),
        button(words.yes, 'btn', () => decide(scene, draft, true))),
    );
  }

  function choiceCard(scene: Scene) {
    const choices = scene.choices!;
    const node = card('demo-ask demo-choices', words.choose, choices.map(({ label }) => label).join(words.semicolon), ...choices.map(({ label, step, draft }) =>
      button(label, '', () => {
        node.remove();
        talk.querySelector('ol')!.append(stepItem(step));
        add(log, logItem({ what: draft.waiting, result: waitingResult, hold: true }));
        moveFocus(add(talk, draftCard(scene, draft)));
      })));
    return node;
  }

  async function play(scene: Scene) {
    const id = ++run;
    picks.forEach((pick) => { pick.ariaPressed = String(pick.dataset.scene === scene.id); });
    resetTable();
    log.replaceChildren();
    status.textContent = '';
    const list = el('ol');
    talk.replaceChildren(sayLine(scene.say), list);

    for (const { log: entry, ...step } of scene.steps) {
      await pause();
      if (id !== run) return;
      add(list, stepItem(step));
      if (entry) add(log, logItem(entry));
    }
    if (scene.draft) add(log, logItem({ what: scene.draft.waiting, result: waitingResult, hold: true }));
    await pause();
    if (id !== run) return;
    // 这里不抢焦点：人可能已经去看别处了。读屏用一句话说走到了哪
    const { draft, ending } = scene;
    add(talk, draft ? draftCard(scene, draft) : ending ? endingCard(ending, scene) : choiceCard(scene));
    status.textContent = draft ? `${scene.steps.at(-1)!.name}${words.comma}${waitingResult}` : ending ? `${ending.title}${words.stop}${ending.text}` : scene.steps.at(-1)!.name;
  }

  /** 把会出现的每种画面都量一遍，按高的那种留好位置，切换和确认时下面的内容不动 */
  function reserve() {
    const talks: Node[][] = [];
    const logs: LogEntry[][] = [];
    for (const scene of scenes) {
      const entries = scene.steps.flatMap((step) => step.log ?? []);
      const screen = (last: Node, extra: Step[] = []) => talks.push([sayLine(scene.say), el('ol', {}, ...[...scene.steps, ...extra].map(stepItem)), last]);
      const drafts = scene.choices ?? (scene.draft ? [{ step: undefined, draft: scene.draft }] : []);
      if (scene.ending) screen(endingCard(scene.ending, scene));
      if (scene.choices) screen(choiceCard(scene));
      for (const { step, draft } of drafts) {
        for (const last of [draftCard(scene, draft), endingCard(draft.ending, scene), endingCard(refused.ending, scene)]) screen(last, step ? [step] : []);
        logs.push([...entries, { what: draft.waiting, result: waitingResult }], [...entries, { what: draft.done, result: refused.result }]);
      }
    }
    // 各画面并排放进看不见的一层，只排一次版
    const boxes = [[talk, talks], [log, logs.map((entries) => entries.map(logItem))]] as const;
    const probes = boxes.map(([box, screens]) => {
      const probe = el('div', { inert: true }, ...screens.map((nodes) => {
        const copy = box.cloneNode() as HTMLElement;
        copy.style.minHeight = '';
        copy.append(...nodes);
        return copy;
      }));
      probe.style.cssText = `position:absolute;visibility:hidden;contain:layout;width:${box.clientWidth}px`;
      return probe;
    });
    boxes.forEach(([box], i) => box.after(probes[i]!));
    const heights = probes.map((probe) => Math.max(...[...probe.children].map((copy) => (copy as HTMLElement).offsetHeight)));
    probes.forEach((probe) => probe.remove());
    boxes.forEach(([box], i) => { box.style.minHeight = `${heights[i]}px`; });
  }

  let width = 0;
  new ResizeObserver(() => {
    if (talk.clientWidth === width) return;
    width = talk.clientWidth;
    whenIdle(reserve); // 不在滚动的当口量
  }).observe(talk);

  // 连点两下时，第二下会落在刚换上来的内容上，不算数
  root.addEventListener('click', (event) => {
    if (event.detail > 1) event.stopPropagation();
  }, { capture: true });
  picks.forEach((pick) => pick.addEventListener('click', () => play(scenes.find(({ id }) => id === pick.dataset.scene)!)));
  // 首屏那张确认卡换成能点的，内容一样
  find('.demo-ask').replaceWith(draftCard(scenes[0], scenes[0].draft));
}
