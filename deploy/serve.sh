#!/usr/bin/env bash
# 启动静态服务的容器。安装脚本和测试共用；镜像要先在本机，这里不下载。
#   LISTEN  监听的地址和端口，例如 127.0.0.1:8080
#   WWW     取包脚本的 www 文件夹，只读挂进去；里面的 current/site 是网页
#   CADDYFILE  用哪份配置，默认旁边那份
set -euo pipefail
: "${LISTEN:?要写监听的地址和端口}" "${WWW:?要写网页文件夹}"
here=$(cd "$(dirname "$0")" && pwd)

# NET_BIND_SERVICE：镜像里的 caddy 程序带着这个标记，去掉以后启动不了
exec docker run -d --pull never --name "${NAME:-web-site}" --restart unless-stopped \
  --label "web-site.config=${LABEL:-}" \
  --user 65534:65534 --read-only --tmpfs /data:mode=1777 --tmpfs /config:mode=1777 \
  --cap-drop ALL --cap-add NET_BIND_SERVICE --security-opt no-new-privileges \
  --memory 256m --pids-limit 200 --log-driver local --log-opt max-size=5m \
  -p "$LISTEN:8080" \
  -v "$WWW:/srv:ro" -v "${CADDYFILE:-$here/Caddyfile}:/etc/caddy/Caddyfile:ro" \
  "${CADDY_IMAGE:-caddy:2-alpine}" caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
