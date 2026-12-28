#!/usr/bin/env bash
# 把构建结果打成一个包，并写出清单：pack.sh dist 输出文件夹
# 内容一样，打出来的包就一样，重新发布同一份内容时服务器不会再下载。
set -euo pipefail
dist=$1 out=$2
[[ $(<"$dist/version.json") =~ ^\{\"commit\":\"([0-9a-f]{40})\"\}$ ]] || { echo "$dist/version.json 不对" >&2; exit 1; }
commit=${BASH_REMATCH[1]}
mkdir -p "$out"
tar --sort=name --owner=0 --group=0 --numeric-owner --mtime=@0 --mode=u=rwX,go=rX -C "$dist" -cf - . | gzip -n9 >"$out/package.tmp"
# 服务器会拒收的包，在这里就拦下
"$(dirname "$0")/pull.sh" verify "$out/package.tmp" "$commit"
sha=$(sha256sum "$out/package.tmp" | cut -d' ' -f1)
# 名字里带一段 SHA256：同一个提交改了仓库变量再打包，是另一个文件，发布时不用覆盖已有的
file=site-$commit-${sha:0:8}.tar.gz
mv "$out/package.tmp" "$out/$file"
printf '{"commit":"%s","file":"%s","sha256":"%s","builtAt":"%s"}\n' "$commit" "$file" "$sha" "$(date -u +%FT%TZ)" >"$out/latest.json"
cat "$out/latest.json"
