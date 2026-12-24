import { readFileSync } from 'node:fs';
import type { APIRoute, GetStaticPaths } from 'astro';
import { lang } from '../../site.config';
import { shareFiles } from '../lib/share';

/** 网站图标和分享图：构建时直接从 logo/ 取，仓库里只留一份源文件 */
const assets: Record<string, { file: string; type: string }> = {
  'favicon.ico': { file: 'icons/favicon.ico', type: 'image/x-icon' },
  'favicon.svg': { file: lang === 'zh' ? 'icons/favicon.svg' : `${lang}/favicon.svg`, type: 'image/svg+xml' },
  'favicon-48.png': { file: 'icons/favicon-48.png', type: 'image/png' },
  'apple-touch-icon.png': { file: 'icons/apple-touch-icon.png', type: 'image/png' },
  'app-icon-192.png': { file: 'icons/app-icon-192.png', type: 'image/png' },
  'app-icon-512.png': { file: 'icons/app-icon-512.png', type: 'image/png' },
  'maskable-512.png': { file: 'icons/maskable-512.png', type: 'image/png' },
  'share-1200x630.png': { file: lang === 'zh' ? 'social/share-1200x630.png' : `${lang}/share-1200x630.png`, type: 'image/png' },
  ...Object.fromEntries(Object.entries(shareFiles).map(([asset, file]) => [asset, { file, type: 'image/png' }])),
};

export const getStaticPaths = (() => Object.keys(assets).map((asset) => ({ params: { asset } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => {
  const { file, type } = assets[params.asset!];
  return new Response(new Uint8Array(readFileSync(`logo/${file}`)), { headers: { 'Content-Type': type } });
};
