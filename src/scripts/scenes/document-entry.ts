import { fit } from '#data/scenes/document-entry';
import { Kit, type Scene } from './kit';

const T = [0, 5.4, 12, 18, 23.4, 27.8, 34];

export default function documentEntry(root: SVGSVGElement): Scene {
  const k = new Kit(root);
  const [, two, three, four, five, six, end] = T;

  k.open(['bot', 'clean', 'pin'], { autoAlpha: 0 }).open('pile', { autoAlpha: 1 });
  k.open(['p1', 'p2', 'p3', 'p4', 'p5'], { autoAlpha: 0 }).open(['zero', 'folder'], { autoAlpha: 0 });
  k.open('bot', { x: -10 }).open('bot .ar', { rotation: 18 }).open('bot .fr', { rotation: -20 }).open('clean', { x: 186 });
  k.idle('clerk .bd', 0, end).idle('shi .bd', two, three);
  k.blink('clerk', [1.2, 3.1, 6.4, 24.5, 29.4, 32.8]).blink('shi', [10.9]);
  k.open('curtain', { autoAlpha: 1 }).hide('curtain', 0.05, 0.4);

  // 一、单子越堆越高，照着一张张敲
  k.camera(460, 242, 1.16, 0.1, 5.2, 'sine.inOut');
  const piled = [[-5, 366, 282], [6, 380, 250], [-4, 358, 218], [7, 376, 186], [-6, 362, 154]];
  piled.forEach(([turn, x, y], i) => {
    const at = 0.4 + i * 0.72;
    k.set(`p${i + 1}`, { x: x - 30, y: y - 210, rotation: turn * 4 }, at).show(`p${i + 1}`, at, 0.12).to(`p${i + 1}`, { x, y, rotation: turn, duration: 0.45, ease: 'power2.in' }, at);
    k.to('stand', { y: 4, duration: 0.07, yoyo: true, repeat: 1 }, at + 0.45).look('clerk', -1, i % 2 ? -0.3 : 0.2, at + 0.3, 0.25).look('clerk', 0.1, 0.6, at + 0.62, 0.2);
  });
  for (let at = 0.5; at < 4.6; at += 0.36) k.arm('clerk', 'l', 26, 34, at, 0.16).arm('clerk', 'r', 14, 46, at, 0.16).arm('clerk', 'l', 14, 46, at + 0.18, 0.16).arm('clerk', 'r', 26, 34, at + 0.18, 0.16);
  k.mood('clerk', 'flat', 1.4).mood('clerk', 'tired', 3).pop('sweat', 3.4).to('sweat', { y: 214, duration: 1, ease: 'power1.in' }, 3.8).hide('sweat', 4.5);

  // 二、多敲了一个 0，仓库搬出一大堆
  k.camera(500, 220, 1.32, two, 0.8).hide('pile', two, 0.3).pop('typing', two + 0.3, { from: 0.7 }).look('clerk', -1, -0.1, two + 0.3);
  k.to('caret', { opacity: 0, duration: 0.01, repeat: 5, repeatDelay: 0.24, yoyo: true }, two + 0.6);
  k.pop('zero', two + 1.3, { from: 1.6, duration: 0.25 }).to('caret', { x: fit.after, duration: 0.05 }, two + 1.3).jolt('typing', two + 1.35, 1, 1.2).mood('clerk', 'smile', two + 1.7).nod('clerk', two + 1.8);
  k.show('depot', two + 2.1, 0.1).camera(1030, 250, 1.06, two + 2.4, 1).hide('typing', two + 2.8);
  for (let i = 1; i <= 8; i++) {
    const at = two + 2.6 + i * 0.26;
    k.open(`box${i}`, { autoAlpha: 0 }).pop(`box${i}`, at, { from: 0.6, duration: 0.3, bounce: 1.2 });
  }
  k.look('shi', -1, 0.3, two + 2.6).arm('shi', 'l', 78, 18, two + 2.7).mood('shi', 'ask', two + 4.6).look('shi', -0.8, -0.4, two + 4.5);
  k.arm('shi', 'l', 150, -30, two + 4.8).pop('many', two + 4.9).jolt('shi .hd', two + 5, 1, 4);

  // 三、机器人一行一行抄，原件上同一行亮起来
  k.hide('depot', three + 0.3).set('pile', { autoAlpha: 1 }, three).camera(20, 250, 1, three, 0.9).mood('clerk', 'flat', three);
  k.set('bot', { y: 300 }, three + 0.3).show('bot', three + 0.35, 0.3).to('bot', { y: 402, duration: 0.7, ease: 'power3.out' }, three + 0.35).idle('bot .bd', three + 1.1, end, { y: -5, period: 1.1 });
  k.to('p5', { x: -190, y: 176, rotation: 0, scale: 1.5, duration: 0.7 }, three + 0.8).hide('p5', three + 1.4, 0.12).set('orig', { scale: 0.85 }, three + 1.35).show('orig', three + 1.36, 0.15).to('orig', { scale: 1, duration: 0.3, ease: 'back.out(2)' }, three + 1.36);
  ['p4', 'p3', 'p2', 'p1'].forEach((id, i) => k.to(id, { x: -190, y: 176, rotation: 0, scale: 1.4, duration: 0.55, ease: 'power2.inOut' }, three + 1.1 + i * 0.2).hide(id, three + 1.55 + i * 0.2, 0.1));
  k.set(['clean .row1', 'clean .row2', 'clean .row3'], { autoAlpha: 0 }, three).pop('clean', three + 1.6, { from: 0.7 });
  [1, 2, 3].forEach((n, i) => {
    const at = three + 2.3 + i * 1.1;
    k.show(`orig .hi${n}`, at, 0.15).look('bot', -1, -0.8 + i * 0.3, at, 0.25).arm('bot', 'l', 118 - i * 14, 8, at, 0.3);
    k.look('bot', 1, -0.8 + i * 0.3, at + 0.5, 0.25).arm('bot', 'r', 118 - i * 14, 8, at + 0.45, 0.3);
    k.set(`clean .row${n}`, { x: -26 }, at).show(`clean .row${n}`, at + 0.6, 0.18).to(`clean .row${n}`, { x: 0, duration: 0.3 }, at + 0.6).hide(`orig .hi${n}`, at + 1, 0.15);
    k.arm('bot', 'l', 18, -20, at + 0.6, 0.3);
  });

  // 四、和老账本一行行对，第三行停住
  k.hide('pile', four).hide('orig', four).to('orig', { x: -290, duration: 0.35, ease: 'power2.in' }, four).set('book', { x: -290 }, four).show('book', four + 0.3).to('book', { x: -190, duration: 0.45, ease: 'back.out(1.4)' }, four + 0.3).arm('bot', 'r', 18, -20, four);
  k.look('bot', -1, -0.4, four + 0.4);
  [1, 2, 3].forEach((n, i) => {
    const at = four + 1 + i * 0.95;
    k.set(`link${n}`, { scaleX: 0 }, at).show(`link${n}`, at, 0.05).to(`link${n}`, { scaleX: 1, duration: 0.35, ease: 'power1.inOut' }, at).look('bot', 0.9, -0.8 + i * 0.2, at + 0.1, 0.3);
    k.pop(n < 3 ? `ok${n}` : 'odd', at + 0.4, { scale: n < 3 ? 0.75 : 0.85 }).look('bot', -0.9, -0.8 + i * 0.2, at + 0.6, 0.25);
  });
  k.show(['book .hi3', 'clean .hi3'], four + 3.4).eyes('bot', 'none', four + 3.4).look('bot', 0.9, -0.2, four + 3.6).shake('bot', four + 3.9);

  // 五、贴黄条，推近了看
  k.hide(['link1', 'link2', 'link3', 'ok1', 'ok2', 'odd'], five).camera(200, 232, 1.3, five, 0.8).eyes('bot', 'open', five + 0.6).arm('bot', 'r', 104, 14, five + 0.5, 0.35);
  k.set('pin', { x: 150, y: 300 }, five + 0.5).set('pin', { rotation: 30, scale: 0.7 }, five + 0.5).show('pin', five + 0.55, 0.15).to('pin', { x: 316, y: 268, rotation: 0, scale: 1.18, duration: 0.5, ease: 'power2.in' }, five + 0.7).to('pin', { scale: 1, duration: 0.3, ease: 'back.out(3)' }, five + 1.2);
  k.jolt('clean', five + 1.2, 1, 1).to('pin', { scale: 1.12, duration: 0.22, yoyo: true, repeat: 3, ease: 'sine.inOut' }, five + 2.2).look('bot', 1, 0, five + 0.5).nod('bot', five + 1.8);

  // 六、人看着原件改过来，盖章，入账
  k.hide('book', six).hide('clean .hi3', six + 1).camera(612, 250, 1, six, 0.9);
  k.to('clean', { x: 768, y: 178, duration: 0.8, ease: 'power2.inOut' }, six).to('pin', { x: 888, y: 270, duration: 0.8, ease: 'power2.inOut' }, six);
  k.set('orig', { x: 100, y: 178 }, six).show('orig', six + 0.2).to('orig', { x: 402, duration: 0.7, ease: 'power3.out' }, six + 0.2);
  k.look('clerk', -1, -0.3, six + 0.7).show('orig .hi3', six + 1).look('clerk', 1, -0.3, six + 1.4).arm('clerk', 'r', 116, 6, six + 1.6);
  k.to('clean .v3', { scale: 1, autoAlpha: 0, duration: 0.2 }, six + 2).pop('fixed', six + 2.1, { from: 1.7 }).mood('clerk', 'smile', six + 2.1);
  k.to('pin', { x: 930, y: 420, rotation: 60, duration: 0.6, ease: 'power2.in' }, six + 2.5).hide('pin', six + 2.8, 0.3).hide('orig .hi3', six + 2.6);
  k.set('stamp', { scale: 2 }, six + 3).show('stamp', six + 3, 0.1).to('stamp', { scale: 1, duration: 0.22, ease: 'power3.in' }, six + 3).jolt('clean', six + 3.2, 1, 1).nod('clerk', six + 3.2).arm('clerk', 'r', 6, -8, six + 3.5);
  k.to('clean', { x: 590, y: 306, scale: 0.12, duration: 0.6, ease: 'power2.in' }, six + 4).hide('clean', six + 4.45, 0.15).look('clerk', 0, 0.5, six + 4.2).pop('folder', six + 3.9);
  k.to('orig', { x: 366, y: 306, scale: 0.3, duration: 0.55, ease: 'power2.in' }, six + 4.3).hide('orig', six + 4.7, 0.12).to('folder', { scaleY: 0.92, duration: 0.09, yoyo: true, repeat: 1 }, six + 4.85);
  k.pop('done', six + 4.7).mood('clerk', 'grin', six + 4.7).look('clerk', 0, 0, six + 4.9).camera(540, 246, 1.12, six + 4, 1.2);
  k.tl.to({}, { duration: 0.01 }, end - 0.01);
  return { timeline: k.tl, marks: T };
}
