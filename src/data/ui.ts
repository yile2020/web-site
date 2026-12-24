/** 公用部件的文字：页头、页脚、浮动联系按钮、复制、表单、动画播放器这些。
    英文在 data-en/ 的同名文件，结构以这里为准。分开导出，网页脚本只带自己用到的那几句 */
export const common = {
  skip: '跳到正文',
  home: '首页',
  crumbs: '当前位置',
  pending: '规则待确认',
  updated: '更新于',
  /** 主按钮和次按钮上反复用的几句 */
  tell: '说说你的需求',
};

export const header = {
  logoAlt: '宇宙启航首页',
  nav: '主导航',
  more: '更多',
  switchTo: '切换到英文版',
};
export const menu = { open: '菜单', close: '关闭' };

export const footerText = {
  logoAlt: '宇宙启航',
  about: '在深圳做 AI 应用、软件定制、系统集成和数据处理。',
  rights: '保留所有权利',
  copyright: '版权声明',
  privacy: '隐私政策',
};

/** 浮动的联系按钮。first 是展开后显示的那种联系方式 */
export const dock = {
  label: '快速联系',
  first: 'phone' as 'phone' | 'email',
  reach: '电话',
  panel: '电话号码',
  ask: '咨询',
  askHint: '写下需求',
};

export const reachNames = { phone: '电话', email: '邮箱', wecom: '企业微信', address: '办公地址' };
/** 联系方式的先后 */
export const reachOrder: ('phone' | 'email')[] = ['phone', 'email'];
export const copyText = {
  label: (name: string) => `复制${name}`,
  tip: '复制',
  ok: '已复制',
  failed: '请手动复制',
};
export const copyStatus = { ok: '已复制', failed: '没能自动复制。已经选中，请手动复制。' };

export const band = {
  title: '说说你的需求',
  text: '现在怎么做、哪里费时间，说清楚这两点就可以开始聊。',
  button: '看怎么联系',
  company: '公司',
};

export const player = {
  heading: '半分钟看懂',
  note: '客户系统不便公开，画面为演示。',
  hint: { title: '没有声音，半分钟放完', text: '点下面任意一句，跳到那一幕。' },
  label: (picture: string) => `动画：${picture}`,
};
export const playerButton = { play: '播放', pause: '暂停', again: '再看一遍' };
