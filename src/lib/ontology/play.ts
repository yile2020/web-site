/** 自动播放和续播，两个例子共用：一拍一个动作，画面都由动作推出来。访客随时可以接手，再从他的状态续上。
    改了要跑 npm test */

/** do 里除了末尾那个，都是一开始就做；末尾那个等 wait 秒、按钮按下以后才做 */
export interface Beat<Action = { do: string }, Line extends string = string> { part: number; do: Action[]; motion: string; /** 这一拍一共多少秒 */ time: number; wait: number; line: Line }

interface Script<S, A extends { do: string }, L extends string, T> {
  beats: Beat<A, L>[];
  begin: (tables: T) => S;
  act: (state: S, action: A) => S;
  /** 这个状态是从哪几张表开始的 */
  base: (state: S) => T;
  /** 会影响后面几拍的东西；只是看看、多问几句，不该算进来 */
  work: (state: S, part: number) => unknown;
  /** 访客动过以后，还能不能留着他的状态往下走，从哪一拍走。续不上就返回 undefined */
  onward: (state: S, where: { parts: number[]; at: (line: L) => number }) => { state: S; next: number } | undefined;
}

export function createTour<S, A extends { do: string }, L extends string, T>({ beats, begin, act, base, work, onward }: Script<S, A, L, T>) {
  const total = beats.reduce((sum, { time }) => sum + time, 0);
  /** 每一段从哪一拍开始 */
  const parts = [...new Set(beats.map(({ part }) => part))].map((part) => beats.findIndex((beat) => beat.part === part));
  const at = (line: L) => beats.findIndex((beat) => beat.line === line);
  /** 要记时间的动作，类型里都有 time */
  const stamp = (step: A, time: string): A => (['adopt', 'unseal', 'award'].includes(step.do) ? { ...step, time } : step);
  const play = (state: S, i: number, time = '') => beats[i]!.do.reduce((now, step) => act(now, stamp(step, time)), state);
  /** 按下按钮以前先做的那几步 */
  const ready = (state: S, i: number) => (beats[i]!.wait ? beats[i]!.do.slice(0, -1).reduce(act, state) : state);
  /** 从头按脚本走到第 i 拍以后的样子；-1 是还没开始 */
  function canonical(tables: T, i: number, time = '') {
    let state = begin(tables);
    for (let k = 0; k <= i; k += 1) state = play(state, k, time);
    return state;
  }
  /** 接着播放：before 是接手那一刻的状态，now 是访客操作以后的，i 是播到的那一拍。返回从哪个状态、哪一拍接着走 */
  function resume(before: S, now: S, i: number): { state: S; next: number } {
    if (i < 0) return { state: begin(base(now)), next: 0 };
    const { part } = beats[i]!;
    // 走完以后没动过什么，从头再放
    if (JSON.stringify(work(before, part)) === JSON.stringify(work(now, part))) return i + 1 < beats.length ? { state: now, next: i + 1 } : { state: begin(base(now)), next: 0 };
    return onward(now, { parts, at }) ?? { state: canonical(base(now), parts[part]! - 1), next: parts[part]! };
  }
  return { beats, total, parts, at, play, ready, canonical, resume };
}
