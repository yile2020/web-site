# 第三方许可

本仓库用到的第三方代码，各自按原来的许可使用，不受本仓库 [LICENSE](LICENSE) 影响。

## Magic UI

首页这两处动画的做法改自 Magic UI，用 GSAP 和 CSS 重写：

- 区块淡入，改自 [blur-fade](https://github.com/magicuidesign/magicui/blob/28abf27952b76cf21a384055ad0eb501222a5656/apps/www/registry/magicui/blur-fade.tsx)，去掉了模糊，在 `src/scripts/sections.ts`。
- 服务卡上跟着鼠标的柔光，改自 [magic-card](https://github.com/magicuidesign/magicui/blob/28abf27952b76cf21a384055ad0eb501222a5656/apps/www/registry/magicui/magic-card.tsx) 的 gradient 模式，在 `src/scripts/sections.ts` 和 `src/pages/index.astro`。

```text
MIT License

Copyright (c) Magic UI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## GSAP

首页动画用 [GSAP](https://gsap.com)，版权归 GreenSock / Webflow 所有，按 [GSAP 标准许可（Standard "no charge" license）](https://gsap.com/standard-license)使用。它可以免费商用，但不是 MIT。

## Instrument Sans

英文站的字体，来自 [Instrument Sans](https://github.com/Instrument/instrument-sans)，Copyright 2022 The Instrument Sans Project Authors，按 SIL Open Font License 1.1 使用，可以商用。许可全文在 `src/assets/fonts/instrument-sans-OFL.txt`。

## Noto Sans SC

案例和指南的分享图里的文字，用 [Noto Sans SC](https://github.com/notofonts/noto-cjk) Bold 画成，Copyright 2014-2021 Adobe，按 SIL Open Font License 1.1 使用，可以商用。字体由 `scripts/share-images.ts` 在本地生成图片时下载，仓库里不放字体文件。

## Chakra Petch

中英文 logo 里的拉丁字形来自 [Chakra Petch](https://github.com/cadsondemak/Chakra-Petch)，Copyright 2018 The Chakra Petch Project Authors，SIL Open Font License 1.1。logo 里已经转成路径，仓库里不放字体文件。
