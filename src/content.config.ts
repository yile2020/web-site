import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { lang, site } from '../site.config';

const files = (dir: string, pattern: string | string[]) => glob({ base: `./${site.content}/${dir}`, pattern });
const md = (dir: string) => files(dir, '*.md');

/** 字数上限，英文同样的意思要更多字母 */
const upTo = (zh: number, en: number) => z.string().max(lang === 'zh' ? zh : en);

const base = z.object({
  title: z.string(),
  /** 搜索结果里的摘要，每页必须不同 */
  description: upTo(120, 200).min(30),
  updated: z.coerce.date(),
});

const services = defineCollection({
  loader: md('services'),
  schema: base.extend({
    /** 浏览器标题，写客户会搜的词；title 已经够清楚时不写 */
    pageTitle: z.string().optional(),
    order: z.number(),
    /** 首页和列表页用的一句话 */
    summary: z.string(),
  }),
});

const step = z.object({ title: z.string(), text: z.string() });
/** 客户常碰到的困境和解决办法。困境是真会遇到的，只有画面是演示。
    不写「为某客户做过」、客户名、客户数量和效果数字 */
const scenarios = defineCollection({
  loader: md('scenarios'),
  schema: base.extend({
    /** 浏览器标题，写客户会搜的词。title 是客户的话，里面没有产品名 */
    pageTitle: z.string().optional(),
    order: z.number(),
    /** 卡片上的小标签：哪个岗位或哪件事 */
    dept: upTo(6, 20),
    /** 详情页导语下的「常见于：……」：哪类公司、哪个岗位、什么时候会碰到。不写行业数据 */
    who: upTo(26, 90),
    /** 对应的服务，可以有几项 */
    services: z.array(reference('services')).min(1),
    problem: z.string(),
    approach: z.string(),
    deliverables: z.string(),
    acceptance: z.string(),
    /** 详情页上半部分。正文写细节，一个二级标题收成一条，点开才看 */
    story: z.object({
      /** 静态画面的说明，给读屏和搜索引擎 */
      picture: z.string(),
      /** 动画每一幕的一句话，分成「客户的困境」和「我们怎么解决」两组，合起来 5 到 6 句，和 src/scripts/scenes/ 里的幕数一致 */
      trouble: z.array(step).min(1),
      solve: z.array(step).min(1),
      before: z.array(z.string()).length(3),
      after: z.array(z.string()).length(3),
      fit: z.array(z.string()).min(1),
      unfit: z.array(z.string()).min(1),
      prepare: z.array(z.string()).min(1),
    }).optional(),
  }),
});

const guides = defineCollection({
  loader: md('guides'),
  schema: base.extend({
    order: z.number(),
    published: z.coerce.date(),
    /** 放在正文前面的结论 */
    conclusion: z.string(),
    /** 看完可以接着看的服务和场景。那边的「相关指南」从这里反查，不用两头写 */
    services: z.array(reference('services')).min(1),
    scenarios: z.array(reference('scenarios')).default([]),
  }),
});

/** 开源项目。项目案例在下面的 cases */
const projects = defineCollection({
  loader: md('projects'),
  schema: base.extend({
    order: z.number(),
    summary: z.string(),
    /** 页面上的标注，例如「开源项目，非客户案例」 */
    label: z.string(),
    /** 做这类系统会用到的服务 */
    services: z.array(reference('services')).min(1),
    /** 有公开源码的项目才写，用于结构化数据 */
    source: z.object({ repo: z.url(), license: z.url(), languages: z.array(z.string()) }).optional(),
  }),
});

/** 示意图里的一行：名称和值。tone 给值加底色：ok 正常，warn 有问题或要人处理，gray 其他；不写就是普通文字 */
const row = z.object({ name: z.string(), value: z.string(), tone: z.enum(['ok', 'warn', 'gray']).optional() });
export type Row = z.infer<typeof row>;
const item = z.object({ title: z.string(), text: z.string() });
/** 带小示意图的卡片，point 是末尾那句重点 */
const pointCard = item.extend({ rows: z.array(row).min(2), point: z.string() });

/** 项目案例：由团队核心成员主导开发。五篇共用 layouts/Case.astro 的版式，这里只写文字。
    不写客户名、产品原名、网址和用户数，也不称作「客户案例」 */
const cases = defineCollection({
  loader: files('cases', '*.yaml'),
  schema: base.extend({
    /** 浏览器标题，title 用在面包屑和链接里 */
    pageTitle: z.string(),
    published: z.coerce.date(),
    order: z.number(),
    services: z.array(reference('services')).min(1),
    scenarios: z.array(reference('scenarios')).min(1),
    /** 有公开源码的，对应哪个开源项目 */
    project: reference('projects').optional(),
    /** 列表页的卡片；title 不写就用上面的 title */
    cover: z.object({
      lines: z.tuple([z.string(), z.string()]),
      dark: z.boolean().default(false),
      title: z.string().optional(),
      text: z.string(),
      keywords: z.array(z.string()),
    }),
    /** h1 */
    heading: z.string(),
    lead: z.string(),
    /** 难在哪 */
    hard: item.extend({ cards: z.array(pointCard) }),
    /** 常见的做法和这个项目的做法 */
    compare: item.extend({ common: z.array(z.string()), ours: z.array(z.string()) }),
    /** 四个关键做法 */
    methods: z.object({ text: z.string(), cards: z.array(pointCard).length(4) }),
    /** 从头到尾走一遍 */
    flow: item.extend({ steps: z.array(item).length(5) }),
    /** 你是不是也在想这些 */
    questions: z.array(item),
    /** 交付了什么 */
    delivered: z.object({ text: z.string(), items: z.array(item) }),
    /** 现在可以怎么用智能体，页面上会标明是建议，不是已有的功能 */
    idea: item.extend({ window: z.string(), rows: z.array(row) }).optional(),
    closing: item,
  }),
});

/** 实验室：我们自己在试的东西，不是客户项目，也不是现成产品。
    还没做的只能写成打算，不写日期、准确率、效果数字和客户 */
export const labStatus = lang === 'zh' ? (['筹备中', '实验中', '已有结果', '已停止'] as const) : (['Planned', 'Running', 'Results in', 'Stopped'] as const);
const labs = defineCollection({
  loader: md('labs'),
  schema: base.extend({
    /** 浏览器标题，写客户会搜的词 */
    pageTitle: z.string().optional(),
    order: z.number(),
    status: z.enum(labStatus),
    /** 详情页的导语，一句话说清是什么 */
    lead: z.string(),
    /** 列表页那块大的主展示和首页入口用的一句话 */
    summary: z.string(),
    /** what、why、method 只有通用版式用，「业务本体」的中文页有自己的演示，不写 */
    what: item.optional(),
    /** rows 是旁边的小示意图，point 是示意图下面那句 */
    why: item.extend({ rows: z.array(row).min(2), point: z.string() }).optional(),
    /** 讲解动画，画面和动作按文件名对应，和场景页一样；不写就没有 */
    story: z.object({
      heading: z.string(),
      /** 静态画面的说明，给读屏和搜索引擎 */
      picture: z.string(),
      note: z.string(),
      groups: z.array(z.object({ name: z.string(), steps: z.array(step).min(1) })).min(1),
    }).optional(),
    /** 想弄明白的问题 */
    questions: z.array(z.string()).min(1),
    method: z.array(step).min(1).optional(),
    /** done 是走完了几步 */
    progress: z.object({ steps: z.array(z.string()).min(2), done: z.number().int().min(0), note: z.string() }),
    /** 结尾的联系区 */
    ask: item,
  }).refine(({ status, progress }) => progress.done <= progress.steps.length && (status !== labStatus[0] || progress.done === 0), '进度和状态对不上：筹备中的还没走完任何一步'),
});

/** 「关于」页。版式在 pages/about.astro，正文只放技术能力那几段 */
const about = defineCollection({
  loader: files('pages', 'about.md'),
  schema: base.extend({
    pageTitle: z.string(),
    /** h1 */
    heading: z.string(),
    intro: z.array(z.string()),
    /** 公司信息。全称、简称、电话、邮箱从 site.config.ts 取 */
    company: z.object({ city: z.string(), scope: z.string(), note: z.string() }),
    /** 名字的意思，左右各一半，中间是 logo 的双帆 */
    naming: z.object({ title: z.string(), parts: z.array(z.object({ word: z.string(), text: z.string() })).length(2), line: z.tuple([z.string(), z.string()]), text: z.string() }),
    /** 可以先核对的几样；标题里的 {{cases}}、{{scenarios}} 会换成实际篇数 */
    proof: item.extend({ cards: z.array(item.extend({ kind: z.string(), path: z.string() })) }),
    /** 每一步谁负责什么 */
    roles: item.extend({ steps: z.array(z.object({ title: z.string(), us: z.string(), you: z.string() })) }),
    /** 怎么做事；有 rows 的带小示意图 */
    ways: item.extend({ cards: z.array(item.extend({ rows: z.array(row).optional() })), more: item }),
    abilities: item.extend({ services: z.array(z.object({ service: reference('services'), text: z.string() })) }),
    limits: item.extend({ cards: z.array(item) }),
  }),
});

const pages = defineCollection({
  loader: files('pages', ['*.md', '!about.md']),
  schema: base.extend({
    /** 浏览器标题，title 太短、看不出讲什么时才写 */
    pageTitle: z.string().optional(),
    /** h1，和 title 不同时才写 */
    heading: z.string().optional(),
    lead: z.string(),
    /** 草稿：站点已经放开收录时，这一页仍然 noindex，也不进 sitemap。定稿后删掉 */
    draft: z.boolean().optional(),
  }),
});

/** 问答页按这个顺序分组 */
export const faqGroups = lang === 'zh'
  ? (['开始之前', '费用与合同', '开发与验收', '数据与安全', '上线以后'] as const)
  : (['Before we start', 'Working from abroad', 'Cost and contract', 'Building and testing', 'Data and security', 'After launch'] as const);

const faq = defineCollection({
  loader: md('faq'),
  schema: z.object({
    question: z.string(),
    group: z.enum(faqGroups),
    /** 组内顺序 */
    order: z.number(),
    /** 是否同时放在首页 */
    home: z.boolean(),
  }),
});

export const collections = { services, scenarios, projects, cases, guides, labs, about, pages, faq };
