/** 页脚的分列链接。名称可以比页面标题短，但意思要一致；path 是栏目自己的列表页 */
export const footer: { title: string; path?: string; links: { name: string; path: string }[] }[] = [
  {
    title: '服务',
    path: '/services/',
    links: [
      { name: 'AI 应用与智能体', path: '/services/ai/' },
      { name: '企业管理系统', path: '/services/software/' },
      { name: '小程序、App 与桌面端', path: '/services/app/' },
      { name: '系统对接与集成', path: '/services/integration/' },
      { name: '数据处理与报表', path: '/services/data/' },
      { name: '老系统改造与运维', path: '/services/legacy/' },
    ],
  },
  {
    title: '场景方案',
    path: '/scenarios/',
    links: [
      { name: '客服重复回答', path: '/scenarios/customer-service/' },
      { name: '单据录入', path: '/scenarios/document-entry/' },
      { name: '合同审核', path: '/scenarios/contract-review/' },
      { name: '审批流程', path: '/scenarios/approval-flow/' },
      { name: '库存对不上', path: '/scenarios/inventory/' },
      { name: '多系统对账', path: '/scenarios/multi-system/' },
    ],
  },
  {
    title: '指南',
    path: '/guides/',
    links: [
      { name: 'AI 项目怎么验证', path: '/guides/ai-pilot/' },
      { name: '需求清单写什么', path: '/guides/requirements-checklist/' },
      { name: '预算怎么估', path: '/guides/budget-estimate/' },
      { name: '怎么验收', path: '/guides/acceptance-checklist/' },
      { name: '数据怎么交给外部', path: '/guides/data-outsourcing/' },
    ],
  },
  {
    title: '了解我们',
    links: [
      { name: '项目案例', path: '/projects/' },
      { name: '合作方式', path: '/cooperation/' },
      { name: '实验室', path: '/labs/' },
      { name: '常见问答', path: '/faq/' },
      { name: '关于', path: '/about/' },
      { name: '联系我们', path: '/contact/' },
    ],
  },
];
