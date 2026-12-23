import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const md = (dir: string) => glob({ base: `./src/content/${dir}`, pattern: '*.md' });

const base = z.object({
  title: z.string(),
  /** 搜索结果里的摘要，每页必须不同 */
  description: z.string().min(30).max(120),
  updated: z.coerce.date(),
});

const services = defineCollection({
  loader: md('services'),
  schema: base.extend({
    order: z.number(),
    /** 首页和列表页用的一句话 */
    summary: z.string(),
  }),
});

const scenarios = defineCollection({
  loader: md('scenarios'),
  schema: base.extend({
    order: z.number(),
    /** 对应的服务，可以有几项 */
    services: z.array(reference('services')).min(1),
    problem: z.string(),
    approach: z.string(),
    deliverables: z.string(),
    acceptance: z.string(),
  }),
});

const guides = defineCollection({
  loader: md('guides'),
  schema: base.extend({
    order: z.number(),
    published: z.coerce.date(),
    /** 放在正文前面的结论 */
    conclusion: z.string(),
  }),
});

const pages = defineCollection({
  loader: md('pages'),
  schema: base.extend({
    /** h1，和 title 不同时才写 */
    heading: z.string().optional(),
    lead: z.string(),
  }),
});

const faq = defineCollection({
  loader: md('faq'),
  schema: z.object({
    question: z.string(),
    order: z.number(),
    /** 公司规则还没定的，显示「规则待确认」 */
    pending: z.boolean(),
    /** 是否同时放在首页 */
    home: z.boolean(),
  }),
});

export const collections = { services, scenarios, guides, pages, faq };
