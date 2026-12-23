import { Kit, type Scene } from './kit';

const T = [0, 6.4, 12, 17.6, 24.6, 32];

export default function reportAutomation(root: SVGSVGElement): Scene {
  const k = new Kit(root);
  const [, two, three, four, five, end] = T;

  k.open(['report', 'origin', 'ok'], { autoAlpha: 0 }).open(['desk', 'bin1', 'bin2', 'bin3', 'calendar', 'day30'], { autoAlpha: 1 }).open('day31', { autoAlpha: 0 }).open('zuo', { x: 500, y: 474 });
  k.blink('zuo', [1.9, 4.3, 8.6, 13.5, 16.4, 25.6, 28.2]).blink('biz', [7.6, 13.1, 15.4]).blink('cw', [8, 14, 16.8]);
  k.open('curtain', { autoAlpha: 1 }).hide('curtain', 0.05, 0.4).mood('zuo', 'flat', 0.01);

  // 一、三个筐之间来回跑，天都黑了
  k.flip('day30', 'day31', 0.6).to('calendar', { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1 }, 0.75);
  ([[3, 't1', 374, 0.5], [2, 't2', 232, 2.1], [1, 't3', 90, 4]] as const).forEach(([n, tile, x, at], i) => {
    const run = [0.45, 0.75, 0.95][i];
    k.look('zuo', -1, 0.2, at, 0.2).walk('zuo', x + 30, at, run, { stride: 0.17, swing: 30 }).to(`bin${n}`, { scaleY: 0.94, duration: 0.1, yoyo: true, repeat: 1 }, at + run);
    k.set(tile, { x: x + 30, y: 420, rotation: 0 }, at + run).show(tile, at + run, 0.1).to(tile, { y: 372, duration: 0.2 }, at + run).arm('zuo', 'l', 12, -46, at + run, 0.15).arm('zuo', 'r', 12, -46, at + run, 0.15);
    const back = at + run + 0.15;
    k.look('zuo', 1, 0.1, back, 0.2).walk('zuo', 500, back, run, { stride: 0.17, swing: 30 }).to(tile, { x: 500, duration: run, ease: 'none' }, back + 0.06);
    k.to(tile, { x: [578, 644, 612][i], y: [316, 318, 276][i], rotation: [-6, 7, -3][i], duration: 0.28, ease: 'back.out(1.3)' }, back + run + 0.08).arm('zuo', 'l', 6, -8, back + run, 0.15).arm('zuo', 'r', 6, -8, back + run, 0.15);
  });
  k.show('night', 2.4, 1.2).show('moon', 2.8, 0.6).to('moon', { y: 104, duration: 3, ease: 'none' }, 2.8).mood('zuo', 'tired', 3);

  // 二、两边各拿一个数，谁也不让
  k.hide(['calendar', 'desk', 'bin1', 'bin2', 'bin3', 't1', 't2', 't3', 'night', 'moon'], two, 0.3).set('zuo', { x: 360, y: 456 }, two + 0.1).mood('zuo', 'flat', two + 0.1).look('zuo', 0, 0, two);
  ([['biz', 'n108', 0.3, 1], ['cw', 'n96', 0.9, -1]] as const).forEach(([who, card, wait, side]) => {
    const at = two + wait;
    k.set(who, { x: side > 0 ? 60 : 660 }, at).show(who, at, 0.2).to(who, { x: side > 0 ? 136 : 584, duration: 0.5, ease: 'power3.out' }, at).look(who, side, 0, at).pop(card, at + 0.45);
    k.idle(`${who} .bd`, at, four);
  });
  k.look('zuo', -0.9, 0, two + 0.8).look('zuo', 0.9, 0, two + 1.5).to('zuo', { scale: 1, duration: 0.6, ease: 'power2.inOut' }, two + 2.1).mood('zuo', 'sad', two + 2.1);
  for (let i = 0; i < 3; i++) k.to(i % 2 ? 'n96' : 'n108', { scale: 1.16, duration: 0.16, yoyo: true, repeat: 1 }, two + 2.2 + i * 0.7).nod(i % 2 ? 'cw' : 'biz', two + 2.2 + i * 0.7).look('zuo', i % 2 ? 0.9 : -0.9, 0, two + 2.2 + i * 0.7, 0.25);
  k.camera(360, 262, 1.1, two + 1.6, 2.6, 'sine.inOut').shake('zuo', two + 4.6);

  // 三、把怎么算写在纸上，两边都签字
  k.hide(['n108', 'n96'], three).camera(360, 250, 1, three, 0.7).arm('biz', 'r', 6, -8, three).arm('cw', 'l', 6, -8, three).set(['rule', 'sign1', 'sign2'], { autoAlpha: 0 }, three).pop('pact', three + 0.4, { from: 0.7 }).mood('biz', 'flat', three + 0.4).mood('cw', 'flat', three + 0.4).look('zuo', 0, -0.8, three + 0.5).mood('zuo', 'flat', three + 0.4);
  k.look('biz', 1, -0.5, three + 0.6).look('cw', -1, -0.5, three + 0.6).pop('rule', three + 1.2, { from: 0.7 }).nod('biz', three + 1.9).nod('cw', three + 2.1);
  k.arm('biz', 'r', 128, 4, three + 2.3).set('sign1', { scaleX: 0, autoAlpha: 1 }, three + 2.6).to('sign1', { scaleX: 1, duration: 0.6, ease: 'none' }, three + 2.6).mood('biz', 'smile', three + 3.1).arm('biz', 'r', 6, -8, three + 3.3);
  k.arm('cw', 'l', 128, 4, three + 3.1).set('sign2', { scaleX: 0, autoAlpha: 1 }, three + 3.4).to('sign2', { scaleX: 1, duration: 0.6, ease: 'none' }, three + 3.4).mood('cw', 'smile', three + 3.9).arm('cw', 'l', 6, -8, three + 4.1);
  k.mood('zuo', 'grin', three + 4.1).look('zuo', 0, 0, three + 4.1).nod('zuo', three + 4.5);

  // 四、夜里没人，数字自己滚进表里；少一筐就亮黄灯等着
  k.hide(['biz', 'cw', 'zuo', 'pact'], four, 0.3).show('night', four, 0.6).set('moon', { x: 690, y: 110 }, four).show('moon', four + 0.3).show('slides', four + 0.4);
  [130, 360, 590].forEach((x, i) => k.set(`bin${i + 1}`, { x, y: 178, scaleY: 1 }, four + 0.3).pop(`bin${i + 1}`, four + 0.4 + i * 0.12));
  k.set(['col1', 'col2', 'col3'], { scaleY: 0 }, four).pop('chart', four + 0.8, { from: 0.8 });
  const pour = (n: number, at: number) => {
    const [x, to] = [[130, 282], [360, 360], [590, 438]][n - 1];
    [0, 1, 2].forEach((i) => k.set(`ball${n}${i}`, { x, y: 178 }, at + i * 0.25).show(`ball${n}${i}`, at + i * 0.25, 0.05).to(`ball${n}${i}`, { x: to, y: 268, duration: 0.55, ease: 'power1.in' }, at + i * 0.25).hide(`ball${n}${i}`, at + i * 0.25 + 0.5, 0.06));
    k.to(`col${n}`, { scaleY: 1, duration: 0.9, ease: 'power1.out' }, at + 0.5);
  };
  pour(1, four + 1.4);
  pour(2, four + 2);
  k.to('bin3', { opacity: 0.4, duration: 0.2 }, four + 2.2).pop('late', four + 2.9).to('late', { scale: 1.1, duration: 0.3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, four + 3.4);
  k.to('bin3', { opacity: 1, duration: 0.2 }, four + 4.6).to('bin3', { scale: 1.1, duration: 0.15, yoyo: true, repeat: 1 }, four + 4.6).hide('late', four + 4.8, 0.15).pop('full', four + 5);
  pour(3, four + 4.8);
  k.to('chart', { scale: 1.05, duration: 0.2, yoyo: true, repeat: 1 }, four + 6.3);

  // 五、点合计，看到部门；再点，看到原来那张单子
  k.hide(['bin1', 'bin2', 'bin3', 'slides', 'chart', 'full', 'night', 'moon'], five, 0.35).set(['part1', 'part2', 'part3'], { autoAlpha: 0 }, five).pop('report', five + 0.4, { from: 0.85 });
  k.set('zuo', { x: 760, y: 460, scale: 1.15 }, five + 0.4).show('zuo', five + 0.5, 0.1).to('zuo', { x: 640, duration: 0.6, ease: 'power3.out' }, five + 0.5).mood('zuo', 'smile', five + 0.4).look('zuo', -1, -0.2, five + 0.6);
  k.arm('zuo', 'l', 92, 4, five + 0.65).tap('tap', 208, 134, five + 0.95, 'total');
  ['part1', 'part2', 'part3'].forEach((id, i) => k.set(id, { y: -100 }, five + 1.2).show(id, five + 1.2 + i * 0.1, 0.15).to(id, { y: -34 + i * 74, duration: 0.45, ease: 'back.out(1.4)' }, five + 1.2 + i * 0.1));
  k.look('zuo', -1, 0.1, five + 2.5).tap('tap', 208, 302, five + 3.3, 'part2').set('origin', { x: 330, y: 300 }, five + 3.6).pop('origin', five + 3.65, { from: 0.3 }).to('origin', { x: 496, y: 234, duration: 0.5, ease: 'power3.out' }, five + 3.7).arm('zuo', 'l', 60, 60, five + 3.6);
  k.pop('ok', five + 4.5).mood('zuo', 'grin', five + 4.5).nod('zuo', five + 4.6).arm('zuo', 'l', 6, -8, five + 5);
  k.tl.to({}, { duration: 0.01 }, end - 0.01);
  return { timeline: k.tl, marks: T };
}
