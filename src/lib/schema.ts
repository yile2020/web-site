import { lang, site, sites } from '../../site.config.ts';
import { phone } from './phone.ts';
import { shareImage } from './share.ts';
import { absoluteUrl } from './url.ts';

type Node = Record<string, unknown>;
export type Crumb = { name: string; path: string };

/** 两种语言说的是同一家公司，标识和网址都用中文首页的 */
const organizationId = absoluteUrl('/#organization', sites.zh);

export function organization(): Node {
  const { email } = site.contact;
  return {
    '@type': 'Organization',
    '@id': organizationId,
    // 和网站名写法相同，注册全称放 legalName
    name: site.name,
    legalName: site.legalName,
    alternateName: [lang === 'zh' ? site.englishName : site.legalNote],
    url: absoluteUrl('/', sites.zh),
    logo: absoluteUrl('/app-icon-512.png'),
    description: site.description,
    address: { '@type': 'PostalAddress', addressLocality: lang === 'zh' ? '深圳' : 'Shenzhen', addressCountry: 'CN' },
    ...(phone && { telephone: phone.international }),
    ...(email && { email }),
  };
}

/** 网站名，搜索引擎只认域名根目录首页上的这一份 */
export function website(): Node {
  return {
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    name: site.name,
    ...(site.englishName !== site.name && { alternateName: site.englishName }),
    url: absoluteUrl('/'),
    inLanguage: site.tag,
    publisher: { '@id': organizationId },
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

/** 开源项目不是公司产品，所以不写 provider / author */
export function sourceCode(
  data: { title: string; description: string; path: string },
  source: { repo: string; license: string; languages: string[] },
): Node {
  return {
    '@type': 'SoftwareSourceCode',
    name: data.title,
    description: data.description,
    url: absoluteUrl(data.path),
    codeRepository: source.repo,
    license: source.license,
    programmingLanguage: source.languages,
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
    image: shareImage(data.path).url,
    inLanguage: site.tag,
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

/** 页面上显示的日期：中文 2026-12-24，英文 December 24, 2026 */
export const shownDate = (date: Date) => (lang === 'zh' ? isoDate(date) : date.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' }));
