#!/usr/bin/env bash
# 等线上换到指定的提交：live-check.sh 网站地址 提交号。地址为空就跳过；最多等 LIVE_CHECK_TIMEOUT 秒，默认 10 分钟。
set -euo pipefail
url=${1%/} commit=$2
timeout=${LIVE_CHECK_TIMEOUT:-600} interval=${LIVE_CHECK_INTERVAL:-10}
[[ -n $url ]] || { echo '没有配置 LIVE_CHECK_URL，跳过'; exit 0; }

while :; do
  live=$(curl -fsS --max-time 10 "$url/version.json" 2>&1) || true
  [[ $live != "{\"commit\":\"$commit\"}" ]] || { echo "线上已是 $commit"; exit 0; }
  ((SECONDS < timeout)) || break
  sleep "$interval"
done
echo "::error::等了 $timeout 秒，线上还不是 $commit，最后读到：${live:0:200}"
exit 1
