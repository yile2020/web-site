# 自己的服务器

服务器上有两样东西：一个只读的 Caddy 容器提供网页，一个定时任务每 2 分钟看一次有没有新版本。证书和域名由前面的反向代理负责，这里只在本机开一个端口。

🔴 仓库是公开的：服务器的地址、端口、登录方式和上面的其他服务都不要写进来，下面一律用占位符。

| 文件 | 做什么 |
|---|---|
| `install.sh` | 安装、升级、卸载，可以重复运行 |
| `web-site` | 日常命令，装好后直接用 |
| `pull.sh` | 取新版本、切换、退回 |
| `serve.sh`、`Caddyfile` | 启动静态服务，和它的配置 |
| `swap.sh` | 换上新的容器，不行就放回旧的 |
| `web-site.service`、`web-site.timer` | 定时任务 |
| `pack.sh`、`release.sh`、`live-check.sh` | 在 GitHub Actions 里打包、发布、核对 |
| `compare.ts` | 逐个地址对比两处的网站 |
| `*.test.*`、`fixture.ts` | 测试 |

## 安装

服务器上要有 systemd、Docker 和 `caddy:2-alpine` 镜像。安装时不下载镜像，没有就先 `docker pull caddy:2-alpine`，或用 `CADDY_IMAGE=` 换成已有的。

🔴 先开 tmux（或 screen）再运行：换容器时网站会断几秒，在 tmux 里就不怕网页终端掉线。万一换到一半断了，脚本会自动放回旧的；被强行杀掉或断电时来不及放回，再运行一次安装命令就会先恢复旧的，再继续。

用 root 运行：

```sh
curl -fsSL https://raw.githubusercontent.com/yile2020/web-site/main/deploy/install.sh | LISTEN=<监听地址>:<端口> bash
```

- `LISTEN`：反向代理访问得到的地址。反向代理直接装在服务器上时用 `127.0.0.1`；在容器里时用 Docker 网桥的网关地址。不要用 `0.0.0.0`，外面能绕过反向代理直接打开。
- 还可以加：`QUIET=HH:MM-HH:MM` 每天这段时间不取新版本，按服务器的时区算；`LIMIT_RATE=200k` 下载限速，默认就是这个。
- 端口有人在用（别人停着的容器也算）、没有镜像、参数不对时直接停下，不改动服务器。
- 装好后会留一个标记 `/opt/web-site/.web-site-installer`。没有标记，而 `/opt/web-site`、`/var/lib/web-site`、`/etc/web-site.env`、`web-site` 命令、同名的 systemd 单元或用户已经存在，就当作是别人的，装和卸都停下。
- 装好后参数记在 `/etc/web-site.env`，以后不用再写。

最后显示「装好了」和当前版本就成了。再让反向代理把网站的域名转到 `<监听地址>:<端口>`：不要另外压缩、改写地址或加缓存头；🔴 隐私政策写了没有开启访问日志，反向代理上也不能为这个域名开。

## 日常

| 命令 | 做什么 |
|---|---|
| `web-site` | 当前是哪一版、能退到哪几版、上次的结果 |
| `web-site rollback` | 马上退回上一版，自动更新停住；再运行一次再退一版 |
| `web-site rollback <提交号>` | 退到指定的那一版，只认本机留着的 5 版 |
| `web-site resume` | 恢复自动更新，马上换到最新 |
| `web-site update` | 不等定时任务，现在就取 |
| `web-site uninstall` | 全部卸载 |

- 更新和退回只切换文件，不重启容器，也不碰反向代理。每一版的 `previous` 记下切换前正在用的版本。退回以后再更新，从退回的那一版接着记。旧脚本留下的版本没有记录，需要用 `rollback <提交号>` 指定。
- 失败的原因在 `web-site` 的「上次」一行，完整的用 `journalctl -u web-site`。
- **升级这里的脚本或配置**：它们不会自动更新，因为安装要用 root，自动更新的只有网页。合并以后再运行一次安装命令，不用写参数。静态服务的配置变了会重建容器，网站中断几秒，所以也在 tmux 里运行。新的打不开就放回原来的：每个容器用自己那份配置（`Caddyfile.<哈希>`），放回后再查一次，结果照实显示。
- 停住期间发布，或发布时正好在安静时段，「核对线上版本」会失败，恢复后在 Actions 里重跑「核对线上版本」。
- 同一个提交重新发布（例如改了仓库变量），`version.json` 不变，核对会立刻通过，新内容要等定时任务取走才生效。

## 几个取舍

- 比的是包的 SHA256，不只是提交号：改了仓库变量再发布，提交号一样、内容不同。
- 定时任务用低权限用户 `web-site`，下载和解包都不用 root；容器里用 `nobody`，网页目录只读。
- 解包时不用包里的修改时间：打包时把时间抹平了，照搬会让大小没变的文件 ETag 也不变，浏览器一直用旧的。
- 刚切换完，还开着旧页面的人会来要旧版本的脚本，从留着的几版里给。
- 包名带一段 SHA256，发布时核对完整摘要。新清单传好后，先把 `latest.json` 改名为 `latest.old.json`，再把新清单改名为 `latest.json`。两次改名之间如果中断，重跑发布会先恢复主清单。
- 已有版本时，主清单返回 404 也会报错并保留当前版本和退回记录，等下次更新再试。只有首次安装且主清单返回 404 时才读 `latest.old.json`，清单和包照常校验。只认主清单的旧脚本需等入口恢复。两种脚本都不读取待发布的 `latest.next.json`。
- 发布后清理旧包时保留两份清单引用的包。清理失败会在 Actions 中警告，可能暂时多于 5 个包，重跑同一版会重试清理。清理警告不影响「核对线上版本」，版本不符仍会失败。
- 压缩包里只收普通文件，名字只能用字母、数字和 `_ @ + . / -`。别的名字打包时就会报错。

## 本机试

```sh
npm run build && deploy/pack.sh dist package
mkdir -p /tmp/www/current && cp -r dist /tmp/www/current/site
LISTEN=127.0.0.1:8080 WWW=/tmp/www NAME=web-site-try deploy/serve.sh
node deploy/compare.ts http://127.0.0.1:8080   # 和线上比，两边要是同一个提交、同样的仓库变量
docker rm -f web-site-try
```

`install.test.sh` 会在系统里建用户和定时任务，只在 GitHub Actions 的临时机器上跑。
