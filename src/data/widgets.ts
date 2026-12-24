/** 首页和服务页里各块示意图、演示的文字 */
import type { IconName } from '../lib/icons';

/** 首页智能体演示的外框。对话内容在 agent-demo.ts */
export const agentFlow = {
  h2: ['让智能体去办事，', '决定权留给你'],
  intro: '问答只会说，智能体还能查系统、填单子、发起流程。',
  live: '下面这个可以自己点：选一句话，看它怎么做；要改数据时，由你来决定。',
  still: '要改数据时，由你来决定。',
  avatar: '陈',
  who: '你现在是仓库管理员小陈',
  can: '能看采购单、能建入库单；看不到采购价',
  pick: '选一句话试试',
  orders: '系统里的采购单',
  columns: ['单号', '物料', '数量', '申请人', '状态'],
  log: '操作记录',
  logNote: '谁做的，结果怎样',
  note: '这是演示：用的是示例数据，按事先写好的步骤走，没有调用真实的 AI，也不会保存你的操作。',
  ask: '换成我的业务，能做什么',
  real: '看真实项目怎么做',
};

/** 五个合作步骤 */
export const process = {
  talk: { title: '1. 初聊', text: '弄清问题，判断值不值得做。', art: ['现在怎么做', '卡在哪里', '谁受影响'], result: '值不值得做' },
  trial: { title: '2. 小范围验证', text: '用真实数据试，看效果，再决定要不要往下做。', art: ['答对', '答错，看原因', '资料里没有'] },
  build: { title: '3. 开发', text: '按约定范围做，随时能看进度。', art: ['约定范围', '分段一可操作', '分段二进行中', '整体测试'] },
  check: { title: '4. 验收', text: '对照事先写好的标准逐条测。', art: ['用真实业务走一遍', '逐个核对权限', '实际恢复一次备份'], passed: '通过', skipped: '没测' },
  keep: { title: '5. 维护', text: '修问题、做更新、答疑。', tag: '待确认' as string | null, todo: '维护期限、响应时间和费用' },
};

/** 智能体服务页：几个岗位的例子。path 指向已有的场景方案，没有对应方案的不写 */
export const agentJobs: { title: string; text: string; more: string; jobs: { title: string; text: string; tags: string[]; path?: string }[] } = {
  title: '智能体能帮哪些岗位',
  text: '先挑一个岗位、一件事做起。哪一步要人点头，事先说好。',
  more: '看这个场景',
  jobs: [
    { title: '采购：新物料先查重', text: '提申请时，智能体先找出已有的相近物料，顺手翻译好名称和规格。申请人看过再提交，审批人一次审完整张单。', tags: ['查重', '翻译', '人来审批'] },
    { title: '客服：答不了的自动转人', text: '从帮助文档里找答案并标出处。员工点「没解决」就转成工单，处理结果再补回文档。', tags: ['知识库', '标出处', '转工单'], path: '/scenarios/customer-service/' },
    { title: '研发：上线前先过一遍', text: '智能体先看代码改动和数据库脚本，写出风险和建议。脚本先试跑再撤回，由负责人决定能不能上。', tags: ['代码评审', '脚本试跑', '人来放行'] },
    { title: '管理：一句话查几个系统', text: '问「这个客户的货发了没有」，智能体分别去查订单和物流，拼成一句回答，并列出数据来源。', tags: ['跨系统', '只读', '按权限'], path: '/scenarios/multi-system/' },
  ],
};

/** 智能体服务页：今年的几件事。日期和说法都按来源页核对过，改动时要重新打开原文对一遍 */
export const agentNews = {
  title: '今年，智能体有了规矩和标准',
  text: '这三件事，决定了现在做智能体该怎么做。',
  news: [
    {
      date: '2026-05-08', day: '2026 年 5 月 8 日',
      title: '国家给智能体立了规矩',
      text: '国家网信办、国家发展改革委、工业和信息化部联合印发实施意见，要求确保用户对智能体自主决策「享有知情权和最终决策权」，智能体执行操作「不得超出用户授权范围」。',
      label: '我们的做法', point: '用登录人的权限做事，改数据由本人确认，全程留记录。',
      link: { name: '《智能体规范应用与创新发展实施意见》全文', url: 'https://www.cac.gov.cn/2026-05/08/c_1779979789523320.htm' },
    },
    {
      date: '2026-07-28', day: '2026 年 7 月 28 日',
      title: '连接系统的协议出了新版',
      text: 'MCP 是让 AI 连接其他系统的公开协议。新版取消了会话，每次请求都能单独处理，并加强了授权。',
      label: '对你的好处', point: '业务系统按公开协议接一次，以后换模型、换 AI 工具，不用从头再接。',
      link: { name: 'MCP 官方说明（英文）', url: 'https://blog.modelcontextprotocol.io/posts/2026-07-28/' },
    },
    {
      date: '2026-10-22', day: '2026 年 10 月 22 日',
      title: '「技能」成了公共标准',
      text: 'Agent Skills 把一件事的做法写成文件，让智能体照着做。这个标准已交给 Linux 基金会旗下的 Agentic AI 基金会管理。',
      label: '对你的好处', point: '老员工的办事步骤可以写成技能，归公司所有，不绑定某一家 AI。',
      link: { name: '基金会公告（英文）', url: 'https://aaif.io/blog/agent-skills-sharing-team-expertise-across-ai-agents' },
    },
  ],
};

/** 首页「开源项目」，四项功能在 project-features.ts */
export const openSource = {
  kind: '开源项目',
  intro: '我们团队成员维护的开源项目：一套可以直接拿来改的企业后台，MIT 许可证。',
  facts: { stars: '星标', license: '许可证', languages: 'Python、TypeScript' },
  read: '看项目介绍',
  demo: '打开演示',
  window: '真实界面',
  tabs: '看几个功能',
  ai: { title: 'AI 只有登录人的权限', text: 'AI 接进来后，只能用当前登录人的权限做事。改数据要本人点确认。', steps: ['AI 发起', '先看要改什么', '本人确认', '执行并留记录'] },
  apps: { title: '三端一个仓库', text: '网页、桌面和手机端放在同一个代码仓库。', names: ['网页', '桌面', '手机'] },
};

/** 每篇案例的界面示意，见 components/CaseScreen.astro */
export const caseScreens = {
  agent: {
    title: 'AI 准备修改数据', badge: '等你确认', button: '确认执行', hint: '不确认就不会执行',
    rows: [
      { name: '要做的事', value: '更换部门负责人' },
      { name: '将要改什么', value: '测试部：王工 → 李工' },
      { name: '以谁的身份', value: '当前登录的人' },
      { name: '确认链接', value: '5 分钟内有效，只能用一次' },
    ],
  },
  power: { title: '变电站接线图', cover: '可编辑', badge: '大模型已排好', buttons: ['重新排', '手动调整'] },
  essay: { cover: ['作文测评', '已完成'], title: '联考统计', badge: '已提前汇总', buttons: ['看单篇', '看全体'], people: { name: '参加人数', value: '上万人' }, bars: ['内容', '结构', '语言'] },
  platform: { title: '业务平台', badge: '8 个系统', systems: ['仓储', '客户', '生产'], open: { name: '当前打开', value: '仓储' }, shared: { name: '共用组件', value: '15 个以上' } },
  community: { title: '社区总览', badge: '三维' },
};

/** 问题卡里的小组件，要和对应文章里的要点一致，改文章时一起改 */
export const widgets = {
  pick: {
    head: ['适合先做', '先放一放'],
    rows: [
      ['多久做一次', '每天很多次', '一个月一两次'],
      ['有没有正确答案', '懂行的人一看就知道', '每个人说法不同'],
      ['答错了会怎样', '有人核对，改掉就行', '没有人把关'],
      ['资料齐不齐', '有现成的文件', '全在某个人脑子里'],
    ],
  },
  talk: { now: '现在怎么做', slow: '哪里费时间', note: '聊完会直接告诉你', answers: ['值得做，往下理', '买现成产品更合适', '现在还不值得做'] },
  /** key 是四项容易写漏或写虚的 */
  list: [
    { name: '目的' }, { name: '谁在用', key: true }, { name: '现在的流程', key: true }, { name: '这一版必须有的', key: true }, { name: '以后再说的' },
    { name: '要对接的系统' }, { name: '数据' }, { name: '权限' }, { name: '怎样算做完', key: true }, { name: '时间和预算' },
  ] as { name: string; key?: boolean }[],
  range: { note: '都测出 90% 时，真实水平大约在哪个范围', count: (n: number) => `${n} 条`, span: (low: number, high: number) => `${low}% 到 ${high}%` },
  cost: {
    head: ['这一块', '容易漏掉的'],
    rows: [
      ['开发', '权限、操作记录、导出、打印'],
      ['数据整理', '自己的人要花时间核对'],
      ['系统对接', '原厂商可能要收接口费'],
      ['上线培训', '新旧并行时，要做两份活'],
      ['以后每年', '只看头一年，忘了后面几年'],
    ],
  },
  legacy: {
    steps: ['摸清现状', '备份，真恢复一遍', '先打通数据', '一块一块换'],
    parts: [['对接', '，已打通'], ['查询', '，已换'], ['报表', '，正在换'], ['开单', '，还没换']],
    note: ['先换边上的', '核心的往后放，新旧并行核对'],
  },
  rights: {
    rows: [
      ['code', '源码交付', '你手里有没有代码'],
      ['shield', '著作权', '谁能决定复制、修改、授权'],
      ['pen', '使用许可', '能不能自己改、请别人改'],
      ['table', '数据', '停用时能不能导出来'],
    ] as [IconName, string, string][],
    warn: '没写明确的，按规定著作权归开发的一方',
  },
  accept: [
    ['功能', '用真实业务走完整个流程'],
    ['性能', '按实际人数和数据量测'],
    ['安全与备份', '实际做一次备份恢复'],
    ['交接', '合同约定交付源码的，照着文档重新部署一次'],
  ],
};
/** 首页深色区的问题卡，卡片在 questions.ts */
export const questionDeck = { title: '你可能也在想这些', text: '挑一个点开，每张都有对应的回答。', faq: '常见问答', go: '看回答', prev: '上一个问题', next: '下一个问题' };
export const deckStatus = (n: number, all: number, title: string) => `第 ${n} 个，共 ${all} 个：${title}`;
