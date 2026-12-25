/** 工作台里的动作：答案沿哪条线找到、数字从哪里拿来、说明落到哪里、哪一题变差了。
    画面先直接变成结果，这里只补上过程；停在一半时把时间线走到头，就是结果。每个动作 0.2 到 0.8 秒 */
import { gsap } from 'gsap';
import type { State } from '../../lib/ontology/desk';
import type { Motion } from '../../lib/ontology/tour';
import type { Spot } from '../../lib/ontology/rules';

export interface Scene {
  frame: HTMLElement;
  state: State;
  /** 手机上地图和对话分开看，切到哪一边 */
  phone: boolean;
  front: (map: boolean) => void;
  /** 顶栏和页签先留着旧的，动作走到这里才换 */
  settle: () => void;
  /** 确认时：选中的那句话在哪里、落到图上写什么 */
  from?: DOMRect;
  tag?: string;
  spot?: Spot;
  /** 换上以前的版本号 */
  old?: string;
  checking: string;
}
type Timeline = gsap.core.Timeline;
const find = (root: Element, selector: string) => root.querySelector<HTMLElement>(selector);
const every = (root: Element, selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];
const clear = (frame: Element) => every(frame, '.fly').forEach((node) => node.remove());

/** 一张小条从一处飞到另一处，坐标都相对窗口，页面滚动时不会偏 */
function fly(tl: Timeline, frame: HTMLElement, text: string, from: DOMRect, to: DOMRect, at: number, kind = '', time = 0.52) {
  const box = frame.getBoundingClientRect();
  const node = document.createElement('span');
  node.className = `fly ${kind}`;
  node.textContent = text;
  node.setAttribute('aria-hidden', 'true');
  frame.append(node);
  const center = (rect: DOMRect) => ({ x: rect.left - box.left + rect.width / 2, y: rect.top - box.top + rect.height / 2 });
  tl.set(node, { xPercent: -50, yPercent: -50, autoAlpha: 0, ...center(from) }, 0)
    .to(node, { autoAlpha: 1, duration: 0.12 }, at)
    .to(node, { ...center(to), duration: time, ease: 'power2.inOut' }, at + 0.08);
  return node;
}

function asked(tl: Timeline, { frame, state, phone, front, settle }: Scene) {
  const item = find(frame, `[data-entry="${state.chat.at(-1)!.key}"]`)!;
  const { answer } = state.chat.at(-1)!;
  const reply = [...find(item, '.reply')!.children] as HTMLElement[];
  const text = find(item, '.text-line')!;
  const sums = every(item, '.sum > *');
  const rest = reply.filter((node) => node !== text && !node.matches('.sum'));
  tl.from(find(item, '.you'), { opacity: 0, y: 8, duration: 0.25 }, 0).set([text, ...sums, ...rest], { opacity: 0 }, 0);
  if (phone) tl.call(front, [true], 0.12);
  // 沿着图一段段走
  let at = phone ? 0.25 : 0.3;
  const marks = new Map(sums.filter((node) => node.dataset.from).map((node) => [node.dataset.from!, node]));
  const waiting = new Set(sums);
  let landed = at;
  for (const id of answer.path) {
    const line = find(frame, `[data-id="${id}"].edge i, [data-id="${id}-stem"] i`);
    const node = find(frame, `.thing[data-id="${id}"]`) ?? find(frame, `[data-spot="${id}"] .spot`);
    if (line) { tl.from(line, { scaleX: line.offsetWidth > 6 ? 0 : 1, scaleY: line.offsetWidth > 6 ? 1 : 0, duration: 0.2, ease: 'power1.inOut' }, at); at += 0.13; }
    if (!node) continue;
    tl.from(node, { borderColor: '#c9d8db', boxShadow: '0 0 0 1px rgba(0,175,160,0)', duration: 0.18 }, at);
    at += 0.07;
    for (const [from, mark] of marks) {
      if (!from.startsWith(`${id}.`)) continue;
      const field = find(frame, `[data-field="${from}"]`);
      const value = field && (find(field, 'b') ?? field);
      if (!value) continue;
      tl.fromTo(field, { backgroundColor: 'rgba(0,175,160,0)' }, { backgroundColor: 'rgba(0,175,160,.18)', duration: 0.18, repeat: 1, yoyo: true, repeatDelay: 0.3, clearProps: 'backgroundColor' }, at);
      if (!phone) {
        const node = fly(tl, frame, find(mark, 'b')!.textContent!, value.getBoundingClientRect(), find(mark, 'b')!.getBoundingClientRect(), at + 0.12, mark.classList.contains('odd') ? 'odd' : '');
        tl.to(mark, { opacity: 1, duration: 0.15 }, at + 0.65).to(node, { autoAlpha: 0, duration: 0.12 }, at + 0.7);
        waiting.delete(mark);
        landed = at + 0.7;
      }
      at += 0.2;
    }
  }
  // 停在缺说明的那个字段上
  const gap = find(frame, '.row.odd');
  if (gap) {
    // 走到这里以前，不先露出来
    const odd = every(frame, '.row.odd, .detail tr.odd');
    odd.forEach((node) => node.classList.remove('odd'));
    tl.call(() => odd.forEach((node) => node.classList.add('odd')), [], at + 0.1);
    tl.fromTo(gap, { backgroundColor: 'rgba(253,240,210,0)', boxShadow: 'inset 0 0 0 1px rgba(212,154,42,0)' }, { backgroundColor: 'rgba(253,240,210,1)', boxShadow: 'inset 0 0 0 1px rgba(212,154,42,1)', duration: 0.3, clearProps: 'all' }, at + 0.1);
    at += 0.4;
  }
  if (phone) { at += 0.05; tl.call(front, [false], at); }
  at = Math.max(at, landed);
  if (waiting.size) { tl.to([...waiting], { opacity: 1, duration: 0.2, stagger: 0.1 }, at); at += 0.1 * waiting.size; }
  // 回答一句句出来
  text.innerHTML = text.innerHTML.replace(/[^，。；：]+[，。；：]?/g, '<span>$&</span>');
  const parts = every(text, 'span');
  tl.set(text, { opacity: 1 }, at).from(parts, { opacity: 0, duration: 0.18, stagger: 0.06 }, at);
  at += parts.length * 0.06 + 0.1;
  tl.call(settle, [], at).to(rest, { opacity: 1, duration: 0.25, stagger: 0.07 }, at);
}

function confirmed(tl: Timeline, { frame, state, phone, front, settle, from, tag, spot, checking }: Scene) {
  const status = find(frame, '[data-status]')!;
  tl.call(() => { status.className = 'state checking'; status.textContent = checking; }, [], 0);
  const check = state.drafts.find((draft) => draft.spot === spot)!.check!;
  const bad = check.verdict === 'worse';
  const slot = find(frame, `.tag-slot[data-spot="${spot}"]`)!;
  const stem = find(frame, `[data-id="${spot}-stem"]`)!;
  const rows = every(frame, '.results tbody tr');
  const end = [find(frame, '.verdict'), find(frame, '.pane.todo .foot')];
  tl.set(rows, { opacity: 0.12 }, 0).set(end, { opacity: 0 }, 0);
  if (phone) tl.call(front, [true], 0);
  // 说明从右边落到它该在的位置，线再连上
  const to = slot.getBoundingClientRect();
  if (bad) tl.call(() => stem.classList.replace('none', 'draft'), [], 0.8).from(stem, { scaleY: 0, transformOrigin: '50% 0', duration: 0.3, clearProps: 'transform' }, 0.8);
  const note = from && fly(tl, frame, tag!, phone ? new DOMRect(from.left, to.top + 150, from.width, from.height) : from, to, 0, '', 0.7);
  if (!bad) {
    tl.set([slot, stem], { opacity: 0 }, 0).set(slot, { opacity: 1 }, 0.78);
    if (note) tl.to(note, { autoAlpha: 0, duration: 0.1 }, 0.8);
    tl.set(stem, { opacity: 1 }, 0.8).from(stem, { scaleY: 0, transformOrigin: '50% 0', duration: 0.3, ease: 'power2.out' }, 0.8);
  }
  let at = phone ? 1.15 : 0.95;
  if (phone) tl.call(front, [false], at);
  if (phone && note) tl.set(note, { autoAlpha: 0 }, at);
  // 题目一行行过，变差的那行停一下、变红
  rows.forEach((row) => {
    if (row.classList.contains('lost')) {
      const back = getComputedStyle(row).backgroundColor;
      const cell = row.lastElementChild!;
      tl.set(row, { backgroundColor: 'rgba(251,233,229,0)' }, 0).to(row, { opacity: 1, duration: 0.15 }, at)
        .fromTo(cell, { color: '#0a2540' }, { color: '#a8321f', duration: 0.3, clearProps: 'color' }, at + 0.3)
        .to(row, { backgroundColor: back, duration: 0.3, clearProps: 'backgroundColor' }, at + 0.3);
      if (note) tl.call(() => note.classList.add('bad'), [], at + 0.4);
      at += 1.15;
    } else {
      tl.to(row, { opacity: 1, duration: 0.15 }, at);
      at += bad ? 0.09 : 0.06;
    }
  });
  at += 0.1;
  if (bad && note) {
    if (phone) { tl.call(front, [true], at).set(note, { autoAlpha: 1 }, at); at += 0.25; }
    const back = (find(frame, '.picked-line') ?? slot).getBoundingClientRect();
    const box = frame.getBoundingClientRect();
    tl.call(() => stem.classList.replace('draft', 'none'), [], at);
    tl.to(note, { x: phone ? box.width / 2 : back.left - box.left + back.width / 2, y: phone ? box.height : back.top - box.top + back.height / 2, duration: 0.7, ease: 'power2.inOut' }, at).to(note, { autoAlpha: 0, duration: 0.15 }, at + 0.6);
    at += 0.75;
    if (phone) tl.call(front, [false], at);
  }
  tl.call(settle, [], at).fromTo(end, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.08, clearProps: 'transform' }, at);
  tl.call(() => { const pane = find(frame, '.pane.todo')!; pane.scrollTo({ top: pane.scrollHeight, behavior: 'smooth' }); }, [], at);
}

const makers: Record<Motion, (tl: Timeline, scene: Scene) => void> = {
  tables(tl, { frame }) {
    tl.from(every(frame, '.sheet'), { opacity: 0, y: 14, duration: 0.45, stagger: 0.16 }, 0).set(every(frame, '.pairs li'), { opacity: 0 }, 0)
      .fromTo(every(frame, '.sheet :is(.same, .odd)'), { backgroundColor: 'rgba(255,255,255,0)' }, { backgroundColor: 'rgba(255,255,255,0)', duration: 0.1 }, 0);
  },
  same(tl, { frame }) {
    const cups = every(frame, '.sheet .same');
    const pairs = every(frame, '.pairs li');
    tl.set(every(frame, '.sheet :is(.same, .odd)'), { clearProps: 'backgroundColor' }, 0)
      .from(cups, { backgroundColor: 'rgba(220,241,238,0)', duration: 0.35, stagger: 0.2 }, 0.05).fromTo(pairs[0]!, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 }, 0.45)
      .from(every(frame, '.sheet .odd'), { backgroundColor: 'rgba(253,240,210,0)', duration: 0.35 }, 0.95).fromTo(pairs[1]!, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 }, 1.05);
  },
  build(tl, { frame, phone }) {
    // 三张表各变成图上的两样东西，再把线连起来
    const width = find(frame, '.canvas')!.offsetWidth;
    const height = find(frame, '.canvas')!.offsetHeight;
    const column: Record<string, number> = { order: 0, client: 0, product: 1, stock: 1, buy: 2, maker: 2 };
    const box = find(frame, '.canvas')!.getBoundingClientRect();
    every(frame, '.thing').forEach((node, i) => {
      const rect = node.getBoundingClientRect();
      const c = column[node.dataset.id!]!;
      const target = phone ? [0.5, (c + 0.5) / 3] : [(c + 0.5) / 3, 0.42];
      tl.from(node, { x: box.left + width * target[0]! - rect.left - rect.width / 2, y: box.top + height * target[1]! - rect.top - rect.height / 2, opacity: 0, duration: 0.7, ease: 'power2.inOut' }, i * 0.05);
    });
    every(frame, '.edge:not(.stem)').forEach((node, i) => {
      const flat = node.offsetWidth > 6;
      tl.from(node, { scaleX: flat ? 0 : 1, scaleY: flat ? 1 : 0, transformOrigin: '0 0', duration: 0.3 }, 0.8 + i * 0.05);
    });
    tl.from(every(frame, '.aside'), { opacity: 0, duration: 0.3, stagger: 0.04 }, 0.95);
  },
  ask: asked,
  draft(tl, { frame, settle }) {
    tl.from(find(frame, '.item.open'), { opacity: 0, y: 10, duration: 0.35 }, 0).call(settle, [], 0);
  },
  choose(tl, { frame, settle }) {
    tl.call(settle, [], 0).from(find(frame, '.item label.on'), { backgroundColor: '#fff', borderColor: '#cddcdf', duration: 0.25 }, 0);
  },
  confirm: confirmed,
  adopt(tl, { frame, settle, old, spot, phone, front }) {
    settle();
    const flip = find(frame, '.flip')!;
    const was = document.createElement('span');
    was.textContent = old ?? '';
    was.className = 'was';
    was.setAttribute('aria-hidden', 'true');
    flip.append(was);
    tl.from(flip.firstElementChild, { yPercent: 110, duration: 0.45, ease: 'power2.inOut' }, 0.1).to(was, { yPercent: -110, duration: 0.45, ease: 'power2.inOut' }, 0.1);
    const finished = find(frame, '.finished');
    if (finished) tl.from(finished, { opacity: 0, y: 8, duration: 0.3 }, 0.15);
    if (phone) tl.call(front, [true], 0.35);
    tl.from(find(frame, `[data-spot="${spot}"] .spot`), { backgroundColor: '#fff', duration: 0.5 }, phone ? 0.45 : 0.1);
    const count = find(frame, '.count');
    if (count) tl.from(count, { opacity: 0, duration: 0.3 }, 0.2);
  },
  end(tl, { frame }) {
    tl.from(every(frame, '.composer .ask'), { opacity: 0.35, duration: 0.3, stagger: 0.07 }, 0);
  },
};

/** 按这个动作搭一条时间线；time 是至少要停多久 */
export function run(motion: Motion, scene: Scene, time = 0) {
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
  makers[motion](tl, scene);
  if (tl.duration() < time) tl.set({}, {}, time);
  return tl;
}
/** 按下按钮：先等一会儿，再看得出按了一下 */
export function press(button: Element | null, wait: number) {
  const tl = gsap.timeline();
  if (button) tl.call(() => button.classList.add('pressed'), [], Math.max(0, wait - 0.22)).call(() => button.classList.remove('pressed'), [], wait);
  else tl.set({}, {}, wait);
  return tl;
}
/** 走到头，收拾干净 */
export function finish(tl: Timeline | undefined, frame: Element) {
  tl?.eventCallback('onComplete', null).progress(1, false).kill();
  clear(frame);
  every(frame, '.was').forEach((node) => node.remove());
}
export type Line = Timeline;
