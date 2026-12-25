/** 图上的动画：答案沿着哪些点和线找出来，新的一处从哪里长出来。
    画面先直接变成最终的样子，这里只补上过程；一次不超过 1 秒，下一步来了就跳到底 */
import { gsap } from 'gsap';
import type { PartId, Spot } from '../../lib/ontology/rules';

let running: gsap.core.Timeline | undefined;
export const finish = () => { running?.progress(1).kill(); running = undefined; };
const part = (svg: Element, id: string) => svg.querySelector(`[data-id="${id}"]`)!;

/** 依次亮起 */
export function light(svg: Element, path: PartId[]) {
  finish();
  const each = Math.min(0.14, 0.7 / Math.max(1, path.length));
  const tl = gsap.timeline({ defaults: { ease: 'power1.out' } });
  path.forEach((id, i) => {
    const group = part(svg, id);
    const at = i * each;
    const glow = group.querySelector('.glow');
    if (glow) tl.fromTo(glow, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.2, clearProps: 'strokeDashoffset' }, at);
    const box = group.querySelector('.card, .chip rect');
    if (box) tl.from(box, { stroke: '#cfdfe2', strokeWidth: 1.5, duration: 0.2, clearProps: 'stroke,strokeWidth' }, at);
  });
  running = tl;
}

/** 从连着的那个点上长出来 */
export function grow(svg: Element, spot: Spot) {
  finish();
  const group = part(svg, spot);
  running = gsap.timeline()
    .from(group.querySelector('.stem'), { opacity: 0, duration: 0.2, clearProps: 'opacity' })
    .from(group.querySelector('.chip'), { scale: 0.7, opacity: 0, transformOrigin: '50% 50%', duration: 0.35, ease: 'back.out(1.6)', clearProps: 'all' }, 0.1);
}
