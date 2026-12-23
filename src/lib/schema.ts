import { site } from '../../site.config.ts';
import { absoluteUrl } from './url.ts';

type Node = Record<string, unknown>;
export type Crumb = { name: string; path: string };

const organizationId = absoluteUrl('/#organization');

export function organization(): Node {
  const { phone, email } = site.contact;
  return {
    '@type': 'Organization',
    '@id': organizationId,
    name: site.legalName,
    alternateName: site.name,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/app-icon-512.png'),
    description: site.description,
    ...(phone && { telephone: phone }),
    ...(email && { email }),
  };
}

export function service(name: string, description: string, path: string): Node {
  return {
    '@type': 'Service',
    name,
    serviceType: name,
    description,
    url: absoluteUrl(path),
    provider: organization(),
  };
}

export function article(data: {
  title: string;
  description: string;
  path: string;
  published: Date;
  updated: Date;
}): Node {
  return {
    '@type': 'Article',
    headline: data.title,
    description: data.description,
    image: absoluteUrl('/share-1200x630.png'),
    inLanguage: 'zh-CN',
    datePublished: isoDate(data.published),
    dateModified: isoDate(data.updated),
    mainEntityOfPage: absoluteUrl(data.path),
    author: organization(),
    publisher: { '@id': organizationId },
  };
}

export function breadcrumbs(crumbs: Crumb[]): Node {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
