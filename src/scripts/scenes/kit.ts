/** 讲解动画的共用动作：弹出、换表情、转头、抬手、推镜头。
    只动位移、缩放、旋转和透明度。每个动作都写明在第几秒，来回跳着看画面也不会错 */
import { gsap } from 'gsap';

export type Mood = 'smile' | 'grin' | 'ask' | 'flat' | 'sad' | 'tired' | 'cross';
type Vars = gsap.TweenVars;
/** 眉毛的 [转角, 高低]，左右对称 */
const brows: Record<Mood, [number, number]> = { smile: [0, 0], grin: [0, -2], ask: [-6, -4], flat: [0, 1], sad: [-16, -1], tired: [-13, 2], cross: [15, 4] };

export interface Scene {
  timeline: gsap.core.Timeline;
  /** 每一幕从第几秒开始，最后多一个结束时间 */
  marks: number[];
}

export class Kit {
  readonly tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out', duration: 0.5 } });
  constructor(private readonly root: SVGSVGElement) {
    // 每个部件都以自己的原点为轴。GSAP 默认按外框算，先把原点告诉它，它也就不用去量
    for (const part of root.querySelectorAll<SVGGElement>('g, path, ellipse, rect')) {
      const { e = 0, f = 0 } = part.transform.baseVal.consolidate()?.matrix ?? {};
      part.setAttribute('data-svg-origin', `${e} ${f}`);
    }
    // 画面里标了隐藏的，换成透明度为 0，倒回去时才会重新藏好
    gsap.set(root.querySelectorAll('[visibility="hidden"]'), { autoAlpha: 0, display: 'none' });
  }

  /** #名字 找部件，「名字 .类」找部件里面的零件 */
  all(target: string): SVGElement[] {
    const [name, ...rest] = target.split(' ');
    const part = this.root.querySelector<SVGElement>(`[data-p="${name}"]`);
    if (!part) throw new Error(`No part called ${name} in this scene`);
    return rest.length > 0 ? [...part.querySelectorAll<SVGElement>(rest.join(' '))] : [part];
  }
  private many = (targets: string | string[]) => [targets].flat().flatMap((target) => this.all(target));

  /** 看不见的部件同时设成 display: none，浏览器就不用算它，手机上明显更流畅 */
  to(targets: string | string[], vars: Vars, at: number) {
    const parts = this.many(targets);
    if (Number(vars.autoAlpha) > 0) this.tl.set(parts, { display: 'inline' }, at);
    this.tl.to(parts, vars, at);
    if (vars.autoAlpha === 0) this.tl.set(parts, { display: 'none' }, at + Number(vars.duration ?? 0.5));
    return this;
  }
  set(targets: string | string[], vars: Vars, at: number) {
    this.tl.set(this.many(targets), 'autoAlpha' in vars ? { ...vars, display: Number(vars.autoAlpha) > 0 ? 'inline' : 'none' } : vars, at);
    return this;
  }

  /** 开场的样子。放在 0 秒之后一点：0 秒留给静态画面，没开始放时看到的是它 */
  open(targets: string | string[], vars: Vars) { return this.set(targets, vars, 0.001); }

  /** 从小弹到原样 */
  pop(targets: string | string[], at: number, { scale = 1, from = 0.4, duration = 0.45, bounce = 1.7 } = {}) {
    this.tl.set(this.many(targets), { scale: scale * from, opacity: 0 }, at);
    this.to(targets, { autoAlpha: 1, duration: duration * 0.4, ease: 'none' }, at);
    return this.to(targets, { scale, duration, ease: `back.out(${bounce})` }, at);
  }
  hide(targets: string | string[], at: number, duration = 0.3) { return this.to(targets, { autoAlpha: 0, duration, ease: 'power1.in' }, at); }
  show(targets: string | string[], at: number, duration = 0.3) { return this.to(targets, { autoAlpha: 1, duration, ease: 'power1.out' }, at); }

  /** 换表情：嘴、眉毛、眼睛一起变 */
  mood(id: string, mood: Mood, at: number) {
    const [turn, drop] = brows[mood];
    this.set(`${id} [class^="m-"]`, { autoAlpha: 0 }, at).set(`${id} .m-${mood}`, { autoAlpha: 1 }, at);
    this.set(`${id} .ey`, { autoAlpha: mood === 'grin' ? 0 : 1 }, at).set(`${id} .eh`, { autoAlpha: mood === 'grin' ? 1 : 0 }, at);
    this.to(`${id} .bl`, { rotation: turn, y: drop, duration: 0.25 }, at).to(`${id} .br`, { rotation: -turn, y: drop, duration: 0.25 }, at);
    return this.to(`${id} .eb`, { scaleY: mood === 'tired' ? 0.55 : 1, duration: 0.2 }, at);
  }
  /** 机器人的眼睛：open 平常，happy 找到了，none 没找到 */
  eyes(id: string, look: 'open' | 'happy' | 'none', at: number) {
    return this.set(`${id} .ey`, { autoAlpha: look === 'open' ? 1 : 0 }, at).set(`${id} .eh`, { autoAlpha: look === 'happy' ? 1 : 0 }, at).set(`${id} .ef`, { autoAlpha: look === 'none' ? 1 : 0 }, at);
  }
  /** 转头看：脸在头上挪一点，头跟着偏 */
  look(id: string, x: number, y: number, at: number, duration = 0.4) {
    return this.to(`${id} .fc`, { x: x * 7, y: y * 5, duration, ease: 'power2.inOut' }, at).to(`${id} .hd`, { rotation: x * 5, x: x * 2, duration, ease: 'power2.inOut' }, at);
  }
  nod(id: string, at: number, times = 1) {
    for (let i = 0; i < times; i++) this.to(`${id} .hd`, { y: 6, duration: 0.14, ease: 'sine.in' }, at + i * 0.36).to(`${id} .hd`, { y: 0, duration: 0.2, ease: 'sine.out' }, at + i * 0.36 + 0.14);
    return this;
  }
  shake(id: string, at: number) {
    [1, -1, 0.7, 0].forEach((x, i) => this.to(`${id} .fc`, { x: x * 8, duration: 0.14, ease: 'sine.inOut' }, at + i * 0.14));
    return this;
  }
  /** 抬手：上臂、前臂的角度，写法见 Person.astro */
  arm(id: string, side: 'l' | 'r', upper: number, fore: number, at: number, duration = 0.45, ease = 'power2.inOut') {
    return this.to(`${id} .a${side}`, { rotation: upper, duration, ease }, at).to(`${id} .f${side}`, { rotation: fore, duration: duration * 1.15, ease }, at);
  }
  blink(id: string, times: number[]) {
    for (const at of times) this.to(`${id} .ey`, { scaleY: 0.1, duration: 0.07, ease: 'none' }, at).to(`${id} .ey`, { scaleY: 1, duration: 0.1, ease: 'none' }, at + 0.08);
    return this;
  }
  /** 走到 x：腿前后摆，身子一颠一颠。人要带 legs */
  walk(id: string, x: number, at: number, duration: number, { stride = 0.26, swing = 24, ease = 'none' } = {}) {
    const steps = Math.max(2, Math.round(duration / stride / 2) * 2);
    const beat = duration / steps;
    this.to(id, { x, duration, ease }, at);
    for (let i = 0; i < steps; i++) {
      const turn = i === steps - 1 ? 0 : i % 2 ? -swing : swing;
      this.to(`${id} .ll`, { rotation: turn, duration: beat, ease: 'sine.inOut' }, at + i * beat).to(`${id} .lr`, { rotation: -turn, duration: beat, ease: 'sine.inOut' }, at + i * beat);
      this.to(`${id} .bd`, { y: i % 2 ? 0 : -5, duration: beat, ease: 'sine.inOut' }, at + i * beat);
    }
    return this;
  }
  /** 数字牌翻一下：前一个压扁，后一个展开 */
  flip(from: string, to: string, at: number) {
    this.to(from, { scaleY: 0, duration: 0.13, ease: 'power1.in' }, at).set(from, { autoAlpha: 0 }, at + 0.13);
    return this.set(to, { scaleY: 0, autoAlpha: 1 }, at + 0.13).to(to, { scaleY: 1, duration: 0.24, ease: 'back.out(2)' }, at + 0.14);
  }
  /** 按下去：东西缩一下，手指点的地方荡开一圈 */
  tap(ring: string, x: number, y: number, at: number, button?: string) {
    if (button) this.to(button, { scale: 0.9, duration: 0.12, yoyo: true, repeat: 1 }, at);
    return this.set(ring, { x, y, scale: 0.5, autoAlpha: 1 }, at + 0.05).to(ring, { scale: 1.6, autoAlpha: 0, duration: 0.45 }, at + 0.06);
  }
  /** 左右抖几下 */
  jolt(target: string, at: number, times = 3, turn = 5) {
    for (let i = 0; i < times * 2; i++) this.to(target, { rotation: i % 2 ? -turn : turn, duration: 0.07, ease: 'sine.inOut' }, at + i * 0.07);
    return this.to(target, { rotation: 0, duration: 0.08 }, at + times * 0.14);
  }
  /** 从 from 到 to 一直轻轻起伏 */
  idle(target: string, from: number, to: number, { y = -1.6, period = 1.5 } = {}) {
    const repeat = Math.max(1, Math.floor((to - from) / period / 2) * 2 - 1);
    this.tl.to(this.all(target), { y, duration: period, ease: 'sine.inOut', yoyo: true, repeat }, from);
    return this;
  }
  /** 镜头对准 (x, y)，放大 zoom 倍；远处的墙和窗动得慢一些 */
  camera(x: number, y: number, zoom: number, at: number, duration = 0.9, ease = 'power2.inOut') {
    this.to('cam', { x: 360 - x * zoom, y: 250 - y * zoom, scale: zoom, duration, ease }, at);
    return this.to('cam .far', { x: (x - 360) * 0.22, duration, ease }, at);
  }
  drawer(id: string, n: number, open: boolean, at: number, duration = 0.32) {
    const top = [0, -176, -120, -64][n];
    if (open) this.set(`${id} .in${n}`, { autoAlpha: 1 }, at);
    // 往外拉：面板往下、变大一点，露出里面的隔页
    this.to(`${id} .dr${n}`, { y: open ? 20 - top * 0.05 : 0, scale: open ? 1.05 : 1, duration, ease: open ? 'back.out(1.4)' : 'power2.in' }, at);
    this.to(`${id} .in${n}`, { y: open ? 0 : 20, duration, ease: open ? 'power2.out' : 'power2.in' }, at);
    if (!open) this.set(`${id} .in${n}`, { autoAlpha: 0 }, at + duration);
    return this;
  }
}
