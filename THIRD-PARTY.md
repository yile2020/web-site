# 第三方许可

本仓库用到的第三方代码，各自按原来的许可使用，不受本仓库 [LICENSE](LICENSE) 影响。

## Magic UI

首页这几处动画的做法改自 Magic UI，用 GSAP 和 CSS 重写：

- 首屏的光沿航迹移动，改自 [animated-beam](https://github.com/magicuidesign/magicui/blob/28abf27952b76cf21a384055ad0eb501222a5656/apps/www/registry/magicui/animated-beam.tsx)，在 `src/components/Backdrop.astro` 和 `src/pages/index.astro`。
- 区块淡入，改自 [blur-fade](https://github.com/magicuidesign/magicui/blob/28abf27952b76cf21a384055ad0eb501222a5656/apps/www/registry/magicui/blur-fade.tsx)，去掉了模糊，在 `src/scripts/sections.ts`。
- 客服示意里的对话依次出现，改自 [animated-list](https://github.com/magicuidesign/magicui/blob/28abf27952b76cf21a384055ad0eb501222a5656/apps/www/registry/magicui/animated-list.tsx)，在 `src/scripts/sections.ts`。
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
