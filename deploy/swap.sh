#!/usr/bin/env bash
# 换上新的静态服务容器：配置没变就不动；新的起不来、中途断线，都放回旧的。安装脚本和测试共用。
#   LISTEN、WWW、CADDY_IMAGE 同 serve.sh；NAME 容器名，默认 web-site
#
# 旧容器先改名成 NAME-old 停着，新的确认能打开才删。所以只要 NAME-old 还在，就说明上次没换完。
set -euo pipefail
: "${LISTEN:?要写监听的地址和端口}" "${WWW:?要写网页文件夹}"
NAME=${NAME:-web-site}
CADDY_IMAGE=${CADDY_IMAGE:-caddy:2-alpine}
OLD=$NAME-old
here=$(cd "$(dirname "$0")" && pwd)
swapping=
before=

say() { echo "==> $*"; }
die() { echo "失败：$*" >&2; exit 1; }
exists() { docker inspect "$1" >/dev/null 2>&1; }
ours() { [[ $(docker inspect -f '{{range $k, $v := .Config.Labels}}{{$k}} {{end}}' "$1" 2>/dev/null) == *web-site.config* ]]; }
label() { docker inspect -f '{{index .Config.Labels "web-site.config"}}' "$NAME" 2>/dev/null || true; }
running() { [[ $(docker inspect -f '{{.State.Running}}' "$NAME" 2>/dev/null) == true ]]; }
# 容器自己记着的地址，停着也读得到
address() { docker inspect -f '{{range .HostConfig.PortBindings}}{{range .}}{{.HostIp}}:{{.HostPort}}{{end}}{{end}}' "$1"; }

# return 后面的 0 不能省：在 finish 里不写的话，返回的是退出前那条命令的结果
healthy() {
  local i
  for ((i = 0; i < ${HEALTH_TRIES:-20}; i++)); do
    [[ $(curl -fsS --max-time 3 "http://$1/version.json" 2>/dev/null) == '{"commit":"'* ]] && return 0
    sleep 0.5
  done
  return 1
}

# 放回旧容器。它挂的是自己那份 Caddyfile，不受新配置影响。放回后真的能打开才返回 0
put_back() {
  exists "$OLD" || return 1
  docker rm -f "$NAME" >/dev/null 2>&1
  docker rename "$OLD" "$NAME" >/dev/null 2>&1 && docker start "$NAME" >/dev/null 2>&1 && healthy "$(address "$NAME")"
}

# 不管怎么退出，换到一半的都要收拾。终端可能已经断了，写不出字也要做完
finish() {
  local code=$?
  trap '' HUP INT TERM PIPE
  set +e
  [[ -n $swapping ]] || exit "$code"
  if ! exists "$OLD" && [[ -n $before ]]; then
    echo '失败：中断了，原来的静态服务没有动' >&2
  elif ! exists "$OLD"; then
    docker rm -f "$NAME" >/dev/null 2>&1
    echo '失败：静态服务没起来' >&2
  elif put_back; then
    echo '失败：新的静态服务没换上，已放回原来的，网站能打开' >&2
  else
    echo "失败：新的静态服务没换上，原来的放回后也打不开，网站现在是断的。看 docker logs $NAME" >&2
  fi
  exit 1
}

for name in "$NAME" "$OLD"; do
  if exists "$name" && ! ours "$name"; then die "容器 $name 不是这个脚本建的，没有动它"; fi
done
trap finish EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

if exists "$OLD"; then
  if running && healthy "$(address "$NAME")"; then
    docker rm "$OLD" >/dev/null
  else
    say '上次换到一半中断了，先放回原来的'
    put_back || echo '原来的放回后打不开，继续换新的' >&2
  fi
fi

want=$({ cat "$here/Caddyfile" "$here/serve.sh"; echo "$LISTEN $WWW $CADDY_IMAGE $(docker image inspect -f '{{.Id}}' "$CADDY_IMAGE")"; } | sha256sum | cut -c1-16)
if running && [[ $(label) == "$want" ]]; then
  healthy "$LISTEN" || die "容器在跑，但 http://$LISTEN/ 打不开，看 docker logs $NAME"
  say '静态服务没有变化，不重启'
  exit 0
fi

# 每个容器挂自己那份配置。都挂同一个文件的话，放回旧容器时它读到的也是新配置
config=$here/Caddyfile.$want
cp "$here/Caddyfile" "$config.tmp"
chmod 644 "$config.tmp"
mv -T "$config.tmp" "$config"

if exists "$NAME"; then before=1; fi
swapping=1
if [[ -n $before ]]; then
  docker rename "$NAME" "$OLD"
  docker stop -t 5 "$OLD" >/dev/null
fi
say "启动静态服务，监听 $LISTEN"
export NAME LISTEN WWW CADDY_IMAGE
if ! CADDYFILE=$config LABEL=$want "$here/serve.sh" >/dev/null || ! healthy "$LISTEN"; then
  docker logs --tail 20 "$NAME" >&2 2>&1 || true
  exit 1
fi
swapping=

if exists "$OLD"; then docker rm "$OLD" >/dev/null; fi
for file in "$here"/Caddyfile.*; do [[ $file == "$config" ]] || rm -f "$file"; done
