/** 「业务本体」关系图里的字。节点名和东西的名字可以用换行分成两行 */
export const text = {
  names: { order: '订单', client: '客户', product: '产品', stock: '库存', buy: '采购单', maker: '供应商' },
  /** 线上写的关系：订单到客户、订单到产品、产品到库存、库存到采购单、采购单到供应商 */
  links: ['谁下的', '买了什么', '还有多少', '不够就补', '向谁买'],
  /** 三套系统，和各自记的东西 */
  systems: ['订单系统', '仓库系统', '采购表格'],
  items: [['1024 号单', '街角小店', '蓝色水杯'], ['存 20 留 15', '杯-07'], ['35 号采购', '城东杯厂', 'B7 蓝杯']],
  same: '其实是同一个',
  tags: { order: '还没发', product: '要 50 个', stock: '只能发 5 个', buy: '晚了 3 天', maker: '已催' },
  why: '这张单为什么还没发？',
  /** 手机上的气泡窄，可以分行 */
  whyTall: '这张单为什么还没发？',
  answer: '水杯不够，补的货晚到',
  basis: '依据',
  proof: ['能发 5，要 50', '补 60，晚 3 天'],
  button: '催一下供应商',
  confirm: '本人确认才执行',
};

/** 跟着字数变的尺寸，电脑和手机各一份：节点名的字号（一行的、两行的），几列的横向位置，三个水杯排在一起时的横向位置，
    标签离节点中线多远，气泡的位置，答案的字号，两条依据的 [位置, 字号]，按钮的 [宽, 字号] */
export const fit = {
  wide: {
    size: 28, small: 28, columns: [110, 360, 610], cups: [92, 322, 522],
    tags: { order: 24, product: 24, stock: 24, buy: 24, maker: 24 },
    why: 'translate(638 42)', answer: 30, proof: [-172, 16, 21], button: [200, 26],
  },
  tall: {
    size: 24, small: 24, columns: [118, 362], cups: [96, 240, 384],
    tags: { order: 30, product: 30, stock: 30, buy: 30, maker: 30 },
    why: 'translate(416 34) scale(.8)', answer: 25, proof: [-84, 86, 18], button: [200, 24],
  },
};
