import { getCollection, getEntries } from 'astro:content';

type Link = { name: string; path: string };

const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) => a.data.order - b.data.order;

export const getServices = async () => (await getCollection('services')).sort(byOrder);
export const getScenarios = async () => (await getCollection('scenarios')).sort(byOrder);
export const getProjects = async () => (await getCollection('projects')).sort(byOrder);
export const getCases = async () => (await getCollection('cases')).sort(byOrder);
export const getLabs = async () => (await getCollection('labs')).sort(byOrder);
export const getGuides = async () => (await getCollection('guides')).sort(byOrder);

/** 引用的服务、方案和案例，转成页面上的链接 */
export const serviceLinks = async (refs: Parameters<typeof getEntries<'services'>>[0]): Promise<Link[]> =>
  (await getEntries(refs)).map(({ id, data }) => ({ name: data.title, path: `/services/${id}/` }));
export const scenarioLinks = async (refs: Parameters<typeof getEntries<'scenarios'>>[0]): Promise<Link[]> =>
  (await getEntries(refs)).map(({ id, data }) => ({ name: data.title, path: `/scenarios/${id}/` }));
/** 和某个服务、方案或开源项目有关的案例 */
export const caseLinks = async (field: 'services' | 'scenarios' | 'project', id: string): Promise<Link[]> =>
  (await getCases()).filter(({ data }) => [data[field]].flat().some((ref) => ref?.id === id)).map((entry) => ({ name: entry.data.title, path: `/projects/${entry.id}/` }));
/** 和某个服务或方案有关的指南 */
export const guideLinks = async (field: 'services' | 'scenarios', id: string): Promise<Link[]> =>
  (await getGuides()).filter(({ data }) => data[field].some((ref) => ref.id === id)).map((entry) => ({ name: entry.data.title, path: `/guides/${entry.id}/` }));
