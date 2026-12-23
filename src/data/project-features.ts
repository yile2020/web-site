import type { IconName } from '../lib/icons';

type Aim = [x: number, y: number, scale: number];

export interface ProjectFeature {
  /** 也是截图的文件名 */
  id: string;
  icon: IconName;
  title: string;
  text: string;
  alt: string;
  /** 镜头对准的点和放大倍数，坐标按截图宽 1100、高 660 算 */
  aim: Aim;
  /** 手机上窗口是方的，左右各切掉一截，需要另外对准时才写 */
  narrowAim?: Aim;
  /** 框出的位置：左、上、宽、高，坐标同上 */
  frame: [left: number, top: number, width: number, height: number];
  caption: string;
}

/** 首页「开源项目」的四项功能，每项对应一张真实截图 */
export const projectFeatures: ProjectFeature[] = [
  {
    id: 'workflow-designer',
    icon: 'flow',
    title: '审批流程在页面上画',
    text: '条件分支、会签、转交都有。',
    alt: 'fastapi-react-admin 的审批流程设计页：左边是带条件分支的请假流程图，右边设置审批人、多人审批方式和超时处理',
    aim: [510, 322, 1.72],
    frame: [326, 298, 173, 49],
    caption: '请假超过 3 天，多一级审批',
  },
  {
    id: 'data-permission',
    icon: 'shield',
    title: '数据权限管到每一行',
    text: '谁能看哪些数据，按部门和角色定。',
    alt: '数据权限页：「部门及以下数据权限」里有两条规则，列出条件和连接方式',
    aim: [742, 196, 1.55],
    narrowAim: [608, 196, 1.55],
    frame: [403, 214, 684, 58],
    caption: '规则在界面上配，查询时由后端过滤',
  },
  {
    id: 'dept-import',
    icon: 'table',
    title: '导入表格前先检查一遍',
    text: '哪一行有什么问题，确认了才写入。',
    alt: '导入部门的预检结果：有问题的两行标红，写明原因',
    aim: [836, 250, 1.95],
    narrowAim: [768, 250, 1.7],
    frame: [586, 294, 501, 44],
    caption: '这两行有问题，写入前就标出来',
  },
  {
    id: 'file',
    icon: 'up',
    title: '大文件断了能接着传',
    text: '重新选同一个文件，只补没传完的。',
    alt: '文件管理页：右上角是上传按钮',
    aim: [742, 200, 1.5],
    narrowAim: [1055, 200, 1.5],
    frame: [1019, 96, 72, 25],
    caption: '从这里上传',
  },
];
