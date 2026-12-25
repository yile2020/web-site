/** 水杯那个例子多出来的动作：三张表并在一起、认出同一个杯子、连成地图 */
import { every, find, type Makers } from './motion';

export const makers: Makers = {
  tables(tl, { frame }) {
    tl.from(every(frame, '.sheet'), { opacity: 0, y: 14, duration: 0.45, stagger: 0.16 }, 0).set(every(frame, '.pairs li'), { opacity: 0 }, 0)
      .fromTo(every(frame, '.sheet :is(.same, .odd)'), { backgroundColor: 'rgba(255,255,255,0)' }, { backgroundColor: 'rgba(255,255,255,0)', duration: 0.1 }, 0);
  },
  same(tl, { frame }) {
    const cups = every(frame, '.sheet .same');
    const pairs = every(frame, '.pairs li');
    tl.set(every(frame, '.sheet :is(.same, .odd)'), { clearProps: 'backgroundColor' }, 0)
      .from(cups, { backgroundColor: 'rgba(220,241,238,0)', duration: 0.35, stagger: 0.2 }, 0.05).fromTo(pairs[0]!, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 }, 0.45)
      .from(every(frame, '.sheet .odd'), { backgroundColor: 'rgba(253,240,210,0)', duration: 0.35 }, 0.95).fromTo(pairs[1]!, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 }, 1.05);
  },
  build(tl, { frame, phone }) {
    // 三张表各变成图上的两样东西，再把线连起来
    const width = find(frame, '.canvas')!.offsetWidth;
    const height = find(frame, '.canvas')!.offsetHeight;
    const column: Record<string, number> = { order: 0, client: 0, product: 1, stock: 1, buy: 2, maker: 2 };
    const box = find(frame, '.canvas')!.getBoundingClientRect();
    every(frame, '.thing').forEach((node, i) => {
      const rect = node.getBoundingClientRect();
      const c = column[node.dataset.id!]!;
      const target = phone ? [0.5, (c + 0.5) / 3] : [(c + 0.5) / 3, 0.42];
      tl.from(node, { x: box.left + width * target[0]! - rect.left - rect.width / 2, y: box.top + height * target[1]! - rect.top - rect.height / 2, opacity: 0, duration: 0.7, ease: 'power2.inOut' }, i * 0.05);
    });
    every(frame, '.edge:not(.stem)').forEach((node, i) => {
      const flat = node.offsetWidth > 6;
      tl.from(node, { scaleX: flat ? 0 : 1, scaleY: flat ? 1 : 0, transformOrigin: '0 0', duration: 0.3 }, 0.8 + i * 0.05);
    });
    tl.from(every(frame, '.aside'), { opacity: 0, duration: 0.3, stagger: 0.04 }, 0.95);
  },
};
