/** 场景页讲解动画的播放：进到屏幕里自动放一遍，离开就停，点句子跳到那一幕。
    用户自己暂停过，就不再自动放；设了减少动态效果，只切到每一幕放完的画面 */
import { playerButton } from '#data/ui';
import type { Scene } from './scenes/kit.ts';

const scenes = import.meta.glob<{ default: (root: SVGSVGElement) => Scene }>(['./scenes/*.ts', '!./scenes/kit.ts']);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function setup(section: HTMLElement) {
  const load = scenes[`./scenes/${section.dataset.scene}.ts`];
  if (!load) return;
  const find = <T extends Element>(selector: string) => section.querySelector<T>(selector)!;
  const stage = find<SVGSVGElement>('.stage');
  const player = find<HTMLElement>('.player');
  const play = find<HTMLButtonElement>('.play');
  const steps = [...section.querySelectorAll<HTMLButtonElement>('ol button')];
  const bars = [...section.querySelectorAll<HTMLElement>('.progress b')];
  const caption = [find('.now b'), find('.now em'), find('.now span')];

  let scene: Scene | undefined;
  let loading: Promise<Scene> | undefined;
  let current = -1;
  /** 用户自己按了暂停 */
  let stopped = false;
  let visible = false;

  const ready = () => (loading ??= load().then(({ default: build }) => {
    scene = build(stage);
    // 先从头到尾算一遍，之后跳到哪一幕都是对的，播放时也不用现算
    scene.timeline.progress(1, true).progress(0, true);
    scene.timeline.eventCallback('onUpdate', draw).eventCallback('onComplete', label);
    return ((section as HTMLElement & { scene?: Scene }).scene = scene);
  }).catch((error) => { loading = undefined; throw error; }));

  function draw() {
    const { timeline, marks } = scene!;
    const time = timeline.time();
    bars.forEach((bar, i) => { bar.style.transform = `scaleX(${Math.min(1, Math.max(0, (time - marks[i]) / (marks[i + 1] - marks[i])))})`; });
    const step = marks.slice(1, -1).filter((mark) => time >= mark - 0.01).length;
    if (step === current) return;
    current = step;
    steps.forEach((button, i) => (i === step ? button.setAttribute('aria-current', 'step') : button.removeAttribute('aria-current')));
    caption[0].textContent = `${step + 1}. ${steps[step].querySelector('b')!.textContent}`;
    caption[1].textContent = steps[step].closest('div')!.querySelector('h3')!.textContent;
    caption[2].textContent = steps[step].querySelector('small')!.textContent;
  }

  function label() {
    const { timeline } = scene!;
    const ended = timeline.progress() === 1;
    const playing = !timeline.paused() && !ended;
    section.classList.toggle('playing', playing);
    section.classList.toggle('ended', ended);
    play.lastElementChild!.textContent = playing ? playerButton.pause : ended ? playerButton.again : playerButton.play;
  }

  function start(from?: number) {
    const { timeline } = scene!;
    if (from === undefined) timeline.play();
    // 0 秒是静态画面，从头放时越过它
    else timeline.play(Math.max(0.001, from));
    draw();
    label();
  }
  function pause() {
    scene?.timeline.pause();
    if (scene) label();
  }
  /** 该不该自己放起来 */
  function auto() {
    if (!visible || document.hidden) return pause();
    if (calm.matches || stopped) return;
    ready().then(({ timeline }) => { if (visible && !stopped && !document.hidden && timeline.progress() < 1) start(); }, () => {});
  }

  play.addEventListener('click', async () => {
    const { timeline } = await ready();
    const playing = !timeline.paused() && timeline.progress() < 1;
    stopped = playing;
    if (playing) pause();
    else start(timeline.progress() === 1 ? 0 : undefined);
  });
  steps.forEach((button, i) => button.addEventListener('click', async () => {
    const { timeline, marks } = await ready();
    stopped = false;
    if (calm.matches) {
      timeline.pause(marks[i + 1] - 0.02);
      draw();
      label();
    } else start(marks[i]);
    // 手机上句子排在画面下面，点了要能看到画面
    const box = player.getBoundingClientRect();
    if (box.top < 0) player.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
  }));

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    auto();
  }, { threshold: 0.6, rootMargin: '0px 0px -60px 0px' }).observe(stage);
  document.addEventListener('visibilitychange', auto);
  calm.addEventListener('change', () => (calm.matches ? pause() : auto()));
}

/** 页面先加载完，画面快到时再下载动画 */
function begin() {
  document.querySelectorAll<HTMLElement>('[data-scene]').forEach((section) => {
    new IntersectionObserver(([entry], watcher) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      setup(section);
    }, { rootMargin: '400px 0px' }).observe(section);
  });
}
if (document.readyState === 'complete') begin();
else addEventListener('load', begin, { once: true });
