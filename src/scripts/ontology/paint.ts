/** 把算好的样子画到已有的图上：只改字和状态，不重建 */
import { describe, spots, type Picture } from '../../lib/ontology/picture';
import type { NodeId } from '../../lib/ontology/rules';

export function paint(svg: SVGSVGElement, picture: Picture) {
  for (const part of svg.querySelectorAll<SVGGElement>('[data-id]')) {
    const id = part.dataset.id!;
    part.classList.toggle('lit', (picture.path as string[]).includes(id));
    const write = (selector: string, text: string) => { const node = part.querySelector(selector); if (node) node.textContent = text; };
    if ((spots as string[]).includes(id)) {
      const spot = picture.spots[id as (typeof spots)[number]];
      part.dataset.look = spot.look;
      write('[data-text]', spot.text);
    } else if (id in picture.nodes) {
      const node = picture.nodes[id as NodeId];
      write('[data-extra]', node.extra);
      write('[data-fact]', node.fact);
    }
  }
  if (svg.hasAttribute('aria-label')) svg.setAttribute('aria-label', describe(picture));
}
