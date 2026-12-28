#!/usr/bin/env bash
# 把 pack.sh 的结果放进固定的预发布版本：release.sh 文件夹。只在 main 的工作流里运行，要有 GH_TOKEN 和 GH_REPO。
# 先传包、后改清单：中途失败时，清单还是指着上一个完整的包。
set -euo pipefail
dir=$1
tag=site-package
[[ $(<"$dir/latest.json") =~ \"file\":\"(site-([0-9a-f]{40})\.tar\.gz)\" ]] || { echo 'latest.json 不对' >&2; exit 1; }
file=${BASH_REMATCH[1]} commit=${BASH_REMATCH[2]}

gh release view "$tag" --json tagName >/dev/null 2>&1 || gh release create "$tag" --prerelease --latest=false --target "$commit" \
  --title '网站安装包' --notes '由「检查与发布」自动生成，给自己的服务器取用。只保留最近 5 个包，latest.json 指向最新的。'
gh release upload "$tag" "$dir/$file" --clobber
gh release upload "$tag" "$dir/latest.json" --clobber

gh release view "$tag" --json assets \
  --jq '[.assets[] | select(.name | test("^site-[0-9a-f]{40}[.]tar[.]gz$"))] | sort_by(.createdAt) | reverse | .[5:][].name' |
  while read -r old; do
    [[ $old == "$file" ]] || gh release delete-asset "$tag" "$old" --yes
  done
