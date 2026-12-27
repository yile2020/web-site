/**
 * 全站配置，中文和英文各一份，构建时由环境变量 SITE_LANG 选（zh 或 en，不写就是 zh，也就是域名根目录的那个）。
 * 换域名时改 origin、base、outDir，正式上线时改 preview，
 * 链接、图片、canonical、hreflang、sitemap、robots.txt 都从这里取值。
 */
export type Lang = 'zh' | 'en';

const zh = {
  /** html 的 lang 和 hreflang */
  tag: 'zh-CN',
  /** 分享卡片用的写法 */
  locale: 'zh_CN',
  /** 语言切换上显示的名字 */
  label: '中文',
  /** 内容文件夹 */
  content: 'src/content',

  // 客户大部分在国内，所以中文放在域名根目录
  /** 站点地址，不带末尾斜杠 */
  origin: 'https://qihanglabs.com',
  /** 子路径，首尾都要有斜杠；放在域名根目录时写 '/' */
  base: '/',
  /** 构建到哪个文件夹。放在另一个站的子路径下时，这里也要对应地放在它的文件夹里面 */
  outDir: 'dist',
  /** 还不想让搜索引擎收录时为 true：每页输出 noindex，两种语言也不互相写 hreflang。要收录时改成 false */
  preview: false,

  name: '宇宙启航',
  /** 英文名。中文名和中文 logo 不变 */
  englishName: 'Qihang Labs',
  legalName: '深圳市宇宙启航科技有限公司',
  /** 全称的英文旁注，只有英文站显示 */
  legalNote: null as string | null,
  description:
    '深圳市宇宙启航科技有限公司（简称宇宙启航）在深圳做 AI 应用、软件定制、系统集成与运维、数据处理，不从事航天业务。',

  /** 还没有的资料写 null，联系页和页脚就不显示这一项 */
  contact: {
    /** 只写数字，页面显示时自动分段；英文站会加上 +86 */
    phone: '17388746925' as string | null,
    wecom: null as string | null,
    /** 企业微信二维码：图片放进 src/assets/contact/，这里写文件名，例如 'wecom.png'；联系页会显示出来 */
    wecomQr: null as string | null,
    /** 暂用 owner 在 GitHub 主页公开的邮箱，换公司邮箱只改这里 */
    email: 'ita201125@gmail.com' as string | null,
    address: null as string | null,
    /**
     * 需求表单提交到这张飞书表单（多维表格「官网需求收集」）。它的四个题目要叫「称呼」「联系方式」「公司」「需求」，
     * 改了名字，联系页填的内容就带不过去。写 null 时联系页只能复制文字、发邮件
     */
    feishuForm: 'https://fcnimqfz9wyc.feishu.cn/share/base/form/shrcnUxUxLckW8lkTPIl5zxxC1f' as string | null,
  },
  /** ICP 备案号，备案后填写；没有时页脚不显示 */
  icp: null as string | null,
};

const en: typeof zh = {
  ...zh,
  tag: 'en',
  locale: 'en_US',
  label: 'English',
  content: 'src/content-en',

  // 放在中文站的 /en/ 下，海外访客打开中文首页会自动转过来，见 src/layouts/Base.astro
  origin: 'https://qihanglabs.com',
  base: '/en/',
  outDir: 'dist/en',
  preview: false,

  name: 'Qihang Labs',
  legalNote: 'Shenzhen Yuzhou Qihang Technology Co., Ltd.',
  description:
    'Qihang Labs builds AI applications, custom software, system integrations and data tools in Shenzhen, China. We are a software company and have no connection to the aerospace industry.',
  // 飞书表单是中文的，英文站不用
  contact: { ...zh.contact, feishuForm: null },
};

export const sites = { zh, en };

const wanted = process.env.SITE_LANG || 'zh';
if (!(wanted in sites)) throw new Error(`SITE_LANG 只能是 ${Object.keys(sites).join('、')}`);
export const lang = wanted as Lang;
export const site = sites[lang];
/** 另一种语言的站点 */
export const other = sites[lang === 'zh' ? 'en' : 'zh'];

/** 业务本体在线样机的登录页，两种语言同一个。账号密码不写在官网上，以登录页为准 */
export const ontologyDemo = 'https://ontology.qihanglabs.com/sign-in';
