/** 「业务本体」关系图的位置。电脑横着排，手机竖着排，画面（scenes/Ontology.astro）和动作（scripts/scenes/ontology.ts）共用 */
export type NodeId = 'order' | 'client' | 'product' | 'stock' | 'buy' | 'maker';
type Point = readonly [number, number];

export const names: Record<NodeId, string> = { order: '订单', client: '客户', product: '产品', stock: '库存', buy: '采购单', maker: '供应商' };
/** 每个节点的底色 */
export const tones: Record<NodeId, string> = { order: '#007a70', client: '#3d6d92', product: '#d6ecf5', stock: '#c0761a', buy: '#7a5c8f', maker: '#4a6078' };

/** 从哪里连到哪里，线上写的是关系 */
export const links = [
  ['order', 'client', '谁下的'],
  ['order', 'product', '买了什么'],
  ['product', 'stock', '还有多少'],
  ['stock', 'buy', '不够就补'],
  ['buy', 'maker', '向谁买'],
] as const;

/** 三套系统里各自记的东西。同一个水杯有三个名字 */
export const systems: { title: string; items: { id: string; node: NodeId; name: string }[] }[] = [
  { title: '订单系统', items: [{ id: 't-order', node: 'order', name: '1024 号单' }, { id: 't-client', node: 'client', name: '街角小店' }, { id: 'cup1', node: 'product', name: '蓝色水杯' }] },
  { title: '仓库系统', items: [{ id: 't-stock', node: 'stock', name: '存货 20' }, { id: 'cup2', node: 'product', name: '杯-07' }] },
  { title: '采购表格', items: [{ id: 't-buy', node: 'buy', name: '35 号采购' }, { id: 't-maker', node: 'maker', name: '城东杯厂' }, { id: 'cup3', node: 'product', name: 'B7 蓝杯' }] },
];

export interface Layout {
  tall: boolean;
  width: number;
  height: number;
  /** 节点：高度、名字的字号 */
  node: { height: number; size: number };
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

export const wide: Layout = {
  tall: false, width: 720, height: 500,
  node: { height: 68, size: 28 },
  at: { order: [110, 138], product: [360, 138], stock: [610, 138], buy: [610, 288], maker: [360, 288], client: [110, 288] },
  system: { at: [[125, 285], [360, 285], [595, 285]], width: 216, height: 290, item: (i) => [-70, -62 + i * 76] },
  cups: [[92, 430], [322, 430], [522, 430]], same: [360, 366],
  answer: [360, 423], lift: 18,
};
export const tall: Layout = {
  tall: true, width: 480, height: 516,
  node: { height: 56, size: 24 },
  at: { order: [118, 114], client: [362, 114], product: [118, 204], stock: [362, 204], buy: [362, 294], maker: [118, 294] },
  system: { at: [[240, 140], [240, 286], [240, 432]], width: 452, height: 136, item: (i) => [-146 + i * 146, 6] },
  cups: [[96, 442], [240, 442], [384, 442]], same: [240, 376],
  answer: [240, 434], lift: 14,
};

export const nodeWidth = ({ node }: Layout, id: NodeId) => node.height + names[id].length * node.size + 20;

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
