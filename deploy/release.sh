#!/usr/bin/env bash
# 把 pack.sh 的结果放进固定的预发布版本：release.sh 文件夹。只在 main 的工作流里运行，要有 GH_TOKEN 和 GH_REPO。
set -euo pipefail
dir=$1
tag=site-package
pull=$(dirname "$0")/pull.sh
manifest=$("$pull" manifest "$dir/latest.json")
read -r file sha <<<"$manifest"
commit=${file:5:40}
[[ $(sha256sum "$dir/$file") == "$sha "* ]] || { echo '包的 SHA256 和清单不一致' >&2; exit 1; }

asset() { gh api "repos/$GH_REPO/releases/tags/$tag" --jq ".assets[] | select(.name == \"$1\" and .state == \"uploaded\") | .${2:-id}"; }
rename() { gh api -X PATCH "repos/$GH_REPO/releases/assets/$1" -f name="$2" --silent; }
manifest_of() {
  gh api "repos/$GH_REPO/releases/assets/$1" -H 'Accept: application/octet-stream' >"$dir/remote.json" || return 1
  "$pull" manifest "$dir/remote.json"
}

gh release view "$tag" --json tagName >/dev/null 2>&1 || gh release create "$tag" --prerelease --latest=false --target "$commit" \
  --title '网站安装包' --notes '由「检查与发布」自动生成，给自己的服务器取用。只保留最近 5 个包，latest.json 指向最新的。'

now=$(asset latest.json)
old=$(asset latest.old.json)
# 上次在两次改名之间中断。先恢复旧入口，不能把仅剩的有效清单删掉。
if [[ -z $now && -n $old ]]; then
  rename "$old" latest.json
  now=$old
  old=''
fi
current=''
if [[ -n $now ]]; then current=$(manifest_of "$now"); fi

# 没传完的残留也叫这个名字，--clobber 只会盖掉它。复用包也要核对完整摘要。
have=$(asset "$file")
[[ -n $have ]] || gh release upload "$tag" "$dir/$file" --clobber
digest=$(asset "$file" digest)
[[ $digest == "sha256:$sha" ]] || { echo '远端包的 SHA256 和清单不一致' >&2; exit 1; }

# 重跑同一版只补做清理，避免再打开改名窗口或覆盖上一版。
if [[ $current != "$manifest" ]]; then
  cp "$dir/latest.json" "$dir/latest.next.json"
  gh release upload "$tag" "$dir/latest.next.json" --clobber
  next=$(asset latest.next.json)
  [[ -n $next && $(manifest_of "$next") == "$manifest" ]] || { echo '上传的新清单不完整或与本地不符' >&2; exit 1; }
  if [[ -n $now ]]; then
    [[ -z $old ]] || gh api -X DELETE "repos/$GH_REPO/releases/assets/$old" --silent
    rename "$now" latest.old.json
  fi
  if ! rename "$next" latest.json; then
    echo '换不上新清单' >&2
    if [[ -n $now ]]; then
      rename "$now" latest.json || echo '恢复入口失败，上份清单仍在 latest.old.json' >&2
    fi
    exit 1
  fi
  old=$now
fi
echo "已发布 $file"

# 此后失败单独告警，不改变发布结论，live.yml 仍会核验。保住两份清单指向的包，
# 即使重发的是很早以前上传的包，或之前多次失败留了不少新包。
cleanup() {
  local backup='' names name slots=4
  if [[ -n $old ]]; then
    backup=$(manifest_of "$old") || return 1
    backup=${backup%% *}
    [[ $backup == "$file" ]] || slots=3
  fi
  names=$(gh release view "$tag" --json assets \
    --jq '[.assets[] | select(.name | test("^site-[0-9a-f]{40}-[0-9a-f]{8}[.]tar[.]gz$"))] | sort_by(.createdAt, .id) | reverse | .[].name') || return 1
  while read -r name; do
    [[ -n $name && $name != "$file" && $name != "$backup" ]] || continue
    if ((slots > 0)); then
      slots=$((slots - 1))
    elif ! gh release delete-asset "$tag" "$name" --yes; then
      echo "::warning::已发布，清理旧包失败：$name"
    fi
  done <<<"$names"
}
cleanup || echo '::warning::已发布，读取旧清单或包列表失败，跳过清理'
