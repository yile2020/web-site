import { dock, segment, systems, tall, wide, links, type NodeId } from '../../components/scene/ontology-map';
import { Kit, type Scene } from './kit';

const T = [0, 6, 14, 23.4, 32.6];

export default function ontology(root: SVGSVGElement): Scene {
  const k = new Kit(root);
  const map = root.viewBox.baseVal.width === tall.width ? tall : wide;
  const you = map.tall ? 'you-tall' : 'you';
  const [, two, three, four, end] = T;
  const nodes: NodeId[] = ['order', 'client', 'product', 'stock', 'buy', 'maker'];
  const tokens = systems.flatMap(({ items }, s) => items.map((item, i) => ({ ...item, s, x: map.system.at[s][0] + map.system.item(i)[0], y: map.system.at[s][1] + map.system.item(i)[1] })));
  const cups = tokens.filter(({ node }) => node === 'product');
  const others = tokens.filter(({ node }) => node !== 'product');
  /** 名字在图标右边还是下面，问号贴在图标的角上 */
  const corner = 20;

  // 开场：图还没有，只有三套系统
  k.open([...nodes, 'boat', 'answer', 'why', you, 'done', 'confirm', 'button', ...['order', 'product', 'stock', 'buy', 'maker'].map((id) => `tag-${id}`), ...links.flatMap((_, i) => [`line${i}`, `word${i}`]), 'lit1', 'lit2', 'lit3', 'lit4'], { autoAlpha: 0 });
  for (const id of nodes) if (id !== 'client') k.open(`${id} .ring`, { autoAlpha: 0 });
  k.open('curtain', { autoAlpha: 1 }).hide('curtain', 0.05, 0.4);

  // 一、三套系统一个个出现，同一个水杯叫三个名字
  systems.forEach((_, s) => {
    k.pop(`sys${s}`, 0.3 + s * 0.45, { from: 0.8 });
    tokens.filter((token) => token.s === s).forEach(({ id }, i) => k.pop(id, 0.6 + s * 0.45 + i * 0.14));
  });
  cups.forEach(({ id, x, y }, i) => {
    const at = 2.5 + i * 0.6;
    k.to(id, { scale: 1.16, duration: 0.25, ease: 'back.out(2)' }, at).jolt(id, at + 0.1, 2, 6).set(`ask${i + 1}`, { x: x + corner, y: y - corner }, at).pop(`ask${i + 1}`, at + 0.15, { scale: 0.62 });
  });
  k.to(cups.map(({ id }) => id), { scale: 1.1, duration: 0.35, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 4.5);

  // 二、别的先各就各位；三个水杯排到一起，认出是同一个，合成一个；再把关系连起来
  k.hide(['ask1', 'ask2', 'ask3'], two, 0.2).hide(['sys0', 'sys1', 'sys2'], two + 0.1, 0.4);
  const spot = (id: NodeId) => [dock(map, id)[0], map.at[id][1]] as const;
  others.forEach(({ id, node }, i) => {
    const at = two + 0.3 + i * 0.14;
    const [x, y] = spot(node);
    k.hide(`${id} .name`, at, 0.2).to(id, { x, y, duration: 0.8, ease: 'power2.inOut' }, at).pop(node, at + 0.72, { from: 0.7, duration: 0.4 }).hide(id, at + 0.86, 0.12);
  });
  cups.forEach(({ id }, i) => k.to(id, { x: map.cups[i][0], y: map.cups[i][1], scale: 1.25, duration: 0.8, ease: 'power2.inOut' }, two + 0.4 + i * 0.08));
  k.pop('same', two + 1.9).to(cups.map(({ id }) => id), { y: map.cups[0][1] - 8, duration: 0.18, yoyo: true, repeat: 3, ease: 'sine.inOut' }, two + 2);
  const [px, py] = spot('product');
  cups.forEach(({ id }, i) => k.hide(`${id} .name`, two + 3.3, 0.2).to(id, { x: px, y: py, scale: 1, duration: 0.75, ease: 'power2.inOut' }, two + 3.4 + i * 0.1).hide(id, two + 4.25 + i * 0.1, 0.1));
  k.hide('same', two + 3.5, 0.2).pop('product', two + 4.1, { from: 0.6, bounce: 2.4 });
  links.forEach((_, i) => k.set(`line${i}`, { scaleX: 0 }, two + 4.6 + i * 0.4).show(`line${i}`, two + 4.6 + i * 0.4, 0.05).to(`line${i}`, { scaleX: 1, duration: 0.45, ease: 'power2.inOut' }, two + 4.6 + i * 0.4).show(`word${i}`, two + 4.9 + i * 0.4, 0.3));

  // 三、有人来问，船从订单出发，一站站找过去
  k.pop(you, three, { scale: map.tall ? 0.33 : 0.4 }).mood('asker', 'ask', three + 0.1).pop('why', three + 0.4).blink('asker', [three + 2.2, three + 5.4, four + 1.6, four + 5]);
  k.to(['client', 'line0', 'word0'], { opacity: 0.4, duration: 0.4 }, three + 1);
  const stop = (id: NodeId, at: number) => k.set(`${id} .ring`, { autoAlpha: 0 }, at).show(`${id} .ring`, at, 0.2).to(id, { scale: 1.06, duration: 0.16, yoyo: true, repeat: 1 }, at).pop(`tag-${id}`, at + 0.2);
  /** 船沿着第 i 条线开过去：横着走时先落到水面再起来，后面留下一道亮线 */
  const sail = (i: number, at: number, duration = 1) => {
    const [, to] = links[i];
    const { flat } = segment(map, links[i][0], to);
    const [x, y] = dock(map, to);
    k.set(`lit${i}`, { scaleX: 0 }, at).show(`lit${i}`, at + 0.05, 0.05).to(`lit${i}`, { scaleX: 1, duration: duration * 0.8, ease: 'sine.inOut' }, at + duration * 0.15);
    k.to('boat', { x, duration, ease: 'sine.inOut' }, at);
    if (flat) k.to('boat', { y: map.at[to][1] - (map.tall ? 16 : 20), duration: duration / 2, ease: 'sine.inOut' }, at).to('boat', { y, duration: duration / 2, ease: 'sine.inOut' }, at + duration / 2);
    else k.to('boat', { y, duration, ease: 'sine.inOut' }, at);
    k.to('boat .hull', { rotation: 9, duration: duration * 0.4, ease: 'sine.inOut' }, at).to('boat .hull', { rotation: 0, duration: 0.5, ease: 'back.out(2)' }, at + duration * 0.7);
    stop(to, at + duration);
  };
  const [ox, oy] = dock(map, 'order');
  k.set('boat', { x: ox, y: oy }, three + 1.2).pop('boat', three + 1.3);
  stop('order', three + 1.6);
  sail(1, three + 2.7);
  sail(2, three + 4.6);
  sail(3, three + 6.5);
  k.mood('asker', 'flat', three + 5.8).to(['stock', 'buy'], { scale: 1.05, duration: 0.25, yoyo: true, repeat: 3, ease: 'sine.inOut' }, three + 8.2);

  // 四、答案和依据；按钮等本人点，点了船才开去供应商
  const [ax, ay] = map.answer;
  k.to(['client', 'line0', 'word0'], { opacity: 1, duration: 0.4 }, four).set('answer', { x: ax, y: ay + 60 }, four).show('answer', four + 0.1, 0.25).to('answer', { y: ay, duration: 0.55, ease: 'back.out(1.3)' }, four + 0.1).mood('asker', 'smile', four + 1);
  const [bx, by] = map.tall ? [-112, 44] : [226, -18];
  k.pop('button', four + 1.7).show('confirm', four + 2.1, 0.3);
  k.to('button', { scale: 1.05, duration: 0.3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, four + 2.5);
  k.tap('tap', bx, by, four + 4.2, 'button').pop('done', four + 4.5, { scale: map.tall ? 0.6 : 0.66 }).nod('asker', four + 4.4);
  sail(4, four + 5.1, 1.1);
  k.mood('asker', 'grin', four + 6.4).nod('asker', four + 6.6, 2);
  k.tl.to({}, { duration: 0.01 }, end - 0.01);
  return { timeline: k.tl, marks: T };
}
