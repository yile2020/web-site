import { site } from '../../site.config';
import { href } from '../lib/url';

export function GET() {
  const icon = (name: string, size: number, purpose: string) => ({
    src: href(`/${name}`),
    sizes: `${size}x${size}`,
    type: 'image/png',
    purpose,
  });
  const manifest = {
    name: site.name,
    lang: site.tag,
    start_url: site.base,
    display: 'browser',
    background_color: '#F2F7F7',
    theme_color: '#F2F7F7',
    icons: [
      icon('app-icon-192.png', 192, 'any'),
      icon('app-icon-512.png', 512, 'any'),
      icon('maskable-512.png', 512, 'maskable'),
    ],
  };
  return new Response(JSON.stringify(manifest), { headers: { 'Content-Type': 'application/manifest+json' } });
}
