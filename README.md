# 宇宙启航官网

Astro 静态站，TypeScript，不用前端框架。推到 `main` 后由 GitHub Actions 构建，发布到两处：打成包给自己的服务器取用，同时照常发布到 GitHub Pages 留作备用。

网址：中文 https://qihanglabs.com/ ，英文 https://qihanglabs.com/en/ ，都允许搜索引擎收录。海外访客打开中文首页会自动进英文版，浏览器语言里有中文的留在中文版

## 本地运行

需要 Node.js 22.23.4 以上。

```sh
npm ci
npm run dev        # 本地开发，中文，http://localhost:4321/
npm run dev:en     # 本地开发，英文，http://localhost:4322/en/；两个不能同时开，要同时看就构建后用静态服务打开 dist/
npm run typecheck  # 类型检查
npm test           # 业务本体页两个例子的规则和状态：补对补错的成绩、退回、改数字、换身份、开标和选定，以及自动播放、接手和续播。中英文各跑一遍，再对照两边的字一条不少、数字一样。另有联系页来源的测试
npm run test:deploy # 自己的服务器用的：取包、退回、静态服务、换容器。要 Linux 和 Docker，先 docker pull caddy:2-alpine
npm run build      # 中文、英文依次构建，合在 dist/ 里，再写上旧地址的跳转页和记着提交号的 version.json；每次清掉内容缓存，换 base 时正文链接才会更新
npm run check      # 检查 dist，两种语言都查：链接、标题、canonical、noindex、hreflang、robots.txt、sitemap、语言切换、旧地址的跳转、禁用词、自我否定的说法、首页要写进 HTML 的文字，英文页面有没有漏掉的中文
npm run check -- --live   # 用同样的规则检查线上地址
npm run share      # 重新生成案例和指南的分享图，图片要一起提交；第一次运行会下载字体
```

## 改内容

| 要改什么 | 在哪里 |
|---|---|
| 站点地址、预览开关、联系方式、备案号 | `site.config.ts` |
| 服务、场景方案、开源项目、指南 | `src/content/` 下对应文件夹，一个 Markdown 文件一页 |
| 项目案例 | `src/content/cases/`，一个 YAML 文件一页，五篇共用 `src/layouts/Case.astro`；加案例时在 `src/components/CaseScreen.astro` 补一张演示画面 |
| 首页和服务页的智能体内容 | `src/components/AgentFlow.astro`、`AgentJobs.astro`、`AgentNews.astro`；三件大事的日期和说法改动时要重新核对原文 |
| 实验室 | `src/content/labs/`，列表页的封面是工作台的静态画面，在 `src/components/flagship/Cover.astro`。一个 Markdown 文件一样，加了文件列表会自己更新，详情页的版式在 `src/pages/labs/[id].astro` 里选。`steps` 是「怎么用到你们公司」，要和「合作方式」页一致；`asks` 是「你可能会问」，每条都要在常见问答或服务页里有依据 |
| 业务本体「让 AI 越用越懂你的业务」 | 页面和首页那一块在 `src/components/flagship/`。字和演示数据：外壳在 `src/data/ontology-shell.ts`，「这张单能发货吗」在 `ontology-demo.ts`，「这批纸箱找谁买」在 `ontology-bids.ts`；其余文字在 `src/content/labs/ontology.md`。规则和画面在 `src/lib/ontology/`，见下面「页面样式」。成绩和答案都现算，不许写死，改了要跑 `npm test`。英文的字在 `src/data-en/` 和 `src/content-en/` 的同名文件里：名字和说法按英文读者另起，数字、规则、版式和中文一样；标点、日期写法、单位也写在这些文件里，代码里不写死 |
| 业务本体在线样机 | 地址在 `site.config.ts` 的 `ontologyDemo`，账号密码不写在官网。使用说明页的字在 `src/data/ontology-guide.ts` 和 `data-en`，截图在 `src/assets/ontology-demo/`；里面的问题和回答要和线上样机一致 |
| 合作方式、关于、隐私政策、版权声明 | `src/content/pages/`；关于页「名字的意思」在 `about.md` 的 `naming`，英文名在 `site.config.ts` |
| 联系页 | 标题、说明和三个步骤在 `src/pages/contact.astro`，表单在 `src/components/ContactForm.astro`，搜索摘要在 `src/content/pages/contact.md`。别处的链接用 `/contact/?from=fra-demo#write` 或 `?from=ontology#write`，提交的内容会带上来源；认哪些值在 `src/data/contact.ts` 的 `message.sources` |
| 需求表单提交到哪里 | 见下面「联系表单发到哪里」 |
| 企业微信二维码 | 图片放进 `src/assets/contact/`，文件名写到 `site.config.ts` 的 `wecomQr` |
| 页脚的分列链接 | `src/data/footer.ts` |
| 常见问答 | `src/content/faq/`，按 `group` 分组；公司还没定的规则，答案里写「开工前写进合同」 |
| 开源项目截图 | `src/assets/fastapi-react-admin/`，来自该仓库的 `docs/screenshots`，MIT 许可 |
| 首页首屏文字、栏目页导语 | `src/pages/` |
| 首页「你可能也在想这些」 | 标题和结论在 `src/data/questions.ts`，卡片里的小组件在 `src/components/QuestionWidget.astro`；只链接到已有页面，内容和文章保持一致 |
| 首页「开源项目」 | 四项功能在 `src/data/project-features.ts`，版式在 `src/components/OpenSource.astro`，截图在 `src/assets/fastapi-react-admin/`；换截图时要一起改镜头对准的点和框出的位置 |
| 场景卡片的小图 | `src/components/Mock.astro`，按场景文件名对应，首页五张较细的在 `src/components/mocks/`；没有对应图的场景只显示文字 |
| 场景页的动画 | 文字在 `src/content/scenarios/` 的 `story` 里；画面在 `src/components/scene/scenes/`，动作在 `src/scripts/scenes/`，都按场景文件名对应，缺了画面构建会报错 |
| logo、图标、分享图 | `logo/`，网站构建时直接引用，不另存副本 |
| 中文案例和指南的分享图 | 图片在 `logo/social/pages/`，上面的字是文章的 `title`。新增文章或改了 `title` 后运行 `npm run share`，看一眼断行再提交；没生成的自动用全站那张 |

- Markdown 里的站内链接写 `/contact/` 这种形式，构建时自动加子路径。
- 服务和场景的 `title` 用在 h1、面包屑和卡片上，`pageTitle` 是浏览器标题，写客户会搜的词。连同后面的网站名，中文尽量不超过 35 个字，英文不超过 65 个字符。
- 指南的 `services`、`scenarios` 写它对应哪些服务和场景，指南侧栏和那些页面上的「相关指南」都从这里来，只写一头。
- 改了正文就更新文件里的 `updated`，它会写进 sitemap。
- `src/content/` 和页面里不能出现「最」「第一」「领先」等词，也不能留「请核对」这类草稿标记，`npm run check` 会拦下来；引用的「最终决策权」除外。
- 演示画面统一只写一句「产品演示，使用演示数据。」，英文是 `Product demo with sample data.`，一个画面写一次；案例写「客户系统不便公开，画面为演示。」。不写自我否定的话，`npm run check` 会查，确有正常用途的句子列在 `scripts/check-site.ts` 的 `except` 里。也不写没有依据的客户数量、效果数字和工期。

## 中文站和英文站

两种语言用同一套页面和组件，各自构建，互不依赖。语言由环境变量 `SITE_LANG`（`zh` 或 `en`，默认 `zh`）传进去，`npm run build` 会两个都建。

| | 中文 | 英文 |
|---|---|---|
| 内容 | `src/content/` | `src/content-en/`，文件名和字段一样，共用 `src/content.config.ts` |
| 组件里的文字 | `src/data/` | `src/data-en/`，组件里写 `#data/文件名`，构建时按语言取；英文文件的类型跟着中文，少一项就报错 |
| 动画里的字和位置 | `src/data/scenes/` | `src/data-en/scenes/`，`shared.ts` 里有英文字宽，框会跟着字变 |
| 字体和排版 | `src/styles/zh.css` | `src/styles/en.css`，用 Instrument Sans |
| logo、图标、分享图 | `logo/` | `logo/en/` |
| 地址、预览开关、联系方式 | `site.config.ts` 的 `zh` | `site.config.ts` 的 `en` |

- **改了一边，想想另一边。** 英文是按英文读者的习惯重写的，不逐句对应，但事实要一致。英文里不写币种、付款方式、响应时间、重叠工时，也不说能开英文会议；没定的，英文都写「written into the contract before work starts」，中文都写「开工前写进合同」。
- 英文没有《源码和著作权》《数据外包》两篇，它们讲的是中国法律。只有一种语言有的页面，语言切换回到另一种语言的首页，由 `src/lib/counterpart.ts` 自动判断。
- 英文表单也发到同一个飞书群，消息标题是「官网需求（英文站）」。没配置机器人或没发出去时，改为复制内容、用邮箱发，不打开中文的飞书表单。
- 英文页面里不能有中文，只有语言切换的「中文」、公司全称、上面的消息标题，和使用说明里要复制进样机的几句问题例外。`npm run check` 会扫描页面、脚本和 SVG。
- 英文站的开源项目截图是用该项目的英文界面加示例数据重新截的，在 `src/assets/fastapi-react-admin/en/`。
- **以后两种语言各用各的域名**：改 `site.config.ts` 里要搬走的那种语言的 `origin`、`base` 和 `outDir`，再单独发布那个文件夹。根目录 404 页里转到英文 404 的那段、中文首页转到英文的那段会自动消失，也不再记语言选择，这时把两份隐私政策里讲它的那句删掉；搬走的那份会有自己的 robots.txt。
- **旧地址**：中文 2026-12-24 那天在 `/zh/` 下发布过，每页各有一个跳转页，清单在 `scripts/redirects.ts`。它们不是页面，不进 sitemap。
- **海外访客自动进英文版**：只有中文首页 `/` 会转，脚本在 `src/layouts/Base.astro` 的 head 最前面。从本站别的页面过来的不转；点过语言切换的按选的来（记在访客浏览器的 localStorage 里）；都没有时，浏览器的语言列表里没有中文、时区也不在中国（含港澳台），才去 `/en/`；中文排在英文后面也算有。从搜索引擎进来的同样处理。旧地址 `/zh/` 靠第一条停在中文，所以不要给它加 `no-referrer`。
- **搜索引擎的爬虫不转**：谷歌爬虫的语言是英文、时区在国外，转走以后中文首页就收录不了。只是不转，它看到的内容和别人完全一样，不要给它单独的内容。

## 联系表单发到哪里

有两种走法，构建时看有没有配置飞书群机器人的地址：

- **配置了**：客户在联系页点「提交」，内容直接发到飞书群，飞书回了成功才显示「已收到」。没发出去时内容保留，可以再试、改用下面的飞书表单，或复制内容。
- **没配置**：打开 `site.config.ts` 里 `feishuForm` 那张飞书表单，内容已经带过去，客户在那边点「提交」。收到的在飞书多维表格「官网需求收集」里。飞书表单的题目改名后，要一起改 `src/lib/request.ts` 里的名字。

隐私政策跟着变：`src/content/pages/privacy.md` 里以 `{{直接提交}}`、`{{飞书表单}}` 开头的条目，构建时只留对应的一种，`npm run check` 会核对。

**配置地址**

1. 在飞书群里加一个「自定义机器人」，安全设置选「自定义关键词」，填「官网需求」。不要开签名校验和 IP 白名单，网页发不过去。
2. 在 GitHub 仓库的 Settings → Secrets and variables → Actions → Variables 里新建 `PUBLIC_FEISHU_HOOK`，值是机器人的地址。**不要写进仓库、PR 或这份说明。**
3. 在 Actions 里对 `main` 手动运行一次「检查与发布」。地址格式不对时构建会报错。

换地址就改这个变量，再运行一次；删掉变量并重新发布，就回到跳转飞书表单。本地试的时候写在命令前面，不读 `.env`：

```sh
PUBLIC_FEISHU_HOOK=<机器人地址> npm run build
```

**地址不是秘密**：它在网页代码里能看到，谁拿到都能往群里发消息，表单里的防垃圾措施拦不住直接调用的人。发布日志里也会显示。被滥用时，在飞书里删掉这个机器人，加一个新的，换上新地址。

## 域名和正式上线

- 地址只在 `site.config.ts` 里写：`origin` 是域名，`base` 是子路径，放在域名根目录时写 `'/'`。链接、图片、canonical、sitemap 和 robots.txt 会跟着变。
- 自定义域名在 GitHub 仓库的 Settings → Pages 里填。发布走 Actions，仓库里不用放 `CNAME` 文件。换域名时先让新域名能解析，再填设置、合并代码，不然页面的样式和链接会失效。
- 收录按语言分开管，由 `site.config.ts` 里各自的 `preview` 决定，现在都是 `false`，已经放开。改成 `true` 的那种语言每页带 `noindex`，两边的 `hreflang` 和 robots.txt 里它的网站地图会自动去掉。
- 两种语言都有的页面用 `hreflang` 互相指，`x-default`（其他语言的访客看哪一版）指英文页。只有中文的页面不写。
- robots.txt 只有域名根目录一份，不拦任何地址：爬虫要能打开页面才看得到 `noindex`。
- 还是草稿的页面，在 `src/content*/pages/` 的文件里写 `draft: true`，站点放开后它仍然 `noindex`，也不进 sitemap；`heading` 里同时写上「（草稿）」或「(draft)」，`npm run check` 靠它核对。定稿后两处一起删掉。现在没有这样的页面。
- `public/` 里的三个文件是搜索平台（谷歌、必应、百度）验证所有权用的，不要删改。
- 百度不收索引型 sitemap，提交时用 `sitemap-0.xml`，不要用 `sitemap-index.xml`。

## 发布到哪里

`main` 检查通过后同时做两件事，互不等待：

1. **GitHub Pages**：和原来一样。
2. **自己的服务器**：把同一份 `dist` 打成 `site-<提交号>-<SHA256 前 8 位>.tar.gz`，放进固定的预发布版本 [site-package](https://github.com/yile2020/web-site/releases/tag/site-package)，最后更新里面的 `latest.json`。只留最近 5 个包。服务器每 2 分钟来看一次，有新的就取走，核对无误后一次切换；任何一步失败，线上保持原来的版本。PR 上只检查，不发布。脚本和安装的测试在单独的任务里，它们失败时只是没有新的安装包，Pages 照常发布。

域名解析指到哪边，访客看到的就是哪边。两边内容、跳转和 404 都一样，用 `node deploy/compare.ts <新服务的地址>` 逐个地址核对。安装、日常命令和退回见 [deploy/README.md](deploy/README.md)。

- **发布后核对**：在 Settings → Secrets and variables → Actions → Variables 里建 `LIVE_CHECK_URL`，值是网站地址，例如 `https://qihanglabs.com`。发布后最多等 10 分钟，直到那里的 `/version.json` 是这次的提交，不然「核对线上版本」这个工作流失败。它单独运行，不挡下一次发布。没建就跳过。域名切到服务器以后再建；日志是公开的，不要填服务器地址。
- **内容有问题**：在 GitHub 上还原那次合并，两边都会换回去。等不及就先在服务器上退回，见 deploy/README.md。
- **服务器出问题**：把域名解析改回 GitHub Pages。Pages 一直在发布，内容是最新的，仓库 Settings → Pages 里的自定义域名不要删。打算一直留在 Pages 时，把两份隐私政策里「托管方的访问记录」一节也改回去。
- 🔴 **切走久了，Pages 的证书会过期**：域名不指向 Pages 时，GitHub 续不上证书。时间久了再切回去，要等 GitHub 重新签发，这之前浏览器会报证书错误，通常几分钟到一小时，最长可能一天。在 Settings → Pages 里看进度，卡住时把自定义域名删掉再填一次。所以网站不加 HSTS，不然等证书这段时间访客连「继续访问」都点不了。

## 待补清单

需要公司提供或确认。联系页和页脚不显示还没有的项目。「待确认」的几项公司内部仍然要定，页面上统一写「开工前写进合同」，不标「待确认」。

**待补充**

- [ ] 企业微信和二维码、办公地址；邮箱暂用 owner 公开的个人邮箱，有公司邮箱后在 `site.config.ts` 换
- [ ] 对外联系人
- [ ] ICP 备案号
- [ ] 可以公开的图片

**待确认**

- [ ] 源码是否交付、著作权归谁
- [ ] 报价方式、付款节点、需求变更怎么计费、模型调用费用由谁承担
- [ ] 维护期限、响应时间、服务时间和收费方式
- [ ] 验收不通过、拖期怎么处理；保密协议用谁的版本；设备类项目的硬件由谁采购
- [ ] 客户数据存在哪里、谁能看、项目结束后怎么处理
- [ ] 全站文案由公司审一遍

## 页面样式

- 颜色、圆角、阴影和公用类在 `src/styles/global.css`，只用 logo 的青色和深蓝。按钮全站一套，用 `src/components/Button.astro`。
- 首页的服务和场景从 `src/content/` 按 `order` 读取，场景取前 5 个。加服务时在 `ServiceCards.astro` 按文件名补一张线条图，不补也能正常显示。
- 脚本有十四处：中文首页把海外访客转到英文、页头（手机菜单、「更多」、毛玻璃换色、记住语言选择）、号码和邮箱的复制、浮动「电话」的展开、从链接打开对应问答、联系页的表单、场景页的动画，业务本体页的主画面和「不是加个聊天框」，首页的精简版主画面，和首页的首屏航迹、项目页签、问题轮播、其他区块动画。关掉 JS 后内容和导航都还能用，表单会隐藏，换成飞书表单的链接，电话和邮箱照常可用。
- 每页都有浮动的「电话」「咨询」，在 `src/components/ContactDock.astro`：宽 860 以内固定在底部，再宽浮在右侧中间。页面给它让出的位置在 `global.css`（`--dock-bar` 和 `--gutter`），改它的大小时两处一起改。
- 电话和邮箱都用 `src/components/Reach.astro` 显示，复制的是 `site.config.ts` 里的原样，不带空格。「复制」只是一个小图标，点完变对勾，提示都浮在旁边，不占位置。有没有这个图标看有没有鼠标，不看屏幕宽度：用手指时点号码直接拨打，只有联系页也有图标。
- 首屏流动的航迹由 `src/scripts/hero-trails.ts` 画在画布上，离开画面就停；画不出来时显示 `Backdrop.astro` 里静态的线。
- 问题区在宽 900、高 620 以上的屏幕上停住，卡片随页面滚动转过来；其他情况是左右滑动。滚动始终是浏览器自己的，脚本只按滚到哪里摆卡片。
- 其他动画用 GSAP，只有首页、场景页和业务本体页加载。首页的在 `src/scripts/sections.ts`：滚到时淡入一次、智能体那段的步骤依次亮起、「开发」卡进度线走一次、服务卡柔光跟着鼠标。小图和项目截图的动画是 CSS 写的，脚本只加类名来播放。起始状态都由脚本设，页面本身就是动画结束后的样子。
- 场景页的动画是自己画的 SVG，按幕播放，一条场景一个文件，滚到附近才下载。人物、机器人、纸张、标签在 `src/components/scene/`，走路、点头、弹出这些动作在 `src/scripts/scenes/kit.ts`，播放、暂停、跳到某一幕在 `src/scripts/scene-player.ts`。加一个场景：写 Markdown 的 `story`，再按文件名补一份画面和一份动作，动作返回时间线和每一幕开始的秒数，幕数要和 `story` 里的条数一样。
- 画面里的字不超过 10 个，字号不小于 26（手机上约 12 像素）；画面左上角和道具上带公司 logo。单据录入、合同审核和客服里有 AI 机器人，其他场景是普通程序，不画机器人。
- 业务本体页的主画面是一个工作台窗口，不联网、不存储。窗口里只放真实系统会有的字，讲解和播放条贴在窗口上面，往下滚时停在页头下面。
- 两个例子共用一个外壳，各记各的进度，换的时候前一个先停下。共用的部分在 `src/lib/ontology/`：`core.ts` 是版本、待确认、对话、核对和当前身份，`play.ts` 是自动播放和续播，`panel.ts` 是窗口里每一块画成什么；`src/scripts/ontology/stage.ts` 管点击、播放和切换。各自的部分：水杯在 `rules.ts`、`desk.ts`、`tour.ts`、`view.ts`，采购询价在 `bids/` 里同名的几个。画面构建时和浏览器里用同一份。
- 采购询价的代码和字点了才下载，网址加 `#caigou`（英文是 `#purchasing`）直接打开它。首页只用水杯那个。
- 看不到的价格不只在回答里挡：图、详情、依据和问过的旧回答一起收起来，`npm test` 会查画出来的全部文字。
- 主画面进了视野才开始播，离开就停，水杯不到 60 秒，采购询价不到 50 秒，不循环。只有水杯会自己开始，放完给一个「再看一个」的按钮。访客点窗口里任何地方就接手，界面停在当时的状态；「接着播放」从访客的状态续上，续不上就回到这一段的开头。每个动作都是状态先变成结果，GSAP 只补上过程，停在一半时走到头就是结果。减少动态效果时不自动播，用上一步、下一步走；没有脚本时是静态的图和文字。
- 工作台的样式在 `src/styles/map.css`（外框和地图，首页也用）、`desk.css` 和 `bids.css`，全部限定在 `.frame` 里。窗口里字号电脑上 13、手机上不小于 12；宽 1200 以内地图、对话、待确认、版本记录分成四页。
- 案例和服务页的卡片滚到时轻轻浮上来（`global.css` 的 `.rise`），开源项目窗口随滚动立起来、问题区进场和问答的展开过渡是纯 CSS，浏览器不支持就没有这个效果。不用 GSAP 的 ScrollTrigger：它加载时会打断锚点跳转和刷新后的滚动恢复。
- 系统设为「减少动态效果」时全部停掉，也不下载 GSAP，首屏显示静态的航迹，轮换词停在第一个，问题区改成左右滑动。
- 场景卡片里的界面是用 HTML 画的演示画面，不放客户名和业务数据。「开源项目」用的是项目仓库里的真实截图。

## 做这一版时的取舍

- 多做了服务、场景方案、指南三个栏目列表页，导航和面包屑需要它们。
- 项目栏目放五篇项目案例和一个开源项目。案例写「由我们团队核心成员主导开发」，不称「客户案例」，不写客户名、产品原名、网址和用户数，画面都是演示；场景方案写客户常碰到的困境和解决办法，只有画面是演示，页面上写「客户系统不便公开，画面为演示。」，不写「为某客户做过」、客户数量和效果数字。开源项目标明「开源项目，非客户案例」。星标数是写死的，带日期；更新时连同页面里核对的版本一起改。
- 联系表单直接发到飞书群机器人：网站只有静态文件，没有后端，也不想为一张表单加云函数，而飞书的这个接口允许网页直接调用。代价是地址公开，见「联系表单发到哪里」。发群里的消息只用 `plain_text`，客户就没法 @ 所有人或伪装链接。备用的飞书表单用 `prefill_题目名=内容` 把填的带过去，1500 字以内实测能完整带到。
- 不做 llms.txt，不加 FAQPage 标记。
- 中文用访客系统自带的字体。英文用 Instrument Sans，只放拉丁字母的一份，由本站自己提供，不连外部字体服务。logo 里的中文字形只用于 logo。案例和指南的分享图用 Noto Sans SC Bold，字已经画进图片，仓库和网页里都没有这个字体文件。
- TypeScript 用 6.x，因为 `@astrojs/check` 还不支持 7。
- 客户大部分在国内，所以中文放在根路径，英文在 `/en/`。旧地址用网页自己跳转：GitHub Pages 做不了 301，自己的服务器也不另做，两边才一致。
- `npm audit` 会报 Astro 依赖的 svgo 相关漏洞，目前没有上游修复。它只在构建时处理本仓库自己的 SVG，不进入线上页面。

## 协作

- 改动走 PR，检查通过后再合并。`main` 一更新就会发布到两处。
- 这是公开仓库。提交用 GitHub 提供的 noreply 邮箱；不要写入密钥、内部地址、服务器的地址和登录方式，或未公开的公司资料。

## 许可

**本仓库公开可见，但不是开源项目。** 只供查看和参考，保留所有权利；未经书面许可，不得复制分发、用于其他网站或项目、部署镜像，也不得使用公司名称和 logo。全文见 [LICENSE](LICENSE)。

第三方内容按各自的许可：开源依赖；`src/assets/fastapi-react-admin/` 的截图（MIT）；logo 英文字形所用的 Chakra Petch 字体、英文站的 Instrument Sans 字体、分享图用的 Noto Sans SC 字体（都是 SIL OFL 1.1）；首页动画用到的 GSAP 和改自 Magic UI 的写法，见 [THIRD-PARTY.md](THIRD-PARTY.md)。
