/** 首屏的航迹：一束线从左下汇合，向右上散开，缓缓流动，几处光点沿线跑，跟着鼠标轻轻起伏。
    画不出来或没有这段脚本时，显示 Backdrop 里静态的那几条线 */

/** 沿线跑的光：第几条线，跑一趟几秒，起始错开几秒 */
const pulses = [[0, 7, 0], [4, 9, 3.1], [9, 11, 5.4], [15, 10, 1.7], [22, 12, 7.2]] as const;

/** 返回停止函数，调用后回到静态画面 */
export function drawTrails(hero: HTMLElement) {
  const canvas = hero.querySelector('canvas')!;
  const context = canvas.getContext('2d');
  if (!context) return () => {};

  let width = 0;
  let height = 0;
  let lines = 0;
  let segments = 0;
  let time = 0;
  let last = 0;
  let frame = 0;
  let pointer = 0;
  let pull = 0;
  let hovering = false;

  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.5);
    width = hero.offsetWidth;
    height = hero.offsetHeight;
    lines = width < 900 ? 16 : 30;
    segments = width < 900 ? 28 : 64;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context!.scale(ratio, ratio);
    draw();
  }

  /** 第 line 条线在横向 t（0 到 1）处的高度 */
  function trail(t: number, line: number) {
    const k = line / (lines - 1);
    const base = 0.955 - 0.395 * t ** 2.35;
    const fan = k * (0.012 + 0.4 * t ** 1.7);
    const wave = (0.004 + 0.016 * t) * Math.sin(t * 5.2 + k * 3.4 - time * 0.55) + (0.002 + 0.01 * t) * Math.sin(t * 11 - k * 5 + time * 0.38);
    const near = pull * 0.05 * Math.exp(-((t - pointer) ** 2) / 0.012) * Math.sin(k * 5 - time * 1.6);
    return (base + fan + wave + near) * height;
  }

  function stroke(line: number, from: number, to: number, steps: number) {
    context!.beginPath();
    for (let step = 0; step <= steps; step++) {
      const t = from + ((to - from) * step) / steps;
      context!.lineTo(t * width, trail(t, line));
    }
    context!.stroke();
  }

  function draw() {
    const g = context!;
    g.clearRect(0, 0, width, height);

    // 前 1.6 秒从左边长出来
    const reach = 1 - (1 - Math.min(time / 1.6, 1)) ** 3;
    for (let line = lines - 1; line >= 0; line--) {
      const k = line / (lines - 1);
      g.strokeStyle = line % 5 === 4 ? `rgb(10 37 64 / ${0.2 - 0.1 * k})` : `rgb(0 175 160 / ${0.62 - 0.46 * k})`;
      g.lineWidth = line === 0 ? 1.8 : 1;
      stroke(line, 0, reach, segments);
    }
    if (reach < 1) return;

    for (const [line, duration, offset] of pulses) {
      if (line >= lines) continue;
      const head = (((time + offset) % duration) / duration) * 1.35 - 0.15;
      const from = Math.max(head - 0.13, 0);
      const to = Math.min(head, 1);
      if (to <= from) continue;
      const light = g.createLinearGradient(from * width, 0, to * width, 0);
      light.addColorStop(0, 'rgb(34 221 203 / 0)');
      light.addColorStop(0.85, `rgb(34 221 203 / ${line === 0 ? 1 : 0.75})`);
      light.addColorStop(1, 'rgb(34 221 203 / 0)');
      g.strokeStyle = light;
      // 先画一条宽而淡的当光晕
      for (const [lineWidth, alpha] of [[9, 0.16], [2.4, 1]] as const) {
        g.lineWidth = lineWidth;
        g.globalAlpha = alpha;
        stroke(line, from, to, 18);
      }
      g.globalAlpha = 1;
    }
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    // 高刷新率的屏幕也只画 60 帧左右，水流很慢，多画看不出来
    if (now - last < 12) return;
    // 停过再继续时接着原来的位置走，不跳
    time += Math.min((now - last) / 1000, 0.1);
    last = now;
    pull += ((hovering ? 1 : 0) - pull) * 0.05;
    draw();
  }

  canvas.hidden = false;
  const sizes = new ResizeObserver(resize);
  sizes.observe(hero);
  // 离开画面就停；切到别的标签页时浏览器会停掉 requestAnimationFrame
  const watcher = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (!entry!.isIntersecting) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  });
  watcher.observe(hero);

  const listeners = new AbortController();
  hero.addEventListener('pointermove', (event) => {
    pointer = event.clientX / width;
    hovering = true;
  }, listeners);
  hero.addEventListener('pointerleave', () => { hovering = false; }, listeners);

  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    watcher.disconnect();
    listeners.abort();
    canvas.hidden = true;
  };
}
