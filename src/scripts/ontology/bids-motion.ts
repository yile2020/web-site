/** 采购询价多出来的动作：询价单一张张出来、逐张检查、报价拆封、选定、记录一条条写下 */
import { asked, every, find, type Makers } from './motion';

/** 手机上先切到地图，看完变化再切回对话 */
const trip = (tl: gsap.core.Timeline, { phone, front }: { phone: boolean; front: (map: boolean) => void }, back: number) => { if (phone) tl.call(front, [true], 0).call(front, [false], back); };

export const makers: Makers = {
  rfqs(tl, { frame }) {
    const cards = every(frame, '.thing:is([data-id=box], [data-id=tape], [data-id=film])');
    tl.from(find(frame, '.thing[data-id=request]'), { opacity: 0, duration: 0.3 }, 0)
      .from(every(frame, '.edge[data-id^=request-]'), { opacity: 0, duration: 0.25, stagger: 0.08 }, 0.3)
      .from(cards, { opacity: 0, x: -10, duration: 0.35, stagger: 0.25 }, 0.4)
      .from(every(frame, '.edge[data-id^=rfq-]'), { opacity: 0, duration: 0.25 }, 1.4)
      .from(every(frame, '.thing.quote, .maker'), { opacity: 0, x: -10, duration: 0.3, stagger: 0.09 }, 1.5);
  },
  ask(tl, scene) {
    asked(tl, scene);
    // 三张单一张张查过去
    const rows = every(find(scene.frame, '.talk')!.lastElementChild!, '.sheet-of label, .sheet-of .blocked');
    if (rows.length) tl.from(rows, { opacity: 0, x: -8, duration: 0.25, stagger: 0.24 }, tl.duration() - 0.35);
  },
  unseal(tl, scene) {
    const { frame, settle } = scene;
    trip(tl, scene, 1.7);
    const stages = every(frame, '.stage-of.opened');
    const values = every(frame, '.thing.quote .row');
    tl.from(stages, { backgroundColor: '#eef3f4', color: '#3d5468', scale: 0.85, duration: 0.35, stagger: 0.12 }, 0.15)
      .from(values, { opacity: 0, y: 9, duration: 0.35, stagger: 0.18 }, 0.45)
      .fromTo(values, { backgroundColor: 'rgba(0,175,160,.18)' }, { backgroundColor: 'rgba(0,175,160,0)', duration: 0.7, stagger: 0.18, clearProps: 'backgroundColor' }, 0.45)
      .call(settle, [], 0.5);
  },
  award(tl, scene) {
    const { frame, settle } = scene;
    trip(tl, scene, 1.6);
    const line = every(frame, '.edge.lit i').find((node) => node.offsetParent);
    if (line) tl.from(line, { scaleX: 0, duration: 0.25 }, 0.1);
    tl.from(find(frame, '.thing.quote.chosen'), { backgroundColor: '#fff', duration: 0.5 }, 0.3)
      .from(every(frame, '.thing.quote.passed'), { opacity: 1, duration: 0.5 }, 0.3)
      .from(every(frame, '.offers .chosen .sent'), { opacity: 0, duration: 0.3 }, 0.3)
      .call(settle, [], 0.3);
  },
  record(tl, { frame, settle }) {
    tl.call(settle, [], 0).from(every(frame, '.events li'), { opacity: 0, y: 8, duration: 0.35, stagger: { each: 0.35, from: 'end' } }, 0.1);
  },
};
