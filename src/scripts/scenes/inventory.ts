import { Kit, type Scene } from './kit';

const T = [0, 6, 12, 17.2, 23.2, 28.4, 34.6];
const nums = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `n${n}`);

export default function inventory(root: SVGSVGElement): Scene {
  const k = new Kit(root);
  const [, two, three, four, five, six, end] = T;
  const cells = Array.from({ length: 10 }, (_, i) => `b${i + 1}`);

  // 开场：账本在左，货架在右
  k.open(['shi', 'gun', 'xs', 'small', ...nums, 'board'], { autoAlpha: 0 }).open(['ledger', 'n0'], { autoAlpha: 1 }).open('shelf', { x: 540, y: 400 }).open('board', { x: 540, y: 172 });
  k.open(cells.slice(0, 7), { autoAlpha: 1 }).open(['hole8', 'hole9', 'hole10'], { autoAlpha: 0 }).open('shi .ar', { rotation: 6 }).open('shi .fr', { rotation: -8 });
  k.blink('sell', [1.4, 3.3, 5.2]).blink('shi', [7.1, 9.2, 13.4, 18.4, 21.6, 29.6, 33]).blink('xs', [14.6, 24.4, 27, 31]);
  k.idle('sell .bd', 0, two).idle('shi .bd', four, end);
  k.open('curtain', { autoAlpha: 1 }).hide('curtain', 0.05, 0.4);

  // 一、账上 10 箱，一箱箱数过去只有 7 箱
  k.pop('call', 0.4, { scale: 0.86 }).pop('want', 0.8).look('sell', -0.8, -0.5, 1.2).nod('sell', 1.6).to('ledger', { scale: 1.08, duration: 0.2, yoyo: true, repeat: 1 }, 1.5).hide('want', 2.1, 0.2);
  k.pop('board', 1.9);
  for (let n = 1; n <= 7; n++) {
    const at = 2.3 + n * 0.26;
    k.to(`b${n}`, { scale: 0.7, duration: 0.11, yoyo: true, repeat: 1 }, at).set(`n${n - 1}`, { autoAlpha: 0 }, at).set(`n${n}`, { autoAlpha: 1 }, at);
  }
  k.pop(['hole8', 'hole9', 'hole10'], 4.4).to(['hole8', 'hole9', 'hole10'], { opacity: 0.35, duration: 0.24, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 4.9);
  k.look('sell', 1, -0.3, 3).mood('sell', 'flat', 4.3).mood('sell', 'sad', 4.7).pop('hmm', 4.8).arm('sell', 'r', 120, 60, 4.7);

  // 二、师傅搬完把纸条塞口袋，下班掏出一把
  k.hide(['ledger', 'call', 'hmm', 'board'], two).to('shelf', { x: 214, duration: 0.8, ease: 'power2.inOut' }, two).show('shi', two + 0.1).set('shi', { x: 440, y: 456 }, two).mood('shi', 'flat', two);
  k.hide('b7', two + 0.6, 0.05).set('c1', { x: 440, y: 366, scale: 0.9 }, two).pop('c1', two + 0.6, { scale: 0.9, from: 0.6 }).arm('shi', 'l', 12, -44, two + 0.5, 0.2).arm('shi', 'r', 12, -44, two + 0.5, 0.2);
  k.walk('shi', 640, two + 0.9, 1.2).to('c1', { x: 640, duration: 1.2, ease: 'none' }, two + 0.9).to('c1', { x: 840, y: 430, duration: 0.45, ease: 'power1.in' }, two + 2.2).hide('c1', two + 2.5, 0.12).arm('shi', 'l', 6, -8, two + 2.3).arm('shi', 'r', 40, 60, two + 2.2);
  k.set('chit', { x: 716, y: 330 }, two + 2.3).show('chit', two + 2.35, 0.1).to('chit', { x: 664, y: 372, scale: 0.5, duration: 0.4, ease: 'power2.in' }, two + 2.6).hide('chit', two + 2.9, 0.1).arm('shi', 'r', 10, -30, two + 2.6, 0.35).pop('later', two + 2.4);
  k.camera(420, 250, 1, two + 0.6, 1.2).show('corner', two + 3, 0.05).hide('later', two + 3.4, 0.2).hide('shelf', two + 3.7).camera(1080, 250, 1.16, two + 3.2, 0.7).set('shi', { x: 1080, y: 450 }, two + 3.35).mood('shi', 'tired', two + 3.3).look('shi', 0, 0.8, two + 3.4);
  ['note1', 'note2', 'note3', 'note4', 'note5'].forEach((id, i) => {
    const [x, y, turn] = [[1010, 306, -14], [1046, 292, 9], [1086, 304, -6], [1124, 290, 15], [1160, 306, -10]][i];
    k.set(id, { autoAlpha: 0 }, two + 2.9).set(id, { x: 1090, y: 330, rotation: 0, scale: 0.4 }, two + 3.7).show(id, two + 3.8 + i * 0.07, 0.08).to(id, { x, y, rotation: turn, scale: 1, duration: 0.4, ease: 'back.out(1.4)' }, two + 3.8 + i * 0.07);
  });
  k.shake('shi', two + 4.5).arm('shi', 'l', 150, 62, two + 4.3).to('note5', { x: 1236, y: 330, rotation: 60, duration: 0.5, ease: 'sine.inOut' }, two + 4.7).to('note5', { x: 1220, y: 432, rotation: 100, duration: 0.6, ease: 'sine.in' }, two + 5.2);

  // 三、三间仓库，只亮一间，先把它点清楚
  k.hide('corner', three, 0.2).hide('shi', three, 0.15).camera(360, 250, 1, three + 0.2, 0.01).show('three', three + 0.2).set(['dim', 'first'], { autoAlpha: 0 }, three).show('dim', three + 0.8, 0.4).pop('first', three + 1.1);
  k.set('shi', { x: 196, y: 484, scale: 1.05 }, three + 0.3).set('xs', { x: 524, y: 484, scale: 1.05 }, three + 0.3).show(['shi', 'xs'], three + 0.4).mood('shi', 'flat', three + 0.3).arm('shi', 'l', 6, -8, three + 0.3, 0.01).arm('xs', 'l', 6, -8, three + 0.3, 0.01).look('shi', 1, -0.2, three + 0.9).look('xs', -1, -0.2, three + 0.9);
  k.hide('first', three + 2, 0.2).set('board', { x: 360, y: 130 }, three + 2.1).set([...nums], { autoAlpha: 0 }, three + 2).set('n0', { autoAlpha: 1, scaleY: 1 }, three + 2).pop('board', three + 2.2).arm('shi', 'r', 84, 10, three + 2.2);
  for (let n = 1; n <= 7; n++) k.flip(`n${n - 1}`, `n${n}`, three + 2.4 + n * 0.27).nod('shi', three + 2.35 + n * 0.27, n % 2);
  k.mood('shi', 'smile', three + 4.6).mood('xs', 'grin', three + 4.7).nod('xs', three + 4.7);

  // 四、进来一箱扫一下，数字牌才动；漏扫的，回去补
  k.hide(['three', 'xs'], four, 0.2).set('shelf', { x: 214 }, four).show(['shelf', 'bench'], four + 0.1).set(['b7'], { autoAlpha: 1 }, four).to('board', { x: 214, y: 172, duration: 0.6 }, four).set('shi', { x: 470, y: 456, scale: 1.15 }, four + 0.15).mood('shi', 'flat', four + 0.2).look('shi', 1, 0.3, four + 0.3).arm('shi', 'r', 74, 22, four + 0.3).show('gun', four + 0.4);
  k.set('c1', { x: 790, y: 378, scale: 1 }, four).show('c1', four + 0.1, 0.05).to('c1', { x: 672, duration: 0.7, ease: 'power2.out' }, four + 0.4);
  k.show('beam', four + 1.2, 0.05).to('beam', { opacity: 0.2, duration: 0.09, yoyo: true, repeat: 3 }, four + 1.26).hide('beam', four + 1.65, 0.1).pop('beep', four + 1.3, { duration: 0.25 }).hide('beep', four + 1.9, 0.15).flip('n7', 'n8', four + 1.5);
  k.to('c1', { x: 338, y: 314, scale: 0.6, duration: 0.6, ease: 'power2.inOut' }, four + 1.9).to('c1', { x: 214, duration: 0.25 }, four + 2.45).set('hole8', { autoAlpha: 0 }, four + 2.5);
  // 第二箱没扫就过去了，牌子不动
  k.set('c2', { x: 790, y: 378, scale: 1 }, four + 2).show('c2', four + 2.2, 0.05).look('shi', 0, 0.8, four + 2.3).to('c2', { x: 560, duration: 0.9, ease: 'power1.inOut' }, four + 2.3).look('shi', -0.9, -0.3, four + 3.1).to('board', { scale: 1.1, duration: 0.15, yoyo: true, repeat: 1 }, four + 3.3);
  k.mood('shi', 'ask', four + 3.4).pop('oops', four + 3.5).look('shi', 1, 0.4, four + 3.9).to('c2', { x: 672, duration: 0.5, ease: 'power2.inOut' }, four + 4).show('beam', four + 4.6, 0.05).hide('beam', four + 5, 0.1).pop('beep', four + 4.7, { duration: 0.25 }).hide('oops', four + 4.6, 0.15).mood('shi', 'smile', four + 4.9);
  k.flip('n8', 'n9', four + 4.85).hide('beep', four + 5.2, 0.15).nod('shi', four + 5).to('c2', { x: 338, y: 314, scale: 0.6, duration: 0.5, ease: 'power2.inOut' }, four + 5.1).to('c2', { x: 276, duration: 0.2 }, four + 5.6).set('hole9', { autoAlpha: 0 }, four + 5.6);

  // 五、搬走一箱，仓库和手机上一起翻
  k.hide(['shi', 'gun', 'bench'], five, 0.2).set('xs', { x: 636, y: 456, scale: 1.1 }, five + 0.1).show('xs', five + 0.2).set('k7', { autoAlpha: 0 }, five).set('k9', { autoAlpha: 1, scaleY: 1 }, five).pop('cell', five + 0.3).look('xs', -1, 0, five + 0.4).mood('xs', 'smile', five);
  ([['c2', 'hole9', 9, 0.9], ['c1', 'hole8', 8, 2.1]] as const).forEach(([box, hole, n, wait]) => {
    const at = five + wait;
    k.to(box, { y: 250, scale: 0.68, duration: 0.3 }, at).to(box, { x: -60, duration: 0.55, ease: 'power2.in' }, at + 0.25).hide(box, at + 0.78, 0.05).set(hole, { autoAlpha: 1 }, at + 0.1);
    k.flip(`n${n}`, `n${n - 1}`, at + 0.65).flip(`k${n}`, `k${n - 1}`, at + 0.75);
  });
  k.nod('xs', five + 3.1).mood('xs', 'grin', five + 3.3).pop('sure', five + 3.4).to(['board', 'cell'], { scale: 1.06, duration: 0.2, yoyo: true, repeat: 1 }, five + 3.2);

  // 六、每天点几个格子，少一箱就顺着单子往回翻，找到借去展厅的那箱
  k.hide(['cell', 'xs', 'sure'], six, 0.2).set('shi', { x: 462, y: 456 }, six).show('shi', six + 0.1).arm('shi', 'r', 6, -8, six, 0.01).look('shi', -1, 0, six + 0.3).mood('shi', 'flat', six).arm('shi', 'l', 92, 6, six + 0.4);
  k.hide('b7', six + 0.6, 0.2).pop('hole7', six + 0.7).to('hole7', { scale: 1.2, duration: 0.2, yoyo: true, repeat: 3 }, six + 1).pop('miss', six + 0.9).mood('shi', 'ask', six + 1);
  k.show('trail', six, 0.01).set(['leaf0', 'leaf1', 'leaf2'], { autoAlpha: 0 }, six).pop(['leaf0', 'leaf1', 'leaf2'], six + 1.8).arm('shi', 'l', 6, -8, six + 1.7).look('shi', 1, 0, six + 1.9).arm('shi', 'r', 96, 20, six + 2).mood('shi', 'flat', six + 2);
  ['leaf2', 'leaf1'].forEach((id, i) => k.to(id, { x: 690, y: 90, rotation: 40, duration: 0.45, ease: 'power2.in' }, six + 2.5 + i * 0.5).hide(id, six + 2.75 + i * 0.5, 0.2).look('shi', 1, i ? 0.1 : -0.4, six + 2.6 + i * 0.5, 0.2));
  k.to('leaf0', { scale: 1.12, duration: 0.25, ease: 'back.out(2)' }, six + 3.5).nod('shi', six + 3.6).hide('leaf0', six + 4.2, 0.25).pop('hall', six + 4.3, { from: 0.7 }).pop('found', six + 4.8).mood('shi', 'grin', six + 4.8).arm('shi', 'r', 6, -8, six + 4.4);
  k.to('miss', { scale: 0.6, autoAlpha: 0, duration: 0.3 }, six + 5.1);
  k.tl.to({}, { duration: 0.01 }, end - 0.01);
  return { timeline: k.tl, marks: T };
}
