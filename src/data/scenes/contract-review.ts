/** 合同审核动画里的字 */
export const text = {
  contract: '合同',
  payment: '5. 付款 30 天',
  renewal: '9. 自动续约',
  seal: '章',
  where: '违约金呢？',
  list: '清单',
  checkPayment: '付款几天',
  checkRenewal: '自动续约',
  checkPenalty: '违约金',
  missing: '没找到',
  clause5: '第 5 条',
  clause9: '第 9 条',
  before: '旧版',
  after: '新版',
  days30: '付款 30 天',
  days60: '付款 60 天',
  edited: '这里改过',
  lawyer: '问问律师',
  mine: '我来定',
};

/** 跟着字数变的尺寸：两摞合同的位置、每本的半宽、书脊上字的中点、字后面画不画横线，「没找到」贴在哪，
    红章是方的时候的半宽（0 是圆章）和位置 */
export const fit = { stacks: [286, 654], book: 62, name: -12, lines: true, pin: 88, seal: 0, sealAt: 88 };
