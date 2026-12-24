import { fit } from '#data/scenes/customer-service';
import { Kit, type Scene } from './kit';

const T = [0, 5.4, 11.6, 18.2, 25, 30.2, 35];

export default function customerService(root: SVGSVGElement): Scene {
  const k = new Kit(root);
  const [, two, three, four, five, six, end] = T;

  // 开场：只有客服和三个客户
  k.open(['ask', 'bot', 'draft', 'c1', 't2', 'cab .cab'], { autoAlpha: 0 }).open('t1', { autoAlpha: 1 }).open('line', { scaleX: 0 });
  k.open('c1', { x: 80, y: 128, scale: 0.68 }).open('bot .ar', { rotation: 18 }).open('bot .fr', { rotation: -20 });
  k.idle('clerk .bd', 0, end).idle('old .bd', two, three, { period: 1.8 });
  k.idle('c1 .bd', 0, end, { period: 1.7 });
  k.blink('clerk', [0.7, 4.7, 7, 12.6, 16, 21, 27.7, 31.4]).blink('ann', [1.9, 19.6, 24, 32.4]).blink('old', [9.4, 10.9]);

  k.open('curtain', { autoAlpha: 1 }).hide('curtain', 0.05, 0.4);

  // 一、三个客户问同一句话，客服越答越累
  k.camera(362, 252, 1.03, 0.2, 5, 'sine.inOut');
  const asks: [string, string, string, number][] = [['c1', 'ann', 'q1', 0.25], ['c2', 'ben', 'q2', 1.75], ['c3', 'cat', 'q3', 3.05]];
  asks.forEach(([frame, who, question, at], i) => {
    k.mood(who, 'ask', at).pop(frame, at, { scale: 0.68 }).pop(question, at + 0.3).nod(who, at + 0.35);
    k.look('clerk', -0.9, [-0.5, 0, 0.5][i], at + 0.3);
    k.pop('yes', at + 0.85, { from: 0.5, duration: 0.3 }).nod('clerk', at + 0.85).hide('yes', at + (i === 2 ? 1.5 : 1.3), 0.15);
  });
  k.mood('clerk', 'flat', 2.2).mood('clerk', 'tired', 3.5).pop('sweat', 3.7).to('sweat', { y: 214, duration: 1, ease: 'power1.in' }, 4.1).hide('sweat', 4.8);
  k.to('clerk .hd', { rotation: -9, y: 7, duration: 0.6 }, 4.6);
  k.to(['q1', 'q2', 'q3'], { scale: 1.06, duration: 0.16, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 4.5);

  // 二、翻一堆纸找不到，只好去问老员工
  k.hide(['q1', 'q2', 'q3', 'c1', 'c2', 'c3'], two).camera(590, 238, 1.24, two, 0.9);
  k.to('clerk .hd', { y: 0, duration: 0.3 }, two).mood('clerk', 'flat', two + 0.4);
  const finds: [string, number, number, number, number][] = [['loose-book', 428, 156, -9, -1], ['loose-price', 590, 96, 5, 0.1], ['loose-chat', 752, 160, 9, 1]];
  finds.forEach(([paper, x, y, turn, side], i) => {
    const at = two + 0.7 + i * 0.7;
    k.set(paper, { x: 590, y: 290, rotation: 0, scale: 0.4 }, at).show(paper, at, 0.12);
    k.to(paper, { x, y, rotation: turn, scale: 1, duration: 0.6, ease: 'back.out(1.3)' }, at).look('clerk', side, -0.6, at + 0.2, 0.3);
    if (side) k.arm('clerk', side < 0 ? 'l' : 'r', 118, 18, at, 0.4).arm('clerk', side < 0 ? 'l' : 'r', 6, -8, at + 0.8);
  });
  k.shake('clerk', two + 2.7).mood('clerk', 'sad', two + 2.7).pop('huh', two + 2.8);
  // 纸落回桌上，乱成一叠
  k.hide('huh', two + 3.5);
  k.to('loose-chat', { x: 486, y: 304, rotation: 7, scale: 0.8, duration: 0.6, ease: 'power2.in' }, two + 3.4).to('loose-price', { x: 470, y: 280, rotation: -8, scale: 0.8, duration: 0.6, ease: 'power2.in' }, two + 3.5).to('loose-book', { x: 482, y: 252, rotation: 5, scale: 0.8, duration: 0.6, ease: 'power2.in' }, two + 3.6);
  k.hide('plant', two + 3.2).show('next', two + 3.7, 0.4).camera(720, 244, 1.2, two + 3.4, 0.9).look('clerk', 1.1, 0, two + 3.7).arm('clerk', 'r', 96, 10, two + 3.9);
  k.look('old', -1, 0.1, two + 4.3).mood('old', 'cross', two + 4.4).pop('again', two + 4.5).arm('old', 'l', 60, 80, two + 4.5).nod('old', two + 4.8, 2);

  // 三、一份一份收进柜子，过期的扔掉
  k.hide(['again', 'next'], three).camera(446, 246, 1.14, three, 0.9).arm('clerk', 'r', 6, -8, three).look('clerk', -0.9, 0.2, three + 0.3).mood('clerk', 'flat', three + 0.2);
  k.set('cab .cab', { x: -70 }, three).to('cab .cab', { x: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out' }, three + 0.3);
  ([['book', 1], ['price', 2], ['chat', 3]] as const).forEach(([paper, n], i) => {
    const at = three + 1.1 + i * 1.15;
    k.drawer('cab', n, true, at).arm('clerk', 'l', 96, 6, at, 0.35);
    const above = [-262, -206, -150][i];
    k.to(`loose-${paper}`, { x: 350, y: 430 + above, rotation: 0, scale: 1, duration: 0.5, ease: 'power2.inOut' }, at + 0.1).hide(`loose-${paper}`, at + 0.61, 0.001);
    k.set(paper, { x: 0, y: above, autoAlpha: 1 }, at + 0.61).to(paper, { y: above + 160, duration: 0.4, ease: 'power2.in' }, at + 0.62).hide(paper, at + 1, 0.01);
    k.drawer('cab', n, false, at + 1.02, 0.22).arm('clerk', 'l', 6, -8, at + 0.7, 0.35);
  });
  k.mood('clerk', 'smile', three + 2.2);
  const toss = three + 4.6;
  k.show(['bin', 'binback'], toss - 0.3).set('oldprice', { x: 480, y: 262, rotation: 6, scale: 0.7 }, toss).show('oldprice', toss, 0.15);
  k.to('oldprice', { x: 470, y: 130, rotation: -4, scale: 1.05, duration: 0.45, ease: 'back.out(1.4)' }, toss);
  k.to('oldprice', { x: 222, duration: 0.7, ease: 'power1.inOut' }, toss + 0.95).to('oldprice', { y: 388, duration: 0.7, ease: 'back.in(1.2)' }, toss + 0.95).to('oldprice', { rotation: -200, scale: 0.5, duration: 0.7, ease: 'power1.in' }, toss + 0.95);
  k.hide('oldprice', toss + 1.65, 0.01).to('bin', { scaleY: 0.92, duration: 0.09, yoyo: true, repeat: 1 }, toss + 1.62).mood('clerk', 'grin', toss + 1.6);

  // 四、AI 翻柜子，找到那一页，写好草稿
  k.hide(['bin', 'binback'], four - 0.05).set('c1', { x: 100, y: 335 }, four).camera(360, 250, 1, four, 0.8);
  k.mood('ann', 'ask', four).pop('c1', four + 0.1).pop('ask', four + 0.4).mood('clerk', 'smile', four);
  k.set('bot', { y: 300 }, four + 0.4).to('bot', { y: 402, autoAlpha: 1, duration: 0.7, ease: 'power3.out' }, four + 0.5).idle('bot .bd', four + 1.2, end, { y: -5, period: 1.1 });
  k.look('bot', -0.9, -0.5, four + 0.9).look('bot', 1, 0, four + 1.4).hide(['ask', 'c1'], four + 1.35).camera(372, 234, 1.28, four + 1.3, 0.9);
  ([['chat', 3, -128], ['price', 2, -184]] as const).forEach(([paper, n, y], i) => {
    const at = four + 1.6 + i * 0.8;
    k.drawer('cab', n, true, at, 0.22).arm('bot', 'r', [62, 84][i], 10, at, 0.25).look('bot', 1, [0.6, 0.2][i], at, 0.25);
    k.set(paper, { x: 0, y: y + 80, rotation: 0, scale: 1 }, at).show(paper, at, 0.01).to(paper, { y, duration: 0.3 }, at + 0.05).shake('bot', at + 0.2);
    k.to(paper, { y: y + 92, duration: 0.22, ease: 'power2.in' }, at + 0.52).hide(paper, at + 0.74, 0.01).drawer('cab', n, false, at + 0.62, 0.18);
  });
  const found = four + 3.2;
  k.drawer('cab', 1, true, found, 0.22).arm('bot', 'r', 124, 14, found, 0.3).look('bot', 1, -0.8, found + 0.2, 0.3);
  k.set('book', { x: 0, y: -92, rotation: 0, scale: 1 }, found).show('book', found, 0.01).to('book', { y: -304, duration: 0.55, ease: 'power3.out' }, found + 0.05);
  k.eyes('bot', 'happy', found + 0.5).hide('book', found + 0.75, 0.15).drawer('cab', 1, false, found + 0.8);
  k.set('spread', { scaleX: 0.3, scaleY: 0.75 }, found + 0.7).show('spread', found + 0.7, 0.12).to('spread', { scaleX: 1, scaleY: 1, duration: 0.45, ease: 'back.out(1.5)' }, found + 0.7);
  k.set('spread .mark', { autoAlpha: 0 }, found).show('spread .mark', found + 1.2, 0.25);
  k.hide('spread', four + 5.35, 0.25).to('spread', { scale: 0.6, x: 330, duration: 0.3, ease: 'power2.in' }, four + 5.3);
  k.camera(360, 250, 1, four + 5.1, 0.7).show(['ask', 'c1'], four + 5.4).pop('draft', four + 5.5, { from: 0.5 }).eyes('bot', 'open', four + 5.9);

  // 五、客服看一遍，改一笔，点发送
  k.set('plant', { autoAlpha: 1 }, five - 0.1);
  k.hide(['ask', 'c1'], five).camera(706, 236, 1.26, five, 0.9).hide('draft', five, 0.25);
  k.set('draft', { x: 816, y: 176 }, five + 0.4).pop('draft', five + 0.5, { from: 0.7 });
  k.look('clerk', 1.1, -0.4, five + 0.3).look('clerk', 0.7, -0.2, five + 1.1, 0.3).look('clerk', 1.2, -0.1, five + 1.5, 0.3).mood('clerk', 'flat', five + 0.4);
  k.set('pen', { x: 816 + fit.line, y: 196 }, five + 1.2).show('pen', five + 1.3, 0.2).to('pen', { x: 816 + fit.line + 124 * fit.stretch, duration: 0.55, ease: 'none' }, five + 1.55).to('line', { scaleX: 1, duration: 0.55, ease: 'none' }, five + 1.55).hide('pen', five + 2.15, 0.2);
  k.mood('clerk', 'smile', five + 2.1).nod('clerk', five + 2.1).set('t1', { autoAlpha: 0 }, five + 2.4).pop('t2', five + 2.4, { from: 0.8 });
  k.to('send', { scale: 0.88, duration: 0.12, yoyo: true, repeat: 1 }, five + 3).set('tap', { x: 957 - fit.send / 2, y: 229, scale: 0.5, autoAlpha: 1 }, five + 3.05).to('tap', { scale: 1.6, autoAlpha: 0, duration: 0.45 }, five + 3.06);
  k.hide('draft', five + 3.4, 0.3).to('draft', { x: 640, y: 150, scale: 0.4, duration: 0.35, ease: 'power2.in' }, five + 3.35);
  k.camera(360, 250, 1, five + 3.3, 0.8).mood('ann', 'ask', five + 3.2).show('c1', five + 3.4).look('clerk', -0.9, 0.1, five + 3.4);
  k.set('reply', { x: 400, y: 200 }, five + 3.6).pop('reply', five + 3.6, { from: 0.6 }).to('reply', { x: 128, y: 246, duration: 0.6, ease: 'power2.inOut' }, five + 3.65).mood('ann', 'grin', five + 4.2).nod('ann', five + 4.25, 2);

  // 六、柜子里没有的，不乱猜，交给人
  k.hide('reply', six).mood('ann', 'ask', six + 0.1).pop('cheap', six + 0.25).look('bot', -0.9, -0.4, six + 0.2);
  k.look('bot', 1, 0.2, six + 0.8, 0.3);
  [3, 2, 1].forEach((n, i) => k.drawer('cab', n, true, six + 0.9 + i * 0.3, 0.2).drawer('cab', n, false, six + 1.35 + i * 0.3, 0.2));
  k.arm('bot', 'r', 80, 10, six + 0.9, 0.3).shake('bot', six + 1.9).eyes('bot', 'none', six + 2).look('bot', 0, 0, six + 2.45, 0.2);
  k.arm('bot', 'l', 58, 46, six + 2).arm('bot', 'r', 58, 46, six + 2).pop('none', six + 2.2);
  // 问题写在纸上，由机器人递给客服；客户那句话留在客户那边
  k.arm('bot', 'l', 18, -20, six + 2.6).arm('bot', 'r', 92, 10, six + 2.6).pop('slip', six + 2.65, { scale: 0.8 });
  k.to('slip', { x: 528, duration: 0.7, ease: 'power2.inOut' }, six + 3).to('slip', { y: 262, duration: 0.35, ease: 'power2.out' }, six + 3).to('slip', { y: 296, duration: 0.35, ease: 'power2.in' }, six + 3.35);
  k.look('clerk', -0.9, 0.7, six + 3.1).arm('clerk', 'r', 150, 16, six + 3.75).pop('mine', six + 3.8).look('clerk', -0.8, 0, six + 3.9);
  k.eyes('bot', 'open', six + 3).look('bot', 1, -0.3, six + 3).mood('ann', 'smile', six + 4.2).nod('ann', six + 4.3);
  k.tl.to({}, { duration: 0.01 }, end - 0.01);

  return { timeline: k.tl, marks: T };
}
