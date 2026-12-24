import { fit } from '#data/scenes/multi-system';
import { Kit, type Scene } from './kit';

const T = [0, 5.6, 11, 16.4, 22.8, 29.6, 35];

export default function multiSystem(root: SVGSVGElement): Scene {
  const k = new Kit(root);
  const [, two, three, four, five, six, end] = T;
  const small = ['dian', 'cang', 'kuai'];
  /** 单子沿着管道走：出商城，横着过去，再往下进房子 */
  const pipe = (id: string, to: number, at: number, duration = 1.1) => k.set(id, { x: 124, y: 176, scale: 0.7, rotation: 0 }, at).show(id, at, 0.08).to(id, { y: 104, scale: 1, duration: 0.25, ease: 'power1.in' }, at).to(id, { x: to, duration, ease: 'power1.inOut' }, at + 0.25);
  const drop = (id: string, at: number) => k.to(id, { y: 200, scale: 0.6, duration: 0.3, ease: 'power2.in' }, at).hide(id, at + 0.25, 0.06);

  k.open(['pipes', 'o0', 'a2', 'b2', 'c1', 'dian'], { autoAlpha: 0 }).open('run', { autoAlpha: 1 });
  k.blink('run', [0.8, 2.6, 7, 9.1]).blink('dian', [12, 15, 18, 24.5]).blink('cang', [1.5, 12.7, 19.4, 25.2]).blink('kuai', [4.2, 13.4, 20.8, 26]).blink('look', [30.8, 33.7]);
  k.open('curtain', { autoAlpha: 1 }).hide('curtain', 0.05, 0.4);

  // 一、一张订单，店员抄一份跑一家
  k.set('copy1', { x: 250, y: -60 }, 0.2).show('copy1', 0.25, 0.05).to('copy1', { x: 166, duration: 0.6, ease: 'none' }, 0.3).to('copy1', { y: 372, duration: 0.6, ease: 'bounce.out' }, 0.3).look('run', 0, -0.8, 0.3, 0.2).look('run', 0.6, 0.4, 0.8, 0.2).arm('run', 'r', 20, 40, 0.7);
  ([[2, 360, 1.5, 'cang', 166], [3, 596, 3.1, 'kuai', 298]] as const).forEach(([n, x, at, who, hand]) => {
    k.set(`copy${n}`, { x: hand, y: 372 }, at - 0.3).pop(`copy${n}`, at - 0.28, { from: 0.8, duration: 0.25 }).walk('run', x - 104, at, 0.95, { stride: 0.17, swing: 30 }).to(`copy${n}`, { x: x - 62, duration: 0.95, ease: 'none' }, at);
    k.look(who, -0.8, -0.2, at + 0.6).nod(who, at + 1).to(`copy${n}`, { x, y: 398, scale: 0.88, duration: 0.3 }, at + 1);
  });
  k.hide('copy1', 1.25, 0.2).mood('run', 'flat', 1.6).mood('run', 'tired', 3).show('sweat', 4, 0.2).open('sweat', { x: 550, y: 250 }).to('sweat', { y: 280, duration: 0.8, ease: 'power1.in' }, 4.2).hide('sweat', 4.9, 0.2);
  k.to('run .bd', { y: 4, duration: 0.22, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 4.3).to('run .hd', { rotation: 8, duration: 0.4 }, 4.3).camera(400, 262, 1.06, 2.6, 2, 'sine.inOut');

  // 二、商城还写着有货，仓库早空了，只好打电话道歉
  k.hide(['copy2', 'copy3', 'run', 'cang', 'kuai'], two, 0.2).camera(250, 254, 1.2, two, 0.8).show('dian', two + 0.1).pop('have', two + 0.4).mood('dian', 'smile', two);
  [0, 1, 2].forEach((i) => {
    const id = `copy${i + 1}`, at = two + 0.7 + i * 0.35;
    k.set(id, { x: 20, y: 150 + i * 40, scale: 0.75, rotation: -12 }, at).show(id, at, 0.08).to(id, { x: 124, y: 340, rotation: 0, scale: 0.55, duration: 0.45, ease: 'power2.in' }, at).hide(id, at + 0.4, 0.08);
  });
  k.camera(292, 262, 1.12, two + 1.8, 0.8).show('empty', two + 1.6, 0.2).pop('none', two + 2.5).to('empty', { x: 4, duration: 0.07, yoyo: true, repeat: 5 }, two + 2.6);
  k.set('run', { x: 620, y: 470 }, two + 2.8).to('run .hd', { rotation: 0, duration: 0.01 }, two + 2.8).show('run', two + 3, 0.2).camera(500, 262, 1.12, two + 3, 0.7).mood('run', 'sad', two + 3).arm('run', 'l', 134, 54, two + 3, 0.2).set('cell', { x: 570, y: 262, rotation: -12 }, two + 3).show('cell', two + 3.2, 0.15).pop('sorry', two + 3.4);
  [0, 1].forEach((n) => k.to('run .bd', { rotation: 7, y: 5, duration: 0.3, ease: 'sine.inOut' }, two + 3.7 + n * 0.75).to('run .bd', { rotation: 0, y: 0, duration: 0.3, ease: 'sine.inOut' }, two + 4.05 + n * 0.75));

  // 三、三样东西，各听一家的
  k.hide(['run', 'cell', 'sorry', 'empty', 'none', 'have'], three, 0.25).camera(360, 250, 1, three, 0.8).show(small, three + 0.2).mood('dian', 'flat', three);
  small.forEach((id) => k.look(id, id === 'dian' ? 0.8 : id === 'kuai' ? -0.8 : 0, -0.6, three + 0.5));
  k.set(['r1', 'r2', 'r3'], { x: 360, y: 60 }, three + 0.4);
  [124, 360, 596].forEach((x, i) => {
    const at = three + 0.7 + i * 1.25, id = `r${i + 1}`;
    k.pop(id, at, { scale: 1.25 }).to(id, { x, y: 128, scale: 1, duration: 0.55, ease: 'back.out(1.2)' }, at + 0.45).to(['shop', 'depot', 'bank'][i], { scaleY: 1.03, duration: 0.12, yoyo: true, repeat: 1 }, at + 0.9);
    k.mood(small[i], 'grin', at + 0.95).arm(small[i], 'r', 150, 6, at + 0.8).nod(small[i], at + 1).set('mine', { x, y: 300 }, at + 0.8).pop('mine', at + 0.85, { duration: 0.25 }).hide('mine', at + 1.55, 0.12).arm(small[i], 'r', 6, -8, at + 1.6);
  });

  // 四、单子顺着管道走，仓库先变，财务隔一会儿再变；同一张再来，不收
  k.hide(['r1', 'r2', 'r3'], four, 0.2).show('pipes', four + 0.2, 0.4).set(['a2', 'b2', 'c2'], { autoAlpha: 0 }, four).pop(['a1', 'b1', 'c1'], four + 0.4);
  small.forEach((id) => k.mood(id, 'smile', four).look(id, 0, -0.4, four + 0.3));
  k.flip('a1', 'a2', four + 1).nod('dian', four + 1);
  pipe('o0', 360, four + 1.2, 0.8);
  drop('o0', four + 2.3);
  k.flip('b1', 'b2', four + 2.65).nod('cang', four + 2.7).mood('cang', 'grin', four + 2.7);
  pipe('o1', 596, four + 1.7, 1.7);
  drop('o1', four + 3.7);
  k.flip('c1', 'c2', four + 4).nod('kuai', four + 4.05).mood('kuai', 'grin', four + 4.05);
  pipe('o2', fit.stop, four + 4.3, 0.6);
  k.pop('back', four + 5.1, { duration: 0.3 }).pop('dup', four + 5.2).to('o2', { x: fit.stop - 18, duration: 0.09, yoyo: true, repeat: 3 }, four + 5.15).hide('back', four + 5.7, 0.12).to('o2', { x: 124, duration: 0.5, ease: 'power2.in' }, four + 5.75).hide('o2', four + 6.15, 0.1);

  // 五、仓库关着门，单子排队等；开了门按顺序进去，有一张进不去就叫人
  k.hide(['dup', 'a2', 'b2', 'c2'], five, 0.2).hide('cang', five + 0.2, 0.15).set('depot-door', { scaleY: 0 }, five).show('depot-door', five + 0.2, 0.02).to('depot-door', { scaleY: 1, duration: 0.45, ease: 'power2.in' }, five + 0.2).mood('kuai', 'smile', five).pop('wait', five + 0.75);
  [['o0', 360], ['o1', 360 - fit.gap], ['o3', 360 - fit.gap * 2]].forEach(([id, x], i) => pipe(id as string, x as number, five + 0.5 + i * 0.45, 0.6));
  k.to(['o0', 'o1', 'o3'], { y: 98, duration: 0.25, yoyo: true, repeat: 3, ease: 'sine.inOut' }, five + 2.2);
  k.hide('wait', five + 3, 0.15).to('depot-door', { scaleY: 0, duration: 0.4, ease: 'power2.out' }, five + 3.1).hide('depot-door', five + 3.5, 0.01).show('cang', five + 3.1, 0.1).mood('cang', 'smile', five + 3).look('cang', 0, -0.6, five + 3.3);
  drop('o0', five + 3.6);
  k.to('o1', { x: 360, duration: 0.25 }, five + 3.75).to('o3', { x: 360 - fit.gap, duration: 0.25 }, five + 3.75);
  drop('o1', five + 4.1);
  k.to('o3', { x: 360, duration: 0.25 }, five + 4.25);
  [0, 1, 2].forEach((i) => k.to('o3', { y: 136, duration: 0.14, ease: 'power2.in' }, five + 4.6 + i * 0.36).to('o3', { y: 104, duration: 0.16, ease: 'back.out(2)' }, five + 4.74 + i * 0.36));
  k.pop('lamp', five + 5.6).to('lamp .glow', { scale: 1.5, duration: 0.25, yoyo: true, repeat: 3, ease: 'sine.inOut' }, five + 5.7).pop('help', five + 5.8).mood('cang', 'ask', five + 5.8).look('cang', 0.7, -0.7, five + 5.8);

  // 六、三本账一行行对，少的那张标出来
  k.hide(['shop', 'depot', 'bank', 'pipes', 'o3', 'lamp', 'help', ...small], six, 0.3).show('ledgers', six + 0.2, 0.05);
  ['bk1', 'bk2', 'bk3'].forEach((id, i) => k.set(id, { autoAlpha: 0 }, six).pop(id, six + 0.25 + i * 0.12, { from: 0.8 }));
  k.set('bk3 .gap', { autoAlpha: 0 }, six);
  [0, 1, 2].forEach((row) => [0, 1, 2].forEach((side) => k.pop(`t${row}${side}`, six + 1.1 + row * 0.55 + side * 0.13, { scale: 0.62, duration: 0.3 })));
  k.show('bk3 .gap', six + 2.8, 0.25).pop('miss', six + 3).to('miss', { scale: 1.12, duration: 0.25, yoyo: true, repeat: 3, ease: 'sine.inOut' }, six + 3.4);
  k.set('look', { x: 458, y: 640 }, six + 3.2).show('look', six + 3.25, 0.05).to('look', { y: 592, duration: 0.5, ease: 'back.out(1.3)' }, six + 3.3).look('look', 0.9, -0.7, six + 3.6).arm('look', 'r', 116, 10, six + 3.8).tap('tap', 590, 346, six + 4.2, 'miss').nod('look', six + 4.5);
  k.tl.to({}, { duration: 0.01 }, end - 0.01);
  return { timeline: k.tl, marks: T };
}
