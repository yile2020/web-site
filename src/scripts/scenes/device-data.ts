import { Kit, type Scene } from './kit';

const T = [0, 5.8, 12, 17.4, 22.6, 29.2, 35];

export default function deviceData(root: SVGSVGElement): Scene {
  const k = new Kit(root);
  const [, two, three, four, five, six, end] = T;
  /** 机器开着时微微抖，表针晃 */
  const run = (id: string, from: number, to: number) => k.idle(`${id} .body`, from, to, { y: -1.4, period: 0.16 }).tl.to(k.all(`${id} .needle`), { rotation: 14, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: Math.max(1, Math.floor((to - from) / 1.4) * 2 - 1) }, from);
  const go = (x: number, at: number, duration: number) => k.walk('xun', x, at, duration).to('book', { x: x + 6, duration, ease: 'none' }, at);

  k.open(['strip', 'eye', 'look', 'zhu'], { autoAlpha: 0 }).open(['m2', 'm3', 'xun', 'book'], { autoAlpha: 1 }).open('xun', { x: -60 }).open('book', { x: -54, y: 366 });
  run('m1', 0.1, five); run('m2', 0.1, two + 1.2); run('m3', 0.1, three);
  k.blink('xun', [0.9, 3, 4.9, 10.8]).blink('zhu', [13.3, 15.6, 19.2, 21.7, 30.4, 33.6]);
  k.open('curtain', { autoAlpha: 1 }).hide('curtain', 0.05, 0.4);

  // 一、拿着本子，一台台走过去抄
  k.camera(210, 256, 1.12, 0.01, 0.01).camera(480, 256, 1.12, 2.7, 1.5, 'sine.inOut');
  const write = (at: number) => { for (let i = 0; i < 3; i++) k.arm('xun', 'r', 20, -52, at + i * 0.24, 0.12).arm('xun', 'r', 6, -38, at + 0.12 + i * 0.24, 0.12); };
  go(252, 0.2, 1);
  k.look('xun', -1, -0.8, 1.2, 0.25).pop('temp', 1.3).look('xun', 0, 0.9, 1.9, 0.25);
  write(1.95);
  k.look('xun', 1, 0, 2.7, 0.2);
  go(532, 2.8, 1.2);
  k.mood('xun', 'tired', 3.6).look('xun', -1, -0.8, 4, 0.25).pop('press', 4.1).look('xun', 0, 0.9, 4.7, 0.25);
  write(4.75);

  // 二、夜里中间那台停了，早上来才发现
  k.hide(['temp', 'press'], two).look('xun', 1, 0, two, 0.2).to(['xun', 'book'], { x: '+=420', duration: 0.6, ease: 'power2.in' }, two).hide(['xun', 'book'], two + 0.55, 0.05).camera(402, 254, 1.1, two + 0.1, 1);
  k.show('night', two + 0.4, 0.6).set('moon', { x: 300, y: 150 }, two + 0.6).show('moon', two + 0.7).to('moon', { x: 560, y: 84, duration: 2.6, ease: 'none' }, two + 0.7);
  k.to('m2 .lamp', { opacity: 0.2, duration: 0.09, yoyo: true, repeat: 5 }, two + 1.1).hide('m2 .lamp', two + 1.7, 0.1).show('m2 .dead', two + 1.75, 0.1).to('m2 .needle', { rotation: -118, duration: 0.9, ease: 'bounce.out' }, two + 1.5).jolt('m2 .body', two + 1.4, 2, 1);
  k.hide('moon', two + 3.2).hide('night', two + 3.2, 0.7).set('xun', { x: 700 }, two + 3.4).set('book', { x: 706 }, two + 3.4).show(['xun', 'book'], two + 3.5, 0.05).mood('xun', 'smile', two + 3.4).look('xun', -1, 0, two + 3.5);
  go(560, two + 3.6, 0.8);
  k.mood('xun', 'ask', two + 4.4).look('xun', -1, -0.3, two + 4.4, 0.2).jolt('xun .hd', two + 4.45, 1, 5).pop('long', two + 4.7).to('book', { y: 380, duration: 0.2 }, two + 4.5).to('m2 .dead', { opacity: 0.3, duration: 0.25, yoyo: true, repeat: 5 }, two + 4.2);

  // 三、一个小盒子贴到第一台旁边，手伸过去又收回来
  k.hide(['long', 'xun', 'book'], three, 0.25).hide(['m2', 'm3'], three + 0.3, 0.4).camera(250, 268, 1.24, three, 1).set('zhu', { x: 420 }, three + 0.3).show('zhu', three + 0.5).look('zhu', -1, 0, three + 0.6).pop('try', three + 0.8);
  k.set('eye', { x: 290, y: 186 }, three + 1).pop('eye', three + 1.1).to('eye', { x: 238, y: 262, duration: 0.6, ease: 'power2.in' }, three + 1.4).jolt('m1 .body', three + 2, 1, 0.8).hide('try', three + 1.9, 0.2);
  k.to('pupil', { x: -13, y: -16, duration: 0.3 }, three + 2.2).to('pupil', { x: -1, duration: 0.25 }, three + 2.7).to('pupil', { x: -13, y: -4, duration: 0.25 }, three + 3);
  k.set('reach', { scale: 0 }, three + 3).show('reach', three + 3.05, 0.05).to('reach', { scale: 1, duration: 0.45, ease: 'power2.out' }, three + 3.1).look('zhu', -1, 0.5, three + 3.2).mood('zhu', 'ask', three + 3.2).pop('look', three + 3.6).to('reach', { scale: 0, duration: 0.25, ease: 'power3.in' }, three + 3.75).hide('reach', three + 4, 0.01).to('pupil', { x: -13, y: -16, duration: 0.25 }, three + 4);
  k.mood('zhu', 'smile', three + 4.2).nod('zhu', three + 4.3, 2);

  // 四、表针一动，纸带上的线跟着往前走
  k.camera(368, 250, 1, four, 0.9).to('zhu', { x: 654, duration: 0.7, ease: 'power2.inOut' }, four).set('wave', { x: -330 }, four).set('strip', { scaleX: 0 }, four + 0.3).show('strip', four + 0.4, 0.05).to('strip', { scaleX: 1, duration: 0.7, ease: 'power2.out' }, four + 0.4).to('wave', { x: 260, duration: 4.4, ease: 'none' }, four + 0.6);
  k.look('zhu', -1, 0, four + 0.7).mood('zhu', 'grin', four + 2.4).nod('zhu', four + 2.5).to('pupil', { x: -4, duration: 0.3, yoyo: true, repeat: 7, ease: 'sine.inOut' }, four + 0.8);

  // 五、网线断了先存着，接上再按顺序补
  k.hide(['strip', 'zhu', 'look'], five, 0.25).camera(368, 250, 1, five, 0.8).show('net', five + 0.2).set(['seg1', 'seg2', 'seg3', 'lost'], { autoAlpha: 0 }, five);
  run('m1', five, six);
  const flow = (i: number, at: number) => k.set(`dot${i}`, { x: 276, y: 262 }, at).show(`dot${i}`, at, 0.05).to(`dot${i}`, { x: 466, duration: 0.6, ease: 'none' }, at).hide(`dot${i}`, at + 0.56, 0.05);
  flow(0, five + 0.6); flow(1, five + 0.9); flow(2, five + 1.2);
  k.show('seg1', five + 1.1, 0.3);
  k.hide('join', five + 1.9, 0.01).to('wire1', { y: 14, duration: 0.25 }, five + 1.9).to('plug1', { y: 276, duration: 0.25 }, five + 1.9).to('wire2', { y: -10, duration: 0.25 }, five + 1.9).to('plug2', { y: 252, duration: 0.25 }, five + 1.9).pop('cut', five + 2, { scale: 0.8 }).pop('off', five + 2.1).show('lost', five + 2.4, 0.4);
  for (let i = 0; i < 5; i++) k.set(`bit${i}`, { x: 238, y: 296 }, five + 2.5 + i * 0.25).show(`bit${i}`, five + 2.5 + i * 0.25, 0.05).to(`bit${i}`, { x: 226 + i * 25, y: 332, duration: 0.3, ease: 'back.out(1.6)' }, five + 2.5 + i * 0.25);
  k.hide(['cut', 'off'], five + 4.1, 0.15).to(['wire1', 'wire2'], { y: 0, duration: 0.2, ease: 'power3.in' }, five + 4.1).to(['plug1', 'plug2'], { y: 262, duration: 0.2, ease: 'power3.in' }, five + 4.1).show('join', five + 4.3, 0.05).pop('on', five + 4.4);
  for (let i = 0; i < 5; i++) k.to(`bit${i}`, { x: 280, y: 262, duration: 0.2 }, five + 4.4 + i * 0.16).to(`bit${i}`, { x: 466, duration: 0.45, ease: 'none' }, five + 4.6 + i * 0.16).hide(`bit${i}`, five + 5.02 + i * 0.16, 0.05);
  k.show('seg2', five + 5.3, 0.5).to('seg2', { stroke: '#00897e', duration: 0.4 }, five + 5.8).hide('lost', five + 5.8, 0.1).show('seg3', five + 5.9, 0.3);
  flow(3, five + 5.7);

  // 六、表针进了橙色那一段，手机响，人走过去看
  k.hide(['net', 'on', 'bit0', 'bit1', 'bit2', 'bit3', 'bit4'], six, 0.25).camera(360, 252, 1, six, 0.8).set('zhu', { x: 440 }, six).show('zhu', six + 0.2).mood('zhu', 'smile', six).look('zhu', 0.6, 0.3, six + 0.3);
  k.to('m1 .needle', { rotation: 58, duration: 0.8, ease: 'power2.inOut' }, six + 0.5).to('m1 .body', { y: -3, duration: 0.07, yoyo: true, repeat: 19 }, six + 1).to('pupil', { scale: 1.3, x: -13, duration: 0.2 }, six + 1);
  k.pop('cell', six + 1.3, { scale: 1.05 }).jolt('cell', six + 1.6, 4, 4).mood('zhu', 'ask', six + 1.6).look('zhu', 1, 0, six + 1.5).look('zhu', -1, 0, six + 2.4).mood('zhu', 'flat', six + 2.5);
  k.walk('zhu', 326, six + 2.6, 0.9).arm('zhu', 'l', 84, 10, six + 3.4).to('m1 .needle', { rotation: 6, duration: 0.8, ease: 'power2.inOut' }, six + 3.9).to('pupil', { scale: 1, duration: 0.2 }, six + 4.2).pop('fine', six + 4.5).mood('zhu', 'smile', six + 4.6).nod('zhu', six + 4.7);
  k.tl.to({}, { duration: 0.01 }, end - 0.01);
  return { timeline: k.tl, marks: T };
}
