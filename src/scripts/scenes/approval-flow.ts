import { fit } from '#data/scenes/approval-flow';
import { Kit, type Scene } from './kit';

const T = [0, 5.8, 12, 17.6, 22.6, 28, 34.4];

export default function approvalFlow(root: SVGSVGElement): Scene {
  const k = new Kit(root);
  const [, two, three, four, five, six, end] = T;
  /** 申请人和手里的单子一起走 */
  const go = (x: number, at: number, duration: number) => k.walk('app', x, at, duration).to('hold', { x: x + 84, y: 352, duration, ease: 'none' }, at);

  k.open(['rail', 'team', 'card', 'lit2'], { autoAlpha: 0 }).open(['rooms', 'hold'], { autoAlpha: 1 }).open('app', { x: -110, y: 474 }).open('hold', { x: -26, y: 352 });
  k.open('app .ar', { rotation: 20 }).open('app .fr', { rotation: 70 });
  k.idle('s1 .bd', 0, two).idle('s2 .bd', 0, two).idle('ceo .bd', five, six);
  k.blink('app', [1.1, 3.9, 7.4, 9.8, 18.5, 29.2, 32.2]).blink('ceo', [23.4, 26.4]).blink('h2', [20.8, 29.6]);
  k.open('curtain', { autoAlpha: 1 }).hide('curtain', 0.05, 0.4);

  // 一、一间间敲门
  k.camera(60, 260, 1.12, 0.01, 0.01).camera(500, 260, 1.12, 2, 1.7, 'sine.inOut').camera(960, 260, 1.08, 4.4, 1.6, 'sine.inOut');
  go(-72, 0.2, 0.8);
  k.look('app', 1, -0.3, 0.6).look('s1', -1, 0.2, 0.9).arm('app', 'r', 96, 10, 0.9, 0.3).to('hold', { x: 40, y: 300, duration: 0.3 }, 0.9).nod('s1', 1.3).pop('t1', 1.4).arm('app', 'r', 20, 70, 1.7, 0.3).to('hold', { x: 12, y: 352, duration: 0.29 }, 1.7);
  go(364, 2, 1.5);
  k.mood('app', 'flat', 2.6).look('s2', -1, 0.2, 3.3).arm('app', 'r', 96, 10, 3.5, 0.25).to('hold', { x: 476, y: 300, duration: 0.25 }, 3.5).nod('s2', 3.8).pop('t2', 3.9).arm('app', 'r', 20, 70, 4.1, 0.25).to('hold', { x: 448, y: 352, duration: 0.24 }, 4.1);
  k.mood('app', 'tired', 4.4).open('sweat', { x: 414, y: 214 }).show('sweat', 4, 0.2).to('sweat', { y: 236, duration: 0.5 }, 4.1).hide('sweat', 4.5, 0.15);
  go(872, 4.4, 1.5);

  // 二、老板的椅子空着，天黑了又亮
  k.camera(1000, 256, 1.14, two, 0.9).look('app', 1, 0, two + 0.2).mood('app', 'ask', two + 0.5).pop('where', two + 0.6).hide('where', two + 1.9);
  k.arm('app', 'r', 100, 6, two + 1.3, 0.3).to('hold', { x: 960, y: 318, rotation: -12, duration: 0.4 }, two + 1.3).arm('app', 'r', 6, -8, two + 1.8).pop('away', two + 1.7).mood('app', 'sad', two + 1.9);
  [0, 1].forEach((n) => {
    const at = two + 2.4 + n * 1.7;
    k.show('night', at, 0.45).set('moon', { x: 800, y: 150 }, at).show('moon', at + 0.1).to('moon', { x: 930, y: 84, duration: 1.1, ease: 'none' }, at + 0.1).hide('moon', at + 0.95, 0.2).hide('night', at + 1, 0.45);
  });
  k.mood('app', 'tired', two + 2.5).to('app .hd', { rotation: 10, y: 6, duration: 0.8 }, two + 3).look('app', 0.4, 0.6, two + 4.6);

  // 三、三个人把规矩写到一块板上
  k.hide(['rooms', 't1', 't2', 'app', 'hold', 'away'], three, 0.25).camera(360, 250, 1, three, 0.01).to('app .hd', { y: 0, duration: 0.1 }, three + 0.4).show('rule', three + 0.2, 0.3);
  k.set(['m1', 'm2', 'm3', 'n1', 'n2', 'n3', 'proxy'], { autoAlpha: 0 }, three);
  ['g1', 'g2', 'g3'].forEach((id, i) => {
    const at = three + 0.6 + i * 0.9;
    k.idle(`${id} .bd`, three, four).blink(id, [three + 1.2 + i * 0.5, three + 4 + i * 0.3]).look(id, 0, -0.8, three + 0.3);
    k.pop(`m${i + 1}`, at).arm(id, 'r', 156, 6, at + 0.2, 0.3).set(`n${i + 1}`, { y: 330 }, at + 0.3).show(`n${i + 1}`, at + 0.32, 0.1).to(`n${i + 1}`, { y: 154, duration: 0.45, ease: 'back.out(1.5)' }, at + 0.35).arm(id, 'r', 6, -8, at + 0.8, 0.3);
  });
  k.look('g3', -1, 0, three + 3.4).look('g1', 1, 0, three + 3.5).pop('proxy', three + 3.7).nod('g1', three + 4).nod('g3', three + 4.2).mood('g1', 'grin', three + 4.3);

  // 四、单子上了轨道，到岔口自己拐
  k.hide('rule', four, 0.25).set('app', { x: 76, autoAlpha: 1 }, four + 0.2).mood('app', 'smile', four + 0.2).look('app', 1, 0, four + 0.3).arm('app', 'r', 6, -8, four + 0.2, 0.01).show('rail', four + 0.2).show('team', four + 0.3);
  k.set('lamp', { opacity: 0.25 }, four).set('card', { x: 130, y: 330, scale: 0.6 }, four + 0.6).arm('app', 'r', 104, 6, four + 0.6, 0.3).show('card', four + 0.7, 0.15).to('card', { x: fit.start, y: 262, scale: 1, duration: 0.4, ease: 'back.out(1.5)' }, four + 0.7).arm('app', 'r', 6, -8, four + 1.2);
  k.to('card', { x: 274, duration: 0.8, ease: 'power1.inOut' }, four + 1.3).pop('mid', four + 2.1).to('lamp', { opacity: 1, scale: 1.3, duration: 0.18, yoyo: true, repeat: 3 }, four + 2.1).set('lamp', { opacity: 1 }, four + 2.9);
  k.show('lit2', four + 2.5, 0.3).to('card', { x: 470, duration: 1, ease: 'power2.inOut' }, four + 2.8).look('h2', -1, 0, four + 3.2).mood('app', 'grin', four + 3.8).hide('mid', four + 3.6);
  k.to('card', { y: 254, duration: 0.12, yoyo: true, repeat: 1 }, four + 3.85);

  // 五、大额的给老板，人在机场也能批
  k.hide(['card', 'lit2'], five - 0.1, 0.2).set('card', { x: fit.start }, five + 0.15).show('card', five + 0.16, 0.1).to('card', { x: 274, duration: 0.4, ease: 'power1.inOut' }, five + 0.2).pop('big', five + 0.35).show('lit3', five + 0.5, 0.2);
  k.to('card', { x: 390, duration: 0.35, ease: 'power1.in' }, five + 0.75).to('card', { y: 340, duration: 0.35, ease: 'power1.in' }, five + 0.75).to('card', { x: 480, duration: 0.35, ease: 'power1.out' }, five + 1.1).to('card', { y: 404, duration: 0.35, ease: 'power1.out' }, five + 1.1);
  k.show('air', five + 1.3, 0.1).hide(['rail', 'team', 'card', 'big', 'lit3', 'app'], five + 1.9, 0.2).camera(1040, 250, 1.04, five + 1.4, 0.9).look('h3', -1, 0, five + 1.1);
  k.set('plane', { x: 850, y: 150 }, five + 1.3).to('plane', { x: 1420, y: 20, duration: 3.8, ease: 'power1.in' }, five + 1.6);
  k.set('cell', { scale: 0.3, x: 1060, y: 330 }, five + 1.3).to('cell', { scale: 1.08, x: 870, y: 262, duration: 0.55, ease: 'back.out(1.3)' }, five + 2.1).arm('ceo', 'l', 62, 46, five + 2).look('ceo', -1, 0.2, five + 2.1);
  k.to('file', { scale: 1.08, duration: 0.2, yoyo: true, repeat: 1 }, five + 3).tap('tap', 870, 355, five + 3.8, 'agree').pop('okbig', five + 4.1, { scale: 1.4 }).mood('ceo', 'grin', five + 4.2).nod('ceo', five + 4.3);

  // 六、停太久，铃响两下；走到哪，手机上看得到
  k.hide('air', six + 0.2, 0.2).show(['rail', 'team', 'app'], six, 0.2).set('card', { x: 470, y: 262, autoAlpha: 1 }, six).set('lit2', { autoAlpha: 1 }, six).camera(300, 252, 0.92, six, 0.9).set('app', { x: 186 }, six).look('app', -0.9, 0, six + 0.4).mood('app', 'smile', six).look('h2', 0, 0.6, six);
  k.set('dot1', { autoAlpha: 1 }, six).set('bar', { scaleY: 0 }, six).pop('track', six + 0.5, { scale: 1.08 }).pop('dot2', six + 1.1).to('dot2', { scale: 1.3, duration: 0.3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, six + 1.6);
  k.pop('bell', six + 1.7);
  [0, 1].forEach((n) => k.jolt('bell .ring', six + 2 + n * 0.8, 3, 18));
  k.look('h2', 1, -0.6, six + 2.6).mood('h2', 'ask', six + 2.6).look('h2', -1, 0.2, six + 3.5).mood('h2', 'smile', six + 3.5).nod('h2', six + 3.7);
  k.hide('bell', six + 3.7, 0.2).pop('done2', six + 4).pop('dot3', six + 4.4).mood('app', 'grin', six + 4.7).nod('app', six + 4.8);
  k.tl.to({}, { duration: 0.01 }, end - 0.01);
  return { timeline: k.tl, marks: T };
}
