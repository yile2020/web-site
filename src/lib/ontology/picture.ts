/** 把业务本体变成图上的样子：每个点写什么，三处补进去的现在是什么状态。构建时和浏览器里用同一份 */
import { graph } from '#data/ontology-demo';
import { ask, type NodeId, type Ontology, type PartId, type Spot, type Tables } from './rules';

/** none 不画；gap 指出缺口；skip 问过、没人确认；draft 草稿；bad 被考试拦下；on 已经在图上；apart 确认过，但两样东西不相干 */
export type Look = 'none' | 'gap' | 'skip' | 'draft' | 'bad' | 'on' | 'apart';
export interface Picture {
  nodes: Record<NodeId, { extra: string; fact: string }>;
  spots: Record<Spot, { look: Look; text: string }>;
  /** 答案依次用到的 */
  path: PartId[];
}
export const spots: Spot[] = ['note', 'link', 'action'];

/** 补进去的那一处写什么；还没补时返回 undefined */
export function added(tables: Tables, { held, same, remind }: Ontology, spot: Spot) {
  if (spot === 'note') return held && graph.note[held];
  if (spot === 'action') return remind && graph.action[remind];
  const code = same[tables.buy.item];
  return code === undefined ? undefined : code === null ? graph.link.no : graph.link.yes(tables.buy.due);
}

export function picture(tables: Tables, ontology: Ontology, looks: Partial<Record<Spot, Look>> = {}, path: PartId[] = []): Picture {
  const facts = graph.facts(tables);
  const extra = graph.extra(tables);
  const free = ask('free', tables, ontology).value;
  const nodes = Object.fromEntries((Object.keys(graph.nodes) as NodeId[]).map((id) => [id, { fact: facts[id], extra: extra[id] ?? (id === 'stock' && free !== null ? graph.left(Number(free)) : '') }])) as Picture['nodes'];
  return {
    nodes,
    spots: Object.fromEntries(spots.map((spot) => {
      const text = added(tables, ontology, spot);
      return [spot, { look: looks[spot] ?? (!text ? 'none' : text === graph.link.no ? 'apart' : 'on'), text: text ?? graph.gaps[spot] }];
    })) as Picture['spots'],
    path,
  };
}

/** 图的文字说明，给读屏 */
export const describe = ({ nodes, spots: all }: Picture) => graph.label(
  (Object.keys(nodes) as NodeId[]).map((id) => [graph.nodes[id], nodes[id].extra, nodes[id].fact].filter(Boolean).join(' ')).join('；'),
  spots.filter((spot) => ['on', 'apart'].includes(all[spot].look)).map((spot) => all[spot].text),
);
/** 答案从哪里来，写成一行字。只列点和补进去的，线不列 */
export const trail = (path: PartId[]) => path.flatMap((id) => (id in graph.nodes ? graph.nodes[id as NodeId] : graph.parts[id] ?? [])).join(' → ');
