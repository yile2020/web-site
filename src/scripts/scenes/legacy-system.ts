import { Kit, type Scene } from './kit';

const T = [0, 5.4, 11.4, 17.6, 23, 28.8, 35];

export default function legacySystem(root: SVGSVGElement): Scene {
  const k = new Kit(root);
  const [, two, three, four, five, six, end] = T;

  k.open(['bridge', 'cup', 'go0', 'go1', 'go2', 'new'], { autoAlpha: 0 }).open('old', { x: 360, y: 440 }).open(['tag', 'js'], { autoAlpha: 1 }).open('tag', { x: 324, y: 398 });
  k.open('lao', { x: 566, y: 466, scale: 1.12 }).open('lao .ar', { rotation: 6 }).open('lao .fr', { rotation: -8 }).open('js', { x: -60 });
  k.blink('lao', [0.9, 4.6, 7.4, 12.5, 15.2, 20.4, 30.6]).blink('js', [2.1, 13.2, 16.3, 24.4, 26.8, 31.5]);
  k.open('curtain', { autoAlpha: 1 }).hide('curtain', 0.05, 0.4).mood('lao', 'flat', 0.01);
  k.tl.to(k.all('old .fan'), { rotation: 360 * 14, duration: five, ease: 'none' }, 0.1);
  k.tl.to(k.all('old .body'), { rotation: 0.7, duration: 0.09, ease: 'sine.inOut', yoyo: true, repeat: 111 }, 0.2);

  // 一、老机器又抖又冒烟，有人想碰，被拦住
  const smoke = (x: number, y: number, at: number) => [0, 1, 2].forEach((i) => k.set(`puff${i}`, { x: x + i * 8, y, scale: 0.5 }, at + i * 0.45).show(`puff${i}`, at + i * 0.45, 0.15).to(`puff${i}`, { x: x + 20 + i * 14, y: y - 90, scale: 1.4, duration: 1.2, ease: 'power1.out' }, at + i * 0.45).hide(`puff${i}`, at + i * 0.45 + 0.8, 0.4));
  smoke(430, 230, 0.6);
  k.camera(360, 254, 1.08, 0.1, 5, 'sine.inOut').walk('js', 168, 0.6, 1.3).look('js', 1, 0, 0.6).arm('js', 'r', 96, 4, 2.1, 0.5).mood('js', 'ask', 2.1);
  k.look('lao', -1, 0, 1.6).mood('lao', 'cross', 2.4).arm('lao', 'l', 120, 34, 2.5, 0.25).arm('lao', 'r', 120, 34, 2.5, 0.25).pop('dont', 2.6);
  [0, 1, 2].forEach((i) => k.arm('lao', 'l', 134, 56, 2.85 + i * 0.36, 0.18).arm('lao', 'r', 134, 56, 2.85 + i * 0.36, 0.18).arm('lao', 'l', 116, 20, 3.03 + i * 0.36, 0.18).arm('lao', 'r', 116, 20, 3.03 + i * 0.36, 0.18));
  k.shake('lao', 2.9).arm('js', 'r', 6, -8, 3, 0.25).to('js', { x: 138, duration: 0.3 }, 3).mood('js', 'sad', 3.1).jolt('old', 3.2, 2, 1.4);
  smoke(430, 230, 3.4);

  // 二、一趟抄过去，一趟抄回来
  k.hide(['dont', 'js', 'tag'], two, 0.2).camera(360, 250, 1, two, 0.8).to('old', { x: 122, duration: 0.8, ease: 'power2.inOut' }, two).show('new', two + 0.4).arm('lao', 'l', 6, -8, two).arm('lao', 'r', 6, -8, two).mood('lao', 'flat', two + 0.2).walk('lao', 290, two + 0.1, 1);
  const carry = (from: number, to: number, at: number, time: number) => {
    k.arm('lao', 'l', 12, -46, at - 0.2, 0.15).arm('lao', 'r', 12, -46, at - 0.2, 0.15).set('paper', { x: from, y: 372 }, at - 0.15).pop('paper', at - 0.14, { duration: 0.2 });
    k.look('lao', to > from ? 1 : -1, 0.1, at - 0.1, 0.2).walk('lao', to, at, time, { stride: 0.17, swing: 30 }).to('paper', { x: to, duration: time, ease: 'none' }, at).hide('paper', at + time, 0.12);
  };
  k.pop('there', two + 1.3);
  carry(290, 440, two + 1.4, 0.9);
  k.hide('there', two + 2.4, 0.12).pop('again', two + 2.55);
  carry(440, 290, two + 2.7, 0.9);
  k.mood('lao', 'tired', two + 2.8).hide('again', two + 3.7, 0.12).pop('there', two + 3.85);
  carry(290, 440, two + 4, 0.85);
  k.hide('there', two + 4.95, 0.12).pop('again', two + 5.05).set('sweat', { x: 484, y: 246 }, two + 4.8).show('sweat', two + 4.9, 0.15).to('sweat', { y: 276, duration: 0.7, ease: 'power1.in' }, two + 5).arm('lao', 'l', 6, -8, two + 5).arm('lao', 'r', 6, -8, two + 5).to('lao .hd', { rotation: 9, y: 6, duration: 0.4 }, two + 5.1);

  // 三、技术员边问边画，再做一份备份，拿出来开一次
  k.hide(['again', 'sweat', 'new'], three, 0.2).to('lao .hd', { y: 0, duration: 0.2 }, three).walk('lao', 272, three + 0.1, 0.7).mood('lao', 'smile', three + 0.3).set('js', { x: 440 }, three + 0.2).show('js', three + 0.3).look('js', -1, 0, three + 0.3).mood('js', 'smile', three + 0.2).look('lao', 1, 0, three + 0.8);
  k.set(['lines', 'q1', 'q2', 'q3'], { autoAlpha: 0 }, three).pop('map', three + 0.8, { from: 0.7 }).mood('lao', 'ask', three + 1).arm('lao', 'l', 88, 6, three + 1).set('js', { x: 392, scale: 0.98 }, three + 0.25);
  ['q1', 'q2', 'q3'].forEach((id, i) => k.pop(id, three + 1 + i * 0.35).nod(i % 2 ? 'js' : 'lao', three + 1 + i * 0.35));
  k.show('lines', three + 1.75, 0.25).mood('lao', 'smile', three + 2.4).arm('lao', 'l', 6, -8, three + 2.4);
  k.hide('map', three + 2.9, 0.2).pop('safe', three + 3, { scale: 1.75 }).set('ghost', { x: 122, y: 440, scale: 1 }, three + 3).show('ghost', three + 3.05, 0.2).to('ghost', { x: 560, duration: 0.8, ease: 'power2.inOut' }, three + 3.3).to('ghost', { y: 250, scale: 0.6, duration: 0.45, ease: 'power2.out' }, three + 3.3).to('ghost', { y: 380, scale: 0.3, duration: 0.35, ease: 'power2.in' }, three + 3.75).hide('ghost', three + 4.05, 0.08);
  k.to('safe', { scaleY: 1.62, duration: 0.1, yoyo: true, repeat: 1 }, three + 4.1).pop('copy', three + 4.2).look('js', 1, 0, three + 3.6).look('lao', 1, 0, three + 3.6);
  k.hide('copy', three + 4.7, 0.15).set('ghost', { x: 560, y: 380, scale: 0.3 }, three + 4.7).set('boot', { autoAlpha: 0 }, three + 4.7).show('ghost', three + 4.75, 0.05).to('ghost', { y: 330, scale: 0.66, duration: 0.4, ease: 'back.out(1.5)' }, three + 4.75).show('boot', three + 5.2, 0.1).pop('tried', three + 5.3, { duration: 0.3 }).set('tried', { y: 160 }, three + 5.25).pop('fine', three + 5.45, { duration: 0.3 }).mood('js', 'grin', three + 5.4);

  // 四、桥搭好，单子自己走过去，老员工端着茶看
  k.hide(['ghost', 'safe', 'tried', 'fine', 'js'], four, 0.25).show('new', four + 0.1).set('bridge', { y: -60 }, four + 0.3).show('bridge', four + 0.35, 0.2).to('bridge', { y: 0, duration: 0.6, ease: 'bounce.out' }, four + 0.4).walk('lao', 360, four + 0.3, 0.6).to('lao', { scale: 1.02, duration: 0.5 }, four + 0.3);
  k.look('lao', -0.4, -0.8, four + 1).arm('lao', 'r', 10, 150, four + 1.2).set('cup', { x: 410, y: 314 }, four + 1.3).pop('cup', four + 1.4).mood('lao', 'grin', four + 1.7);
  /** 沿着桥面走：x 匀速，y 跟着桥的弧线 */
  const deck = (x: number) => { const t = (x - 196) / 328; return 2 * t * (1 - t) * 118 + (t * t + (1 - t) * (1 - t)) * 236 - 44; };
  [0, 1, 2].forEach((i) => {
    const at = four + 1.2 + i * 0.75, id = `go${i}`, points = 12, time = 2.5 / points;
    k.set(id, { x: 196, y: deck(196), scale: 0.6 }, at).show(id, at, 0.1).to(id, { scale: 1, duration: 0.2 }, at);
    for (let p = 1; p <= points; p++) {
      const x = 196 + (328 * p) / points, turn = p % 2 ? 26 : -26;
      k.to(id, { x, y: deck(x), duration: time, ease: 'none' }, at + (p - 1) * time).to(`${id} .ll`, { rotation: turn, duration: time, ease: 'sine.inOut' }, at + (p - 1) * time).to(`${id} .lr`, { rotation: -turn, duration: time, ease: 'sine.inOut' }, at + (p - 1) * time).to(`${id} .bd`, { y: p % 2 ? -4 : 0, duration: time, ease: 'sine.inOut' }, at + (p - 1) * time);
    }
    k.to(id, { y: 250, scale: 0.5, duration: 0.2, ease: 'power2.in' }, at + 2.5).hide(id, at + 2.62, 0.08).to('new', { scale: 1.03, duration: 0.1, yoyo: true, repeat: 1 }, at + 2.65);
  });
  k.look('lao', 0.6, -0.8, four + 2.6, 1.4);

  // 五、拆开看是一块块积木，先换边上，再换中间，稳的留着
  k.hide(['bridge', 'go0', 'go1', 'go2', 'new', 'lao', 'cup'], five, 0.25).to('old', { x: 360, duration: 0.6, ease: 'power2.inOut' }, five).set('blocks', { x: 360, y: 420 }, five).hide('old', five + 0.6, 0.2).show('blocks', five + 0.55, 0.2).camera(372, 280, 1.12, five + 0.2, 0.9);
  for (let n = 0; n < 9; n++) {
    const x = (n % 3) * 66 - 66, y = Math.floor(n / 3) * 62 - 172;
    k.to(`k${n}`, { x: x * 1.14, y: (y + 110) * 1.12 - 118, duration: 0.35, ease: 'back.out(1.6)' }, five + 0.9).to(`k${n}`, { x, y, duration: 0.3 }, five + 1.35);
  }
  k.set('js', { x: 600, y: 466, scale: 1.05 }, five + 0.4).show('js', five + 0.6).look('js', -1, 0, five + 0.6).mood('js', 'flat', five + 0.5);
  ([[2, 'edge', 1.7, 66, -172], [4, 'core', 3.2, 0, -110]] as const).forEach(([n, label, wait, x, y]) => {
    const at = five + wait;
    k.pop(label, at).arm('js', 'l', 104, 10, at + 0.1, 0.3).to(`k${n}`, { x: x + (n === 2 ? 90 : 0), y: y - (n === 2 ? 10 : 130), rotation: 14, duration: 0.4, ease: 'power2.out' }, at + 0.2).hide(`k${n}`, at + 0.5, 0.2);
    k.set(`fresh${n}`, { x: x + 130, y: y - 10, scale: 1.1 }, at + 0.6).show(`fresh${n}`, at + 0.62, 0.1).to(`fresh${n}`, { x, y, scale: 1, duration: 0.4, ease: 'power2.in' }, at + 0.7).jolt('blocks', at + 1.1, 1, 0.8).hide(label, at + 1.3, 0.12).arm('js', 'l', 6, -8, at + 1.1, 0.3);
  });
  k.pop('stay', five + 4.6).to(['k6', 'k7', 'k8'], { scale: 1.08, duration: 0.2, yoyo: true, repeat: 1 }, five + 4.8).mood('js', 'grin', five + 4.7).nod('js', five + 4.8);

  // 六、新旧出一样的单子；先试一次退回去，再慢慢关掉旧的
  k.hide(['blocks', 'stay', 'js'], six, 0.25).camera(360, 250, 1, six, 0.7).set('old', { x: 122, y: 440 }, six + 0.1).show(['old', 'new'], six + 0.2);
  [0, 1, 2].forEach((i) => {
    const at = six + 0.7 + i * 0.5, y = 146 + i * 74;
    k.set(`x${i}`, { x: 170, y: 300, scale: 0.4 }, at).show(`x${i}`, at, 0.08).to(`x${i}`, { x: 268, y, scale: 1, duration: 0.4 }, at);
    k.set(`y${i}`, { x: 550, y: 300, scale: 0.4 }, at).show(`y${i}`, at, 0.08).to(`y${i}`, { x: 452, y, scale: 1, duration: 0.4 }, at).pop(`same${i}`, at + 0.45, { scale: 0.9 });
  });
  k.pop('match', six + 2.2).hide(['x0', 'x1', 'x2', 'y0', 'y1', 'y2', 'same0', 'same1', 'same2', 'match'], six + 3, 0.2);
  k.set('js', { x: 358, y: 462, scale: 1 }, six + 2.9).show('js', six + 3.05).look('js', 0.3, 0.6, six + 3.1).mood('js', 'flat', six + 3).arm('js', 'r', -26, 72, six + 3.2, 0.25);
  /** 手一直握着拉杆 */
  const pull = (to: 1 | -1, at: number, duration: number) => k.to('lever .arm', { rotation: 24 * to, duration, ease: 'power2.inOut' }, at).arm('js', 'r', to > 0 ? 43 : -26, to > 0 ? 2 : 72, at, duration);
  k.set('lever .arm', { rotation: -24 }, six + 3).pop('lever', six + 3.1);
  pull(1, six + 3.5, 0.35).show('off', six + 3.7, 0.25);
  pull(-1, six + 4.2, 0.35).hide('off', six + 4.35, 0.2).look('js', -1, 0, six + 4.3).mood('js', 'smile', six + 4.5).pop('undo', six + 4.4).to('undo', { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1 }, six + 4.8);
  pull(1, six + 5.1, 0.45).look('js', 1, 0, six + 5.3).mood('js', 'grin', six + 5.6).show('off', six + 5.3, 0.6).hide(['old .lamp', 'old .glow'], six + 5.3, 0.4).to('new', { scale: 1.05, duration: 0.2, yoyo: true, repeat: 1 }, six + 5.6);
  k.tl.to({}, { duration: 0.01 }, end - 0.01);
  return { timeline: k.tl, marks: T };
}
