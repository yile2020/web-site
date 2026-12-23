/** 首页首屏以下的动画，只由 index.astro 加载。
    起始状态全在这里设，没有这段脚本时页面就是动画结束后的样子。
    淡入改自 Magic UI 的 blur-fade，对话依次出现改自 animated-list，卡片柔光改自 magic-card（MIT，见 THIRD-PARTY.md） */
import { gsap } from 'gsap';

const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);

/** 返回还原函数，调用后全部回到最终画面 */
export function animateSections() {
  const media = gsap.matchMedia();

  media.add('all', (context) => {
    const observers: IntersectionObserver[] = [];

    /** 元素进到视口下沿以上 inset 处时播放一次；只露出一点就停住的，0.6 秒后也播放，不留半成品 */
    function once(element: Element, inset: number, play: () => void) {
      let played = false;
      const start = () => {
        if (played) return;
        played = true;
        watchers.forEach((watcher) => watcher.disconnect());
        context.add(play);
      };
      // 上边距放得很大：一下跳过去的元素也算进入过
      const watch = (bottom: number, seen: () => void) => {
        const watcher = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && seen(), { rootMargin: `100000px 0px -${bottom}% 0px` });
        watcher.observe(element);
        return watcher;
      };
      const watchers = [watch(inset, start), watch(0, () => context.add(() => gsap.delayedCall(0.6, start)))];
      observers.push(...watchers);
    }

    // 只处理还在视口下方的，已经看得见或已经滚过去的不动
    const below = (element: Element) => element.getBoundingClientRect().top >= innerHeight;

    const faded = all('.section:not(.deep) .head, #services li, .scenario-grid > :not(:first-child), .situations li, .process li:not(.build), main > .deep:last-child > .wrap').filter(below);
    gsap.set(faded, { opacity: 0.4, y: 12 });
    for (const element of faded) {
      once(element, 12, () => {
        const row = [...element.parentElement!.children].filter((item) => (item as HTMLElement).offsetTop === element.offsetTop);
        gsap.to(element, { opacity: 1, y: 0, duration: 0.5, delay: row.indexOf(element) * 0.08, ease: 'power1.out', clearProps: 'opacity,transform' });
      });
    }

    const chat = document.querySelector('.scenario-grid .chat')!;
    if (below(chat)) {
      const talk = gsap.timeline({ paused: true, defaults: { duration: 0.35, ease: 'power2.out' } });
      ['.ask', '.answer', '.source', '.actions'].forEach((part, i) => {
        talk.from(chat.querySelector(part), { opacity: 0, y: 8, scale: 0.94, clearProps: 'opacity,transform' }, i * 0.35);
      });
      once(chat, 30, () => talk.play());
    }

    const build = document.querySelector('.build-art')!;
    if (below(build)) {
      const line = gsap.timeline({ paused: true }).from(build.querySelectorAll('i'), { scaleX: 0, transformOrigin: '0 50%', duration: 0.45, stagger: 0.45, ease: 'none', clearProps: 'transform' });
      once(build, 20, () => line.play());
    }

    return () => observers.forEach((observer) => observer.disconnect());
  });

  media.add('(hover: hover) and (pointer: fine)', () => {
    const list = document.querySelector('#services ul')!;
    const listeners = new AbortController();
    for (const card of list.children) {
      const move = ['--x', '--y'].map((name) => gsap.quickTo(card, name, { duration: 0.35, ease: 'power3' }));
      const follow = (event: PointerEvent, jump: boolean) => {
        const { left, top } = card.getBoundingClientRect();
        [event.clientX - left, event.clientY - top].forEach((value, i) => jump ? move[i]!(value, value) : move[i]!(value));
      };
      card.addEventListener('pointerenter', (event) => follow(event as PointerEvent, true), listeners);
      card.addEventListener('pointermove', (event) => follow(event as PointerEvent, false), listeners);
    }
    list.classList.add('glow');
    return () => {
      listeners.abort();
      list.classList.remove('glow');
    };
  });

  return () => media.revert();
}
