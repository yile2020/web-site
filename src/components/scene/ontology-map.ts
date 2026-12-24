/** 「业务本体」关系图的位置。电脑横着排，手机竖着排，画面（scenes/Ontology.astro）和动作（scripts/scenes/ontology.ts）共用。
    字和跟着字数变的尺寸在 data/scenes/ontology.ts */
import { fit, text } from '#data/scenes/ontology';
import { measure } from '#data/scenes/shared';

export type NodeId = 'order' | 'client' | 'product' | 'stock' | 'buy' | 'maker';
type Point = readonly [number, number];

export const names: Record<NodeId, string> = text.names;
/** 每个节点的底色 */
export const tones: Record<NodeId, string> = { order: '#007a70', client: '#3d6d92', product: '#d6ecf5', stock: '#c0761a', buy: '#7a5c8f', maker: '#4a6078' };

/** 从哪里连到哪里，线上写的是关系 */
export const links = [
  ['order', 'client', text.links[0]],
  ['order', 'product', text.links[1]],
  ['product', 'stock', text.links[2]],
  ['stock', 'buy', text.links[3]],
  ['buy', 'maker', text.links[4]],
] as const;

/** 三套系统里各自记的东西。同一个水杯有三个名字 */
export const systems: { title: string; items: { id: string; node: NodeId; name: string }[] }[] = [
  { title: text.systems[0], items: [{ id: 't-order', node: 'order', name: text.items[0][0] }, { id: 't-client', node: 'client', name: text.items[0][1] }, { id: 'cup1', node: 'product', name: text.items[0][2] }] },
  { title: text.systems[1], items: [{ id: 't-stock', node: 'stock', name: text.items[1][0] }, { id: 'cup2', node: 'product', name: text.items[1][1] }] },
  { title: text.systems[2], items: [{ id: 't-buy', node: 'buy', name: text.items[2][0] }, { id: 't-maker', node: 'maker', name: text.items[2][1] }, { id: 'cup3', node: 'product', name: text.items[2][2] }] },
];

export interface Layout {
  tall: boolean;
  width: number;
  height: number;
  /** 节点：高度、名字的字号，名字分两行时用 small */
  node: { height: number; size: number; small: number };
  at: Record<NodeId, Point>;
  /** 三个系统的中心和大小；里面第 i 样东西离中心多远 */
  system: { at: Point[]; width: number; height: number; item: (i: number) => Point };
  /** 三个水杯排在一起认的地方 */
  cups: Point[];
  same: Point;
  answer: Point;
  /** 船停在节点左上角时，离节点上边多高 */
  lift: number;
}

const [left, middle, right] = fit.wide.columns;
export const wide: Layout = {
  tall: false, width: 720, height: 500,
  node: { height: 68, size: fit.wide.size, small: fit.wide.small },
  at: { order: [left, 138], product: [middle, 138], stock: [right, 138], buy: [right, 288], maker: [middle, 288], client: [left, 288] },
  system: { at: [[125, 285], [360, 285], [595, 285]], width: 216, height: 290, item: (i) => [-70, -62 + i * 76] },
  cups: fit.wide.cups.map((x) => [x, 430] as const), same: [360, 366],
  answer: [360, 423], lift: 18,
};
const [near, far] = fit.tall.columns;
export const tall: Layout = {
  tall: true, width: 480, height: 516,
  node: { height: 56, size: fit.tall.size, small: fit.tall.small },
  at: { order: [near, 114], client: [far, 114], product: [near, 204], stock: [far, 204], buy: [far, 294], maker: [near, 294] },
  system: { at: [[240, 140], [240, 286], [240, 432]], width: 452, height: 136, item: (i) => [-146 + i * 146, 6] },
  cups: fit.tall.cups.map((x) => [x, 442] as const), same: [240, 376],
  answer: [240, 434], lift: 14,
};

export const nodeSize = ({ node }: Layout, id: NodeId) => (names[id].includes('\n') ? node.small : node.size);
export const nodeWidth = (map: Layout, id: NodeId) => map.node.height + (measure?.(names[id], nodeSize(map, id)) ?? names[id].length * nodeSize(map, id)) + 20;

/** 一条线：起点、方向、长度，从节点的边上开始 */
export function segment(map: Layout, from: NodeId, to: NodeId) {
  const [x1, y1] = map.at[from];
  const [x2, y2] = map.at[to];
  const flat = y1 === y2;
  const way = Math.sign(flat ? x2 - x1 : y2 - y1);
  const edge = (id: NodeId) => (flat ? nodeWidth(map, id) : map.node.height) / 2;
  return {
    flat,
    x: flat ? x1 + way * edge(from) : x1,
    y: flat ? y1 : y1 + way * edge(from),
    turn: flat ? (way > 0 ? 0 : 180) : 90 * way,
    length: Math.abs(flat ? x2 - x1 : y2 - y1) - edge(from) - edge(to),
  };
}
/** 船停在某个节点上的位置 */
export const dock = (map: Layout, id: NodeId): Point => [map.at[id][0] - nodeWidth(map, id) / 2 + map.node.height / 2, map.at[id][1] - map.node.height / 2 - map.lift];
