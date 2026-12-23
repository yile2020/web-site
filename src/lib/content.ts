import { getCollection } from 'astro:content';

const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) => a.data.order - b.data.order;

export const getServices = async () => (await getCollection('services')).sort(byOrder);
export const getScenarios = async () => (await getCollection('scenarios')).sort(byOrder);
export const getProjects = async () => (await getCollection('projects')).sort(byOrder);
export const getGuides = async () => (await getCollection('guides')).sort(byOrder);
