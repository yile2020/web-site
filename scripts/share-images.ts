// 生成案例和指南的分享图：npm run share。只在本地跑，图片提交进仓库，构建时直接用。
// 新增文章或改了 title 后重跑；加 --sheet <文件夹> 会另外拼两张总览，用来看缩成聊天里的小图后标题清不清楚。
// 文字先转成图形再画，不用系统里的字体。字体第一次运行时下载，校验后放在 node_modules/.cache/ 里。
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { create, type Font } from 'fontkitten';
import sharp from 'sharp';
import { sites } from '../site.config.ts';

/** 思源黑体（Noto Sans SC）Bold，SIL OFL 1.1 */
const source = {
  url: 'https://raw.githubusercontent.com/notofonts/noto-cjk/Sans2.004/Sans/SubsetOTF/SC/NotoSansSC-Bold.otf',
  sha256: 'c6cb5a93abaa9edc8ee7463b7ebb7f42d618d40e6ed2f7a5371c97b0b64767c0',
};
const cache = 'node_modules/.cache/share-font/NotoSansSC-Bold.otf';
const out = 'logo/social/pages';
const sections = [
  { label: '项目案例', dir: 'cases', path: 'projects' },
  { label: '指南', dir: 'guides', path: 'guides' },
];

const width = 1200;
const height = 630;
const margin = 72;
const colors = { back: '#06182B', sail: '#0C2B42', teal: '#22DDCB', text: '#FFFFFF', quiet: '#A9BBC9' };

async function loadFont() {
  if (!existsSync(cache)) {
    const response = await fetch(source.url);
    if (!response.ok) throw new Error(`字体下载失败：${response.status}`);
    mkdirSync(join(cache, '..'), { recursive: true });
    writeFileSync(cache, new Uint8Array(await response.arrayBuffer()));
  }
  const data = readFileSync(cache);
  if (createHash('sha256').update(data).digest('hex') !== source.sha256) throw new Error(`${cache} 和记录的校验值不一致，删掉后重跑`);
  return create(data) as Font;
}

const font = await loadFont();

function glyph(char: string) {
  const found = font.glyphForCodePoint(char.codePointAt(0)!);
  if (found.id === 0) throw new Error(`字体里没有「${char}」`);
  return found;
}
/** 一行字多宽，按 1 号字算。行末的标点只有左半边有墨，不占右边 */
const measure = (line: string) => [...line.replace(/[，。：；、]$/, '')].reduce((sum, char) => sum + glyph(char).advanceWidth, 0) / font.unitsPerEm;

/** 把一行字画成图形，y 是基线 */
function draw(line: string, x: number, y: number, size: number, fill: string) {
  const scale = size / font.unitsPerEm;
  let left = 0;
  const shapes = [...line].map((char) => {
    const { path, advanceWidth } = glyph(char);
    const shape = `<path transform="translate(${left})" d="${path.toSVG()}"/>`;
    left += advanceWidth;
    return shape;
  });
  return `<g fill="${fill}" transform="translate(${x} ${y}) scale(${scale} ${-scale})">${shapes.join('')}</g>`;
}

/** 标题的所有断法：只在词与词之间断，标点不放行首，每行至少三个字 */
function breaks(title: string, count: number): string[][] {
  if (count === 1) return [[title]];
  const words = [...new Intl.Segmenter('zh', { granularity: 'word' }).segment(title)].map(({ segment }) => segment);
  return words.slice(1).flatMap((word, i) => {
    const first = words.slice(0, i + 1).join('').trim();
    const rest = words.slice(i + 1).join('').trim();
    const before = words[i]!;
    // 单字词不和两边断开（「著作|权」「项目|的」），只有「和」「与」这类连词可以放行首
    const single = (before.length === 1 && !/[，：\s]/.test(before)) || (word.length === 1 && !/[，：\s]/.test(before) && !/[和与或]/.test(word));
    if (/^[，。、？！：；）」\s]/.test(word) || single || first.length < 3 || rest.length < 3) return [];
    return breaks(rest, count - 1).map((lines) => [first, ...lines]);
  });
}

/** 字尽量大，最多三行；同样大时选各行长短最接近的，优先断在标点后面 */
function layout(title: string) {
  const room = width - margin * 2;
  let best = { lines: [title], size: 0, score: -Infinity };
  for (const [count, limit] of [[1, 132], [2, 124], [3, 108]] as const) {
    for (const lines of breaks(title, count)) {
      const widths = lines.map(measure);
      const longest = Math.max(...widths);
      const size = Math.floor(Math.min(limit, room / longest));
      const uneven = widths.reduce((sum, value) => sum + (longest - value) ** 2, 0);
      const score = size * 2 - uneven * 1.5 + lines.slice(0, -1).filter((line) => /[，：]$/.test(line)).length * 30;
      if (score > best.score) best = { lines, size, score };
    }
  }
  if (best.size < 88) throw new Error(`「${title}」太长，缩成小图读不清，标题要短一些`);
  return best;
}

/** 取 logo 里的图形，按宽或高缩放。fill 不写就用原来的颜色 */
function logo(file: string, x: number, y: number, tall: number, fill?: string) {
  const svg = readFileSync(`logo/${file}`, 'utf8');
  const [left, top, , size] = svg.match(/viewBox="(.*?)"/)![1]!.split(' ').map(Number) as [number, number, number, number];
  const shapes = svg.replace(/^[\s\S]*?<\/title>|<\/svg>\s*$/g, '');
  return `<g transform="translate(${x} ${y}) scale(${tall / size}) translate(${-left} ${-top})">${fill ? shapes.replace(/fill="[^"]*"/g, `fill="${fill}"`) : shapes}</g>`;
}

function picture(title: string, label: string) {
  const { lines, size } = layout(title);
  const step = size * 1.24;
  // 标题在 logo 和域名之间居中；汉字的墨大约在基线上 0.38 倍字号处居中
  const start = 346 - (step * (lines.length - 1)) / 2 + size * 0.38;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
<rect width="100%" height="100%" fill="${colors.back}"/>
${logo('mark/svg/mark-on-dark.svg', 760, 130, 560, colors.sail)}
${logo('horizontal/svg/horizontal-on-dark.svg', margin, 56, 84)}
${draw(label, width - margin - measure(label) * 44, 114, 44, colors.teal)}
${lines.map((line, i) => draw(line, margin, start + step * i, size, colors.text)).join('\n')}
${draw(new URL(sites.zh.origin).host, margin, 578, 36, colors.quiet)}
</svg>`;
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
/** 页面路径对应图上的标题，页面用它判断有没有专用图 */
const titles: Record<string, string> = {};
for (const { label, dir, path } of sections) {
  for (const file of readdirSync(`${sites.zh.content}/${dir}`).sort()) {
    const id = file.replace(/\.\w+$/, '');
    const title = readFileSync(`${sites.zh.content}/${dir}/${file}`, 'utf8').match(/^title: (.+)$/m)![1]!.trim();
    const image = await sharp(Buffer.from(picture(title, label))).png({ palette: true, colours: 64, effort: 10 }).toBuffer();
    writeFileSync(`${out}/${path}-${id}.png`, image);
    titles[`/${path}/${id}/`] = `${label}：${title}`;
    console.log(`${path}-${id}.png  ${Math.round(image.length / 1024)} KB  ${layout(title).size} 号  ${layout(title).lines.join(' / ')}`);
  }
}
writeFileSync(`${out}/titles.json`, `${JSON.stringify(titles, null, 2)}\n`);

const sheet = process.argv.includes('--sheet') && process.argv[process.argv.indexOf('--sheet') + 1];
if (sheet) {
  mkdirSync(sheet, { recursive: true });
  const files = readdirSync(out).filter((file) => file.endsWith('.png'));
  for (const [name, wide, columns] of [['总览', 600, 3], ['缩到240宽', 240, 4]] as const) {
    const tall = Math.round((wide * height) / width);
    const gap = 16;
    await sharp({ create: { width: columns * (wide + gap) + gap, height: Math.ceil(files.length / columns) * (tall + gap) + gap, channels: 3, background: '#E8EDEF' } })
      .composite(await Promise.all(files.map(async (file, i) => ({
        input: await sharp(`${out}/${file}`).resize(wide, tall).toBuffer(),
        left: gap + (i % columns) * (wide + gap),
        top: gap + Math.floor(i / columns) * (tall + gap),
      }))))
      .png()
      .toFile(join(sheet, `分享图-${name}.png`));
  }
}
