/**
 * 飞书群机器人的地址，构建时从环境变量读，不写进仓库。没配置时是 null，表单改为跳到飞书表单。
 * 报错里不带填的值：发布日志是公开的
 */
const value = process.env.PUBLIC_FEISHU_HOOK;
if (value && !/^https:\/\/open\.feishu\.cn\/open-apis\/bot\/v2\/hook\/[\w-]+$/.test(value)) {
  throw new Error('PUBLIC_FEISHU_HOOK 不对：要以 https://open.feishu.cn/open-apis/bot/v2/hook/ 开头，后面接机器人的编号，不能有空格和别的字符');
}
export const hook = value || null;
