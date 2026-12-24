/** 场景卡片示意图里的字，画面在 components/Mock.astro 和 components/mocks/。
    alt 是给读屏的说明；没列在 alt 里的场景不显示示意图 */
export const alt: Record<string, string> = {
  'customer-service': '界面演示：客服收到提问，AI 起草回答并标出处，由人修改或确认后发出',
  'document-entry': '界面演示：左边是单据原件，右边是读出的字段，存疑的一项标为待核对',
  'legacy-system': '界面演示：老系统和新系统通过对接层交换数据，有编号对照、差异核对和断开提醒',
  'contract-review': '界面演示：审核要点逐条对照合同，标出写明、缺少和被改过的条款',
  'approval-flow': '界面演示：审批单按条件经过主管和财务，能看到现在停在哪一步',
  inventory: '界面演示：手机扫码后登记入库，每次增减都关联单据',
  'report-automation': '界面演示：每天自动汇总的报表，点合计能查到原始单据',
  'device-data': '界面演示：设备数据曲线，断网的一段先存在现场，恢复后补传',
  'multi-system': '界面演示：商城、仓库、财务三个系统的数据每天自动对账',
};

export const legacy = { old: ['老系统', '继续在用'], link: '对接层', next: ['新系统', '分步替换'], chips: ['编号对照', '差异核对', '断开提醒'] };
export const report = { title: '本月汇总', state: '今天已更新', row: '点合计，查到原始单据', open: '查看' };
export const device = { title: '设备温度', state: '只读', row: '断网时先存现场', sent: '已补传' };
export const multi = { title: '每天自动对账', systems: ['商城', '仓库', '财务'], same: ['订单和出库', '一致'], differ: ['出库和收款', '有差异，待查'] };

export const approval = {
  title: '审批单', state: '审批中',
  form: ['申请人', '事项', '附件'],
  steps: [['提交', '已提交'], ['主管', '已同意'], ['财务', '处理中'], ['归档', '等待']],
  extra: '加一级', condition: '看条件',
  foot: '停在财务，超时会提醒', back: '退回', agree: '同意',
};
export const contract = {
  title: '合同审核', page: '合同',
  parts: ['付款', '这里少一条', '验收', '争议'], sides: ['甲方', '乙方'],
  checks: [
    { name: '付款期限', note: '合同里找得到', result: '已写明', ok: true },
    { name: '违约责任', note: '模板有，合同没有', result: '缺少' },
    { name: '验收标准', note: '有一处被改过', result: '和模板不同' },
    { name: '争议解决', note: '合同里找得到', result: '已写明', ok: true },
  ] as { name: string; note: string; result: string; ok?: boolean }[],
};
export const service = {
  title: '客服提问', state: 'AI 起草，人来确认',
  question: '旧款的配件，新款能用吗？',
  draft: 'AI 起草', wait: '待确认',
  /** 中间一段标黄 */
  answer: ['可以用，更换前先', '核对接口尺寸', '。'],
  edit: '修改', send: '确认发出',
  source: '出处', book: '产品手册', part: '配件更换',
};
export const entry = {
  title: '单据录入', state: '1 项待核对', paper: '送货单',
  names: ['客户', '货号', '数量', '交期'],
  sign: '签收', seal: '收货章', unclear: '看不清，待核对', original: '看原件', save: '核对后保存',
};
export const stock = { place: '货位', read: '已识别', title: '出入库登记', switch: ['入库', '出库'], scanned: '已扫码', slip: ['单据', '已关联'], person: '经手人', note: '每次增减都关联单据' };
