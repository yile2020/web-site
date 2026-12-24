/** 月底报表动画里的字 */
export const text = {
  orders: '订单',
  stock: '仓库',
  finance: '财务',
  late: '没到齐',
  full: '到齐了',
  sales: '业务',
  books: '财务',
  pact: '怎么算',
  rule: '退货不算',
  total: '合计',
  teams: ['一部', '二部', '三部'],
  /** 写成两行时，单子的抬头跟着加高 */
  origin: '送货单',
};

/** 跟着字数变的尺寸：筐上的字 [字号, 高低]，「到齐没有」那块牌子的横向位置 */
export const fit = { bin: [29, -31], state: 590 };
