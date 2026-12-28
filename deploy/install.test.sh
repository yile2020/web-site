#!/usr/bin/env bash
# 在一台真的机器上把安装、升级、退回、卸载走一遍：install.test.sh dist
# 会改动系统（建用户、定时任务、容器），只在工作流的临时机器上跑；在别处要自己写 ALLOW_INSTALL_TEST=1。
set -euo pipefail
[[ ${CI:-} == true || ${ALLOW_INSTALL_TEST:-} == 1 ]] || { echo '这个测试会改动系统，只在工作流里跑' >&2; exit 1; }
[[ ! -e /opt/web-site ]] || { echo '这台机器上已经装了，不能在这里测试' >&2; exit 1; }
here=$(cd "$(dirname "$0")" && pwd)
dist=$1
work=$(mktemp -d)
listen=127.0.0.1:28080
url=http://$listen

pass() { echo "ok - $*"; }
fail() { echo "not ok - $*" >&2; journalctl -u web-site.service --no-pager -n 20 >&2 || true; exit 1; }
check() { local name=$1; shift; if "$@"; then pass "$name"; else fail "$name"; fi; }
refuses() { local name=$1 want=$2 out; shift 2; if out=$("$@" 2>&1); then fail "$name：本该报错"; fi; [[ $out == *"$want"* ]] || fail "$name：$out"; pass "$name"; }
is_live() { [[ $(curl -fsS "$url/version.json") == "$1" ]]; }
id_of() { docker inspect -f '{{.Id}}' web-site; }
# 用相对路径运行，要用这一份，不能悄悄去下载线上的
setup() { (cd "${from:-$here/..}" && sudo env SOURCE=http://127.0.0.1:28081 "$@" bash deploy/install.sh) | tee "$work/log"; }
uninstall() { sudo bash "$here/install.sh" uninstall; }

mkdir "$work/served"
python3 -m http.server 28081 --bind 127.0.0.1 --directory "$work/served" >/dev/null 2>&1 &
server=$!
trap 'kill $server; rm -rf "$work"' EXIT
"$here/pack.sh" "$dist" "$work/served"
first=$(<"$dist/version.json")

refuses '没写 LISTEN 就不装' 'LISTEN' setup
refuses '没有镜像就不装，也不下载' '没有镜像' setup LISTEN=$listen CADDY_IMAGE=caddy:not-here
refuses '端口有人在用就不装' '已经有人在用' setup LISTEN=127.0.0.1:28081
refuses '端口写错就不装' 'LISTEN 不对' setup LISTEN=127.0.0.1:70000
refuses '地址写错就不装' 'LISTEN 不对' setup LISTEN=127.0.0.300:28080
docker create --name parked -p 127.0.0.1:28080:80 caddy:2-alpine >/dev/null
refuses '端口是别人停着的容器的，也不装' '容器 parked' setup LISTEN=$listen
docker rm parked >/dev/null
docker create --name web-site-old caddy:2-alpine >/dev/null
refuses '有别人的同名容器就不装' '不是这个脚本建的' setup LISTEN=$listen
check '别人的容器还在' docker inspect -f '别人的' web-site-old
docker rm web-site-old >/dev/null
sudo useradd --system --home-dir /srv/other web-site
refuses '有别人的同名用户就不装' '用户 web-site' setup LISTEN=$listen
sudo userdel web-site
sudo groupadd web-site
refuses '有别人的同名用户组就不装' '用户组 web-site' setup LISTEN=$listen
check '别人的用户组还在，没有建用户' test -n "$(getent group web-site)" -a -z "$(getent passwd web-site)"
sudo groupdel web-site

# 同名的文件是别人的：装和卸都要停下，一个字都不改，也不执行别人的配置
refuses '没装过就卸载，什么都不做' '没有用这个脚本装过' uninstall
for path in /opt/web-site/app /var/lib/web-site/data /etc/web-site.env /usr/local/bin/web-site /etc/systemd/system/web-site.service /etc/systemd/system/web-site.timer; do
  top=$path
  case $path in /opt/*|/var/*) top=$(dirname "$path"); sudo mkdir "$top" ;; esac
  echo "touch $work/executed" | sudo tee "$path" >/dev/null
  refuses "已有别人的 $top 就不装" "$top" setup LISTEN=$listen
  refuses "已有别人的 $top 也不卸载" '没有用这个脚本装过' uninstall
  check "别人的 $top 没有动" test "$(sudo cat "$path")" = "touch $work/executed" -a ! -e "$work/executed"
  sudo rm "$path"
  [[ $top == "$path" ]] || sudo rmdir "$top"
done
check '上面几次都没有动系统' test ! -e /opt/web-site -a ! -e /etc/web-site.env

setup LISTEN=$listen
check '用的是这一份脚本，没有去下载' test -z "$(grep 下载脚本 "$work/log")"
check '装好就能打开，是最新的提交' is_live "$first"
check '少斜杠、404 正常' test "$(curl -s -o /dev/null -w '%{http_code}' $url/about) $(curl -s -o /dev/null -w '%{http_code}' $url/nope)" = '301 404'
check '定时任务开着' systemctl is-active --quiet web-site.timer
check '网页归低权限用户' test "$(sudo stat -c %U /var/lib/web-site/www/current/site)" = web-site
check '容器不是 root，目录只读' test "$(docker inspect -f '{{.Config.User}} {{.HostConfig.ReadonlyRootfs}} {{(index .Mounts 0).RW}} {{(index .Mounts 1).RW}}' web-site)" = '65534:65534 true false false'

before=$(id_of)
setup
check '再装一次不用写参数，容器不重启' test "$(id_of)" = "$before"

# 新配置能通过 caddy validate，但听错了端口，起来后打不开
mkdir "$work/bad"
cp -R "$here" "$work/bad/deploy"
sed -i 's/^:8080 {/:8081 {/' "$work/bad/deploy/Caddyfile"
from=$work/bad
refuses '升级后不能用就放回旧的，照实报告' '已放回原来的，网站能打开' setup
check '放回的旧容器真的能打开' is_live "$first"
check '还是原来那个容器' test "$(id_of)" = "$before"

# 换到一半终端断了：整组进程收到挂断信号
(cd "$from" && exec sudo setsid bash deploy/install.sh) >/dev/null 2>&1 &
session=$!
for _ in {1..150}; do if docker inspect web-site-old >/dev/null 2>&1; then break; fi; sleep 0.2; done
sleep 1
check '断线前网站确实停着' test "$(curl -s -o /dev/null -w '%{http_code}' $url/)" != 200
refuses '一个安装没结束，另一个就停下' '还没结束' setup
refuses '安装没结束也不能卸载' '还没结束' uninstall
sudo kill -HUP -- "-$(ps -o pgid= -p "$(pgrep -of /opt/web-site/swap.sh)" | tr -d ' ')"
wait "$session" || true
for _ in {1..60}; do if [[ -z $(pgrep -f /opt/web-site/swap.sh) ]]; then break; fi; sleep 0.5; done
check '断线后自动放回旧的' is_live "$first"
check '断线后还是原来那个容器' test "$(id_of)" = "$before"
from=

# 换一个提交再发布，由定时任务的那个服务去取
cp -R "$dist" "$work/next"
echo -n "{\"commit\":\"$(printf '1%.0s' {1..40})\"}" >"$work/next/version.json"
"$here/pack.sh" "$work/next" "$work/served" >/dev/null
sudo systemctl start web-site.service || fail '定时任务的服务没跑成'
check '定时任务换上了新版本' is_live "$(<"$work/next/version.json")"
sudo web-site rollback
check '一条命令退回' is_live "$first"
sudo systemctl start web-site.service
check '退回后定时任务不会换回去' is_live "$first"
sudo web-site resume
check '恢复后换到最新' is_live "$(<"$work/next/version.json")"
check '一直是同一个容器' test "$(id_of)" = "$before"

# 另一个网络里的容器经宿主机的地址能访问，和前面的反向代理一样
bridge=$(docker network inspect bridge -f '{{(index .IPAM.Config 0).Gateway}}')
setup LISTEN="$bridge:28080"
url=http://$bridge:28080
check '换监听地址后重建容器' is_live "$(<"$work/next/version.json")"
docker network create web-site-test >/dev/null
seen=$(docker run --rm --pull never --network web-site-test caddy:2-alpine wget -qO- -T 5 "$url/version.json" || true)
docker network rm web-site-test >/dev/null
check '别的网络里的容器访问得到' test "$seen" = "$(<"$work/next/version.json")"

sudo web-site uninstall
check '卸载干净' test ! -e /opt/web-site -a ! -e /var/lib/web-site -a ! -e /etc/web-site.env -a ! -e /etc/systemd/system/web-site.timer -a ! -e /usr/local/bin/web-site
if docker inspect web-site >/dev/null 2>&1 || id web-site >/dev/null 2>&1 || getent group web-site >/dev/null; then fail '容器、用户或用户组还在'; fi
echo '安装测试通过'
