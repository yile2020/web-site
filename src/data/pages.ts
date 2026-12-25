/** 各栏目页的标题、说明和版块名称。每一篇的正文在 src/content/ */
export const services = {
  title: '服务',
  pageTitle: 'AI 应用、软件定制、系统集成与数据处理服务',
  heading: '我们能做什么',
  description: '宇宙启航能做的事：AI 应用、软件定制、系统集成、数据处理和运维。每项写明适合什么情况、怎么做、交付什么。',
  lead: '可以只做其中一项，也可以几项放在一个项目里做。能做的不限于这些，拿不准的欢迎先聊。',
  list: '服务列表',
  more: '看怎么做',
};

export const scenarios = {
  title: '场景方案',
  pageTitle: '场景方案：客服、单据、审批、库存等常见困境怎么解决',
  heading: '几个常见问题，会怎么解决',
  description: '客户常碰到的九个困境和解决办法：客服问答、单据识别、合同审核、审批、库存、报表、设备数据、系统打通、老系统替换。写清做法、分工和验收。',
  lead: '这些是客户常碰到的困境，和我们的解决办法。客户系统不便公开，画面为演示。',
  list: '客户常碰到的困境',
  tag: '客户困境',
  who: '常见于：',
  trouble: '客户的困境',
  solve: '我们怎么解决',
  rows: ['问题', '做法', '交付', '验收'],
};
/** 场景页动画下面的部分 */
export const story = {
  compare: '用之前，用之后',
  before: '客户的困境',
  after: '用上以后',
  fit: '适合你吗',
  yes: '合适',
  no: '不合适',
  prepare: '你要准备什么',
  details: '想看细一点，点开',
};

/** 侧栏和文末几组相关链接的标题 */
export const related = {
  services: '相关的服务',
  scenarioServices: '对应的服务',
  scenarios: '相关场景',
  cases: '相关项目案例',
  source: '开源项目',
  guides: '相关指南',
  otherGuides: '其他指南',
};

export const projects = {
  title: '项目案例',
  pageTitle: '项目案例：智能体、电力、教育、产业平台、智慧社区',
  description: '五个由宇宙启航团队核心成员主导开发的项目案例：智能体进后台、电力仿真接线图、作文测评、8 个系统统一入口、智慧社区。讲清哪里难、怎么解决、交付了什么。',
  lead: '由我们团队核心成员主导开发。每个案例都讲清楚：原来哪里难，怎么解决，交付了什么。',
  covers: '封面为界面示意，不是系统截图',
  source: '看做到了哪一步',
  closing: { title: '没找到和你一样的？', text: '行业不同没关系。说说你现在怎么做、哪里费时间，我们告诉你哪些做法能用上。', button: '说说你的情况' },
};
/** 案例详情页，五篇共用 */
export const caseText = {
  code: '看源码',
  others: '看其他案例',
  screens: '本页界面均为示意，不是系统截图',
  common: '常见的做法',
  ours: '这个项目的做法',
  methods: '四个关键做法',
  asks: { title: '你是不是也在想这些', text: '如果有一条说中了，这套做法就值得参考。' },
  delivered: '交付了什么',
  idea: { note: '这是我们的建议，不是这个项目里已有的功能。', badge: '设想' },
};

export const guides = {
  title: '指南',
  pageTitle: '指南：做软件和 AI 项目之前要知道的事',
  heading: '做项目之前，先看这几篇',
  description: '给准备做 AI 应用或定制软件的企业看的八篇指南：选题、验证、需求、预算、选外包、源码约定、数据外发和验收，事实都附出处。',
  lead: '开头先给结论，引用的事实附出处。不找我们做，也用得上。',
  read: '看全文',
  conclusion: '先说结论',
  /** 文末的署名，和 JSON-LD 里的作者一样是公司 */
  author: '宇宙启航团队',
  published: '发布于',
};

export const labs = {
  title: '实验室',
  pageTitle: '实验室：我们自己先试的东西',
  heading: '我们自己先试的东西',
  description: '宇宙启航自己在做的实验：每个写清楚想弄明白什么、怎么试、现在到哪一步，没做成的也会写。它们不是客户项目，也不是现成产品。',
  lead: '这里放我们自己在做的实验。每个实验写清楚想弄明白什么、怎么试、现在到哪一步；没做成的也会写。它们不是客户项目，也不是现成产品。',
  list: '现在的实验',
  questions: (count: number) => `想弄明白的${count === 3 ? '三个' : ''}问题`,
  method: '怎么试',
  progress: '到哪一步了',
  /** 列表页卡片 */
  asks: '想弄明白',
  more: '看它怎么越用越懂',
  /** 首页的入口 */
  entry: { name: '实验室', text: '：我们自己先试的东西', status: (title: string, status: string) => `${title}（${status}）`, go: '去看看' },
  /** 进度的几站 */
  start: '筹备',
  here: '现在在这里',
  done: '做完了',
  /** 刚走完的那一站 */
  reached: '做完了，现在在这里',
  todo: '还没开始',
};

export const about = {
  projects: '看项目案例',
  company: '公司信息',
  facts: { legalName: '公司全称', name: '简称', englishName: '英文名', city: '所在城市', scope: '业务范围' },
  us: '我们负责',
  you: '需要你',
  /** 十以内写成汉字 */
  count: (n: number) => '零一二三四五六七八九十'[n] ?? ` ${n} `,
};

export const cooperation = {
  situations: '你现在是哪种情况',
  note: '从业务问题开始，一直做到系统真正用起来，这种合作在业内叫 FDE（Forward Deployed Engineer，前线部署工程师）。我们借用的是这个思路，不等于派人长期驻场，远程还是上门按项目定。',
  process: { title: '五个步骤', text: '每一步做什么、看什么结果，事先说清楚。' },
  faq: { title: '常见问答', text: '和具体项目有关的，开工前都写进合同。', link: '看全部问答', ids: ['vague-idea', 'onsite', 'our-effort', 'pricing', 'source-code', 'changes', 'data-security', 'maintenance'] },
};

export const notFound = {
  title: '页面不存在 - 宇宙启航',
  description: '你打开的地址不存在，可以回到首页或从栏目里重新找。',
  h1: '这个页面不存在',
  text: '地址可能写错了，或者页面已经移走。可以从下面重新找。',
  home: '回到首页',
};
