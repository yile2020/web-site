/**
 * 全站配置。换正式域名时只改 origin、base、preview 三项，
 * 链接、图片、canonical、sitemap、robots.txt 都从这里取值。
 */
export const site = {
  /** 站点地址，不带末尾斜杠 */
  origin: 'https://yile2020.github.io',
  /** 子路径，首尾都要有斜杠；放在域名根目录时写 '/' */
  base: '/web-site/',
  /** 预览期为 true：每页输出 noindex。正式上线改成 false */
  preview: true,

  name: '宇宙启航',
  legalName: '深圳市宇宙启航科技有限公司',
  description:
    '深圳市宇宙启航科技有限公司（简称宇宙启航）在深圳做 AI 应用、软件定制、系统集成与运维、数据处理，不从事航天业务。',

  /** 还没有的资料写 null，页面会显示「待补充」 */
  contact: {
    /** 只写数字，页面显示时自动分段 */
    phone: '17388746925' as string | null,
    wecom: null as string | null,
    /** 暂用 owner 在 GitHub 主页公开的邮箱，换公司邮箱只改这里 */
    email: 'ita201125@gmail.com' as string | null,
    address: null as string | null,
  },
  /** ICP 备案号，备案后填写 */
  icp: null as string | null,
};
