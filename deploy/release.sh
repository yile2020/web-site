#!/usr/bin/env bash
# 把 pack.sh 的结果放进固定的预发布版本：release.sh 文件夹。只在 main 的工作流里运行，要有 GH_TOKEN 和 GH_REPO。
# 先传包、后换清单。已有的包不覆盖；新清单传好以后才改名换上，哪一步失败，服务器读到的都还是上一份。
set -euo pipefail
dir=$1
tag=site-package
[[ $(<"$dir/latest.json") =~ \"file\":\"(site-([0-9a-f]{40})-[0-9a-f]{8}\.tar\.gz)\" ]] || { echo 'latest.json 不对' >&2; exit 1; }
file=${BASH_REMATCH[1]} commit=${BASH_REMATCH[2]}

asset() { gh api "repos/$GH_REPO/releases/tags/$tag" --jq ".assets[] | select(.name == \"$1\" and .state == \"uploaded\") | .id"; }
rename() { gh api -X PATCH "repos/$GH_REPO/releases/assets/$1" -f name="$2" --silent; }

gh release view "$tag" --json tagName >/dev/null 2>&1 || gh release create "$tag" --prerelease --latest=false --target "$commit" \
  --title '网站安装包' --notes '由「检查与发布」自动生成，给自己的服务器取用。只保留最近 5 个包，latest.json 指向最新的。'

# 名字里有 SHA256，已经有的就是同一个文件
have=$(asset "$file")
# 没传完的残留也叫这个名字，--clobber 只会盖掉它
[[ -n $have ]] || gh release upload "$tag" "$dir/$file" --clobber

cp "$dir/latest.json" "$dir/latest.next.json"
gh release upload "$tag" "$dir/latest.next.json" --clobber
next=$(asset latest.next.json)
now=$(asset latest.json)
old=$(asset latest.old.json)
[[ -z $old ]] || gh api -X DELETE "repos/$GH_REPO/releases/assets/$old" --silent
[[ -z $now ]] || rename "$now" latest.old.json
if ! rename "$next" latest.json; then
  [[ -z $now ]] || rename "$now" latest.json
  echo '换不上新清单，已放回原来的' >&2
  exit 1
fi

# 先取完清单再逐个删，不要用管道边取边删
extra=$(gh release view "$tag" --json assets \
  --jq '[.assets[] | select(.name | test("^site-[0-9a-f]{40}-[0-9a-f]{8}[.]tar[.]gz$"))] | sort_by(.createdAt) | reverse | .[5:][].name')
for old in $extra; do
  [[ $old == "$file" ]] || gh release delete-asset "$tag" "$old" --yes
done
