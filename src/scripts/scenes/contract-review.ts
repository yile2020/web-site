import { fit } from '#data/scenes/contract-review';
import { Kit, type Scene } from './kit';

const T = [0, 5.2, 11.4, 17, 23, 29, 34.6];

export default function contractReview(root: SVGSVGElement): Scene {
  const k = new Kit(root);
  const [, two, three, four, five, six, end] = T;
  const left = Array.from({ length: 8 }, (_, i) => `s0${i}`);
  const right = Array.from({ length: 7 }, (_, i) => `s1${i}`);

  k.open(['bot', 'list', 'ok1', 'ok2', 'pin', 'mine'], { autoAlpha: 0 }).open('clock', { autoAlpha: 1 });
  k.idle('rev .bd', 0, end).idle('lao .bd', three + 1.3, four);
  k.blink('rev', [0.9, 2.2, 6.2, 12.4, 15.8, 29.8, 32.6]).blink('lao', [12.9, 15.3]);
  k.open('curtain', { autoAlpha: 1 }).hide('curtain', 0.05, 0.4);

  // 一、合同越堆越高，钟转得飞快，眼睛睁不开
  k.camera(470, 246, 1.12, 0.1, 5, 'sine.inOut');
  k.to('clock .min', { rotation: 360 * 5, duration: 5, ease: 'power1.in' }, 0.2).to('clock .hour', { rotation: 150, duration: 5, ease: 'power1.in' }, 0.2);
  [...left.map((id, i) => [id, i, 0] as const), ...right.map((id, i) => [id, i, 1] as const)].forEach(([id, i, side]) => {
    const at = 0.4 + i * 0.5 + side * 0.25;
    k.set(id, { y: 440 - i * 35 - 200, rotation: side ? 8 : -8 }, at).show(id, at, 0.1).to(id, { y: 440 - i * 35, rotation: 0, duration: 0.32, ease: 'power2.in' }, at);
    if (i % 2 === 0) k.look('rev', side ? 0.9 : -0.9, 0.3 - i * 0.08, at + 0.15, 0.22);
  });
  k.mood('rev', 'flat', 1).mood('rev', 'tired', 2.65).to('rev .hd', { rotation: 9, y: 7, duration: 0.8 }, 4.2).to('rev .eb', { scaleY: 0.25, duration: 0.5 }, 4.1);

  // 二、一眼扫过去，少了一条没发现；盖了章才知道
  k.hide([...left, ...right, 'clock'], two, 0.25).camera(345, 248, 1.12, two, 0.8).to('rev .hd', { y: 0, duration: 0.3 }, two).mood('rev', 'flat', two + 0.2);
  k.set('page', { y: 300, rotation: -5 }, two + 0.2).show('page', two + 0.25, 0.2).to('page', { y: 248, rotation: 0, duration: 0.5, ease: 'back.out(1.4)' }, two + 0.25);
  k.set('sweep', { y: -90 }, two + 0.8).show('sweep', two + 0.8, 0.15).to('sweep', { y: 104, duration: 1.3, ease: 'sine.inOut' }, two + 0.9).hide('sweep', two + 2.1, 0.2);
  k.look('rev', -1, -0.5, two + 0.7).look('rev', -1, 0.6, two + 0.95, 1.2).nod('rev', two + 2.2);
  k.set('seal', { scale: 2.4 }, two + 2.6).show('seal', two + 2.6, 0.08).to('seal', { scale: 1, duration: 0.2, ease: 'power3.in' }, two + 2.6).jolt('page', two + 2.8, 1, 1).mood('rev', 'smile', two + 2.5);
  k.show('gap', two + 3.6, 0.3).to('gap', { opacity: 0.45, duration: 0.25, yoyo: true, repeat: 5, ease: 'sine.inOut' }, two + 3.9).pop('where', two + 4.1);
  k.look('rev', -1, 0, two + 3.7, 0.25).mood('rev', 'sad', two + 4.2).arm('rev', 'l', 150, 62, two + 4.3).arm('rev', 'r', 150, 62, two + 4.3).shake('rev', two + 5);

  // 三、老师傅说一条，清单上写一条
  k.hide(['page', 'where'], three).arm('rev', 'l', 6, -8, three).arm('rev', 'r', 6, -8, three).camera(664, 246, 1.1, three, 0.9).mood('rev', 'ask', three + 0.3).look('rev', 1, -0.2, three + 0.3);
  k.set('lao', { x: 1010 }, three).show('lao', three, 0.05).walk('lao', 860, three + 0.1, 1).look('lao', -1, 0, three);
  k.set('list', { x: 672, y: 182 }, three + 0.8).set(['listin .row1', 'listin .row2', 'listin .row3'], { autoAlpha: 0 }, three).pop('list', three + 1.1, { from: 0.6 });
  [1, 2, 3].forEach((n, i) => {
    const at = three + 1.8 + i * 1.1;
    k.mood('lao', 'ask', at).nod('lao', at).arm('lao', 'l', 74 + i * 6, 40, at, 0.3).mood('lao', 'smile', at + 0.5).arm('lao', 'l', 20, 10, at + 0.6, 0.3);
    k.set(`listin .row${n}`, { x: 70 }, at).show(`listin .row${n}`, at + 0.15, 0.15).to(`listin .row${n}`, { x: 0, duration: 0.4, ease: 'back.out(1.6)' }, at + 0.15).nod('rev', at + 0.4);
  });
  k.mood('rev', 'smile', three + 2.4);

  // 四、机器人拿放大镜，一条条对着找
  k.hide('lao', four + 0.2).camera(20, 250, 1, four, 0.9).to('list', { x: 232, y: 160, duration: 0.8, ease: 'power2.inOut' }, four);
  k.set('page', { x: -180, y: 248 }, four).show('page', four + 0.2).set(['gap', 'seal'], { autoAlpha: 0 }, four).set('bot', { x: 54, y: 300 }, four + 0.2).show('bot', four + 0.3, 0.3).to('bot', { y: 402, duration: 0.7, ease: 'power3.out' }, four + 0.3).idle('bot .bd', four + 1, end, { y: -5, period: 1.1 });
  k.set('lens', { x: -60, y: 330, scale: 0.6 }, four + 0.8).show('lens', four + 0.8, 0.2);
  ([[1, 160, 'clause5', 120], [2, 302, 'clause9', 74]] as const).forEach(([n, y, clause, lift], i) => {
    const at = four + 1 + i * 1.75;
    k.look('bot', 1, -0.6, at, 0.25).show(`listin .hi${n}`, at, 0.15).look('bot', -1, -0.4 + i * 0.5, at + 0.35, 0.25).arm('bot', 'l', lift, 8, at + 0.3, 0.35);
    k.to('lens', { x: -274, y, scale: 1, duration: 0.45, ease: 'power2.inOut' }, at + 0.3).to('lens', { x: -120, duration: 0.55, ease: 'sine.inOut' }, at + 0.75);
    k.show(`page .hi${n}`, at + 0.8, 0.3).pop(clause, at + 1.1).pop(`ok${n}`, at + 1.3, { scale: 0.66 }).eyes('bot', 'happy', at + 1.2).eyes('bot', 'open', at + 1.6).hide(`listin .hi${n}`, at + 1.6, 0.15);
  });
  k.show('listin .hi3', four + 4.5, 0.15).look('bot', 1, -0.3, four + 4.5, 0.25).look('bot', -1, 0, four + 4.8, 0.25);
  k.to('lens', { x: -274, y: 232, duration: 0.4, ease: 'power2.inOut' }, four + 4.6).to('lens', { x: -110, duration: 0.5, ease: 'sine.inOut' }, four + 5).to('lens', { x: -200, duration: 0.4, ease: 'sine.inOut' }, four + 5.5);

  // 五、缺的贴黄条；两版叠起来，改过的那行自己跳出来
  k.eyes('bot', 'none', five).show('gap', five).shake('bot', five + 0.1).hide('lens', five + 0.3).arm('bot', 'l', 18, -20, five + 0.3).arm('bot', 'r', 112, 12, five + 0.4, 0.3);
  k.set('pin', { x: 30, y: 160, scale: 0.7, rotation: 20 }, five + 0.4).show('pin', five + 0.45, 0.12).to('pin', { x: fit.pin, y: 72, rotation: 0, scale: 1.15, duration: 0.4, ease: 'power2.in' }, five + 0.5).to('pin', { scale: 1, duration: 0.3, ease: 'back.out(3)' }, five + 0.9).jolt('list', five + 0.9, 1, 1).look('bot', 1, -0.3, five + 0.5);
  k.camera(1030, 250, 1.06, five + 2, 0.9).show(['v1', 'v2'], five + 2, 0.1);
  k.to('v1', { x: 986, duration: 0.8, ease: 'power2.inOut' }, five + 3.1).to('v2', { x: 1016, y: 270, duration: 0.8, ease: 'power2.inOut' }, five + 3.1);
  k.show('v2 .mark', five + 4, 0.2).to('v2 .diff', { scale: 1.28, duration: 0.5, ease: 'back.out(2)' }, five + 4.1).pop('edited', five + 4.6);

  // 六、AI 不下结论，人问过律师，自己拿章
  k.hide(['v1', 'v2', 'edited'], six + 0.4).hide(['page', 'clause5', 'clause9'], six).camera(420, 250, 1, six, 0.9).set('list', { x: 206, y: 186 }, six).set('bot', { x: 690 }, six).eyes('bot', 'open', six).arm('bot', 'r', 18, -20, six).look('bot', -0.9, -0.2, six + 0.3);
  k.look('rev', -1, -0.2, six).mood('rev', 'flat', six).look('rev', 0.3, 0, six + 1.2);
  k.arm('rev', 'r', 128, 58, six + 1.2, 0.4).show('phone', six + 1.45, 0.15).pop('lawyer', six + 1.6).mood('rev', 'ask', six + 1.6).nod('rev', six + 2, 2).mood('rev', 'smile', six + 2.7);
  k.hide(['phone', 'lawyer'], six + 2.8, 0.2).arm('rev', 'r', 40, 56, six + 2.8).set('stamp', { y: 330 }, six + 3.1).show('stamp', six + 3.1, 0.15).to('stamp', { y: 292, duration: 0.35, ease: 'back.out(2)' }, six + 3.1);
  k.look('rev', 0, 0, six + 3.2).pop('mine', six + 3.5).nod('rev', six + 3.6).look('bot', -1, 0.1, six + 3.6).nod('bot', six + 4).eyes('bot', 'happy', six + 4);
  k.tl.to({}, { duration: 0.01 }, end - 0.01);
  return { timeline: k.tl, marks: T };
}
