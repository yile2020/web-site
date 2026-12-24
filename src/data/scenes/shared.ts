/** 动画公用部件上的字，以及按语言怎么算字宽 */
export const shared = { cabinet: '资料柜', old: '旧', mismatch: '对不上' };

/** 一行字多宽。中文按一个字一格估，写 null，由各部件自己算 */
export const measure = null as ((text: string, size: number) => number) | null;
