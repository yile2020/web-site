#!/usr/bin/env bash
# 在服务器上安装、升级或卸载官网的静态服务。可以重复运行；说明见 deploy/README.md。
#
#   LISTEN=<地址>:<端口> bash install.sh     第一次安装必须写 LISTEN，以后会记住
#   bash install.sh uninstall                全部删掉
#
# 还能写的：QUIET=HH:MM-HH:MM 每天这段时间不取新版本；LIMIT_RATE=200k 下载限速；CADDY_IMAGE=caddy:2-alpine。
# 装好后都记在 /etc/web-site.env，再次运行时没写的沿用上次的。
set -euo pipefail

NAME=web-site
APP=/opt/web-site
DATA=/var/lib/web-site
CONFIG=/etc/web-site.env
# 要在切换目录之前算好。从网上直接运行时没有这个文件夹，改为下载
HERE=$(cd "$(dirname "${BASH_SOURCE[0]:-/nonexistent/x}")" 2>/dev/null && pwd || true)
FILES=(pull.sh serve.sh swap.sh install.sh web-site Caddyfile web-site.service web-site.timer)

say() { echo "==> $*"; }
die() { echo "失败：$*" >&2; exit 1; }

# 装的时候最先放、卸载时最后删，有它才说明这些路径是自己的
MARK=$APP/.web-site-installer
PATHS=("$APP" "$DATA" "$CONFIG" /usr/local/bin/web-site /etc/systemd/system/web-site.service /etc/systemd/system/web-site.timer)

installed() { [[ -f $MARK ]]; }

# 没装过的机器上，这些名字有没有被别人用了
taken() {
  local path unit
  for path in "${PATHS[@]}"; do if [[ -e $path || -L $path ]]; then echo "$path"; fi; done
  for unit in web-site.service web-site.timer; do if systemctl cat "$unit" >/dev/null 2>&1; then echo "$unit"; fi; done
  type -P web-site || true
  if id -u web-site >/dev/null 2>&1; then echo '用户 web-site'; fi
  if getent group web-site >/dev/null; then echo '用户组 web-site'; fi
}

uninstall() {
  installed || die '这台机器上没有用这个脚本装过，什么都没有动'
  # Docker 没在运行时删不掉容器，先停下，不然会留下一个没人管的
  docker info >/dev/null 2>&1 || die 'Docker 没有在运行，什么都没有动'
  say '删除定时任务、容器、程序和网页'
  systemctl disable --now web-site.timer 2>/dev/null || true
  systemctl stop web-site.service 2>/dev/null || true
  local name
  for name in "$NAME" "$NAME-old"; do
    if ours "$name"; then docker rm -f "$name" >/dev/null; fi
  done
  rm -f /etc/systemd/system/web-site.service /etc/systemd/system/web-site.timer
  systemctl daemon-reload
  rm -rf "$DATA" "$CONFIG" /usr/local/bin/web-site
  if our_user; then userdel web-site; fi
  rm -rf "$APP"
  say '已卸载。Docker 镜像没有删'
}

exists() { docker inspect "$1" >/dev/null 2>&1; }
# 只动自己建的：容器看标签，用户看家目录
ours() { [[ $(docker inspect -f '{{range $k, $v := .Config.Labels}}{{$k}} {{end}}' "$1" 2>/dev/null) == *web-site.config* ]]; }
our_user() { [[ $(getent passwd web-site | cut -d: -f6) == "$DATA" ]]; }

# 端口有没有别人在用。不管监听在哪个地址，有就算；别人停着的容器也算，不然它之后起不来
port_user() {
  local port=${LISTEN##*:} name ports one
  while read -r name ports; do
    [[ $name != "/$NAME" && $name != "/$NAME-old" ]] || continue
    for one in $ports; do
      # 也可能写成一段，例如 8000-8010
      if ((port >= ${one%-*} && port <= ${one#*-})); then echo "容器 ${name#/}"; fi
    done
  done < <(docker ps -aq | xargs -r docker inspect -f '{{.Name}} {{range .HostConfig.PortBindings}}{{range .}}{{.HostPort}} {{end}}{{end}}')
  # 自己的容器在跑、端口没变时，监听的就是它
  if [[ $(docker inspect -f '{{.State.Running}} {{range .HostConfig.PortBindings}}{{range .}}{{.HostPort}}{{end}}{{end}}' "$NAME" 2>/dev/null) != "true $port" ]]; then
    ss -ltnpH "sport = :$port" 2>/dev/null || true
  fi
}

valid_listen() {
  [[ $1 =~ ^(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,2}):([1-9][0-9]{0,4})$ ]] || return 1
  local part
  for part in "${BASH_REMATCH[@]:1:4}"; do ((part <= 255)) || return 1; done
  ((BASH_REMATCH[5] <= 65535))
}

install_all() {
  local tool name from tmp used
  for tool in docker systemctl curl tar gzip sha256sum runuser useradd ss; do
    command -v "$tool" >/dev/null || die "服务器上没有 $tool"
  done

  # 先认标记再读配置：别人的 /etc/web-site.env 不能拿来执行
  if ! installed; then
    used=$(taken)
    [[ -z $used ]] || die "没有用这个脚本装过，但这些名字已经有人在用，什么都没有动："$'\n'"$used"
  fi

  # 这次写的优先，没写的用上次记下的
  local -A given=()
  for name in LISTEN QUIET LIMIT_RATE CADDY_IMAGE SOURCE; do [[ -v $name ]] && given[$name]=${!name}; done
  # shellcheck source=/dev/null
  [[ -r $CONFIG ]] && . "$CONFIG"
  for name in "${!given[@]}"; do printf -v "$name" %s "${given[$name]}"; done
  LISTEN=${LISTEN:-} QUIET=${QUIET:-} LIMIT_RATE=${LIMIT_RATE:-200k} CADDY_IMAGE=${CADDY_IMAGE:-caddy:2-alpine} SOURCE=${SOURCE:-}
  [[ -n $LISTEN ]] || die '第一次安装要写监听的地址和端口，例如 LISTEN=127.0.0.1:8080'
  valid_listen "$LISTEN" || die "LISTEN 不对：$LISTEN，要写成 127.0.0.1:8080 这样"
  [[ -z $QUIET || $QUIET =~ ^([01][0-9]|2[0-3]):[0-5][0-9]-([01][0-9]|2[0-3]):[0-5][0-9]$ ]] || die 'QUIET 要写成 HH:MM-HH:MM'
  [[ $LIMIT_RATE =~ ^[0-9]+[kKmM]?$ ]] || die 'LIMIT_RATE 要写成 200k 这样'
  [[ $CADDY_IMAGE$SOURCE =~ ^[A-Za-z0-9_./:@-]*$ ]] || die 'CADDY_IMAGE 或 SOURCE 里有不认识的字符'

  # 会失败的先查完，再动服务器
  docker image inspect "$CADDY_IMAGE" >/dev/null 2>&1 || die "本机没有镜像 $CADDY_IMAGE。这里不下载，先 docker pull，或用 CADDY_IMAGE 换成已有的"
  for name in "$NAME" "$NAME-old"; do
    if exists "$name" && ! ours "$name"; then die "已经有一个叫 $name 的容器，不是这个脚本建的"; fi
  done
  if id -u web-site >/dev/null 2>&1 && ! our_user; then die '已经有一个叫 web-site 的用户，不是这个脚本建的'; fi
  used=$(port_user)
  [[ -z $used ]] || die "端口 ${LISTEN##*:} 已经有人在用：$used"

  tmp=$(mktemp -d)
  # shellcheck disable=SC2064
  trap "rm -rf '$tmp'" EXIT
  if [[ -n $HERE && -f $HERE/pull.sh && -f $HERE/web-site.timer ]]; then
    for name in "${FILES[@]}"; do cp "$HERE/$name" "$tmp/"; done
  else
    from=${FROM:-https://raw.githubusercontent.com/yile2020/web-site/main/deploy}
    say "下载脚本：$from"
    for name in "${FILES[@]}"; do curl -fsSL --proto '=https' --max-time 60 -o "$tmp/$name" "$from/$name" || die "下载不了 $name"; done
  fi
  for name in pull.sh serve.sh swap.sh install.sh web-site; do bash -n "$tmp/$name" || die "$name 不完整"; done
  chmod 755 "$tmp"
  chmod 644 "$tmp/Caddyfile"
  docker run --rm --pull never --network none -v "$tmp/Caddyfile:/etc/caddy/Caddyfile:ro" "$CADDY_IMAGE" \
    caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >"$tmp/validate.log" 2>&1 || { cat "$tmp/validate.log" >&2; die "$CADDY_IMAGE 不认这份 Caddyfile"; }

  say '安装脚本和定时任务'
  install -d -m 755 "$APP"
  echo '这个文件夹由 deploy/install.sh 管理，卸载用 web-site uninstall' >"$MARK"
  id -u web-site >/dev/null 2>&1 || useradd --system --user-group --home-dir "$DATA" --no-create-home --shell /usr/sbin/nologin web-site
  install -d -m 755 -o web-site -g web-site "$DATA"
  install -m 755 "$tmp/pull.sh" "$tmp/serve.sh" "$tmp/swap.sh" "$tmp/install.sh" "$APP/"
  install -m 644 "$tmp/Caddyfile" "$APP/"
  install -m 755 "$tmp/web-site" /usr/local/bin/web-site
  install -m 644 "$tmp/web-site.service" "$tmp/web-site.timer" /etc/systemd/system/
  systemctl daemon-reload

  say '取网站'
  if ! runuser -u web-site -- env SOURCE="$SOURCE" LIMIT_RATE="$LIMIT_RATE" "$APP/pull.sh" update; then
    [[ -e $DATA/www/current ]] || die '第一次没取到网站，修好后再运行一次'
    echo '这次没取到新版本，先用原来的，定时任务会再试' >&2
  fi
  NAME=$NAME LISTEN=$LISTEN WWW=$DATA/www CADDY_IMAGE=$CADDY_IMAGE "$APP/swap.sh"

  # 换成功了才记下：没换成时，配置和还在用的旧容器仍然对得上
  {
    echo '# 由 install.sh 写的，改完再运行一次 install.sh'
    for name in LISTEN QUIET LIMIT_RATE CADDY_IMAGE SOURCE; do [[ -z ${!name} ]] || echo "$name='${!name}'"; done
  } >"$tmp/env"
  install -m 644 "$tmp/env" "$CONFIG"
  systemctl enable --now web-site.timer 2>/dev/null
  say '装好了'
  web-site status
}

# 整个文件读完才开始执行，下载到一半断开时什么都不会做
main() {
  [[ $EUID -eq 0 ]] || die '要用 root 运行'
  cd /
  # 装和卸同一时间只能有一个，不然会互相删掉对方的容器。中途断线时，还在收尾的 swap.sh 也占着这把锁
  command -v flock >/dev/null || die '服务器上没有 flock'
  exec 9>/run/web-site-install.lock
  flock -n 9 || die '另一个安装或卸载还没结束，这次什么都没有动。等它结束再运行'
  case ${1:-install} in
    install) install_all ;;
    uninstall) uninstall ;;
    *) die '用法：install.sh [uninstall]' ;;
  esac
}
main "$@"
