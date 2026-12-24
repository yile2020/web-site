import { projectFeatures as zh, type ProjectFeature } from '../data/project-features.ts';

/** 位置跟中文的一样，除非英文界面的截图里那一块挪了地方 */
const words: Record<string, Pick<ProjectFeature, 'title' | 'text' | 'alt' | 'caption'> & Partial<Pick<ProjectFeature, 'aim' | 'narrowAim' | 'frame'>>> = {
  'workflow-designer': {
    title: 'Draw approvals on screen',
    text: 'Branches, group approval and reassignment are built in.',
    alt: 'Approval designer in fastapi-react-admin: a leave request flow with a branch on the left, and settings for the approver, group approval and timeouts on the right',
    caption: 'Leave over 3 days goes one level higher',
  },
  'data-permission': {
    title: 'Permissions down to the row',
    text: 'Decide who sees which records, by department and role.',
    alt: 'Data permission page: one scope with two rules, showing the condition and how the rules are joined',
    caption: 'Set rules on screen. The server applies them to every query',
  },
  'dept-import': {
    title: 'Check a spreadsheet before importing',
    text: 'See which rows have problems before anything is saved.',
    alt: 'Preview of a department import: two problem rows are marked in red with the reason',
    caption: 'These two rows are flagged before anything is saved',
    aim: [836, 290, 1.95],
    narrowAim: [768, 310, 1.7],
    frame: [586, 308, 501, 83],
  },
  file: {
    title: 'Large uploads pick up where they stopped',
    text: 'Choose the same file again and only the missing parts are sent.',
    alt: 'File manager with the upload button at the top right',
    caption: 'Upload from here',
    frame: [1007, 70, 85, 26],
  },
};
export const projectFeatures: ProjectFeature[] = zh.map((feature) => ({ ...feature, ...words[feature.id] }));
