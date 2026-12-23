/** 首页首屏以下的动画，只由 index.astro 加载。
    起始状态全在这里设，没有这段脚本时页面就是动画结束后的样子。
    淡入改自 Magic UI 的 blur-fade，卡片柔光改自 magic-card（MIT，见 THIRD-PARTY.md） */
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

    // 智能体那段对话：步骤按先后亮起，只走一次。没亮的也看得清
    const run = document.querySelector('.agent-run')!;
    if (below(run)) {
      const steps = gsap.timeline({ paused: true }).from(run.querySelectorAll('li'), { opacity: 0.4, y: 8, duration: 0.45, stagger: 0.4, ease: 'power1.out', clearProps: 'opacity,transform' });
      once(run, 25, () => steps.play());
    }

    // 示意图露出大半时播一次，鼠标移到卡片上再播一次。动画写在 Mock.astro 里
    const listeners = new AbortController();
    const mocks = all('.scenario-grid .mock');
    // 快到时才停到起始状态，滚过去了就停掉。五张同时在播的话，手机快速滚动会变慢
    const near = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target, boundingClientRect } of entries) {
        if (isIntersecting && !target.classList.contains('play')) {
          target.classList.add('play', 'hold');
          once(target, 30, () => target.classList.remove('hold'));
        } else if (!isIntersecting && boundingClientRect.bottom <= 0) {
          target.classList.remove('play', 'hold');
          near.unobserve(target);
        }
      }
    }, { rootMargin: '0px 0px 40% 0px' });
    observers.push(near);
    for (const mock of mocks) {
      if (below(mock)) near.observe(mock);
      mock.closest('article')!.addEventListener('pointerenter', (event) => {
        if ((event as PointerEvent).pointerType !== 'mouse' || mock.getAnimations({ subtree: true }).length > 0) return;
        mock.classList.remove('play');
        void mock.offsetWidth; // 让浏览器先认下去掉的类，再加回来才会重播
        mock.classList.add('play');
      }, listeners);
    }

    const build = document.querySelector('.build-art')!;
    if (below(build)) {
      const line = gsap.timeline({ paused: true }).from(build.querySelectorAll('i'), { scaleX: 0, transformOrigin: '0 50%', duration: 0.45, stagger: 0.45, ease: 'none', clearProps: 'transform' });
      once(build, 20, () => line.play());
    }

    return () => {
      observers.forEach((observer) => observer.disconnect());
      listeners.abort();
      mocks.forEach((mock) => mock.classList.remove('play', 'hold'));
    };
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
