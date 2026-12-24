/** 多套系统动画里的字 */
export const text = {
  shop: '商城',
  depot: '仓库',
  bank: '财务',
  slip: '单',
  copy: '订单',
  one: '1 单',
  two: '2 单',
  have: '有货',
  none: '空的',
  sorry: '对不起，没货了',
  price: '价格',
  stock: '数量',
  paid: '收款',
  mine: '听我的',
  dup: '来过了',
  wait: '等一下',
  help: '请人看',
  row: (n: number) => `${n} 号单`,
  miss: '差 1 张',
};

/** 跟着字数变的尺寸：管道里的单子和手里的单子 [左边, 宽]，管道里排队隔多远，重复的那张停在哪，
    门口数字牌离房子中线多远、多高，账本抬头的 [中心, 字号] */
export const fit = { slip: [-24, 46], copy: [-34, 64], gap: 58, stop: 334, count: [66, 266], book: [14, 29] };
