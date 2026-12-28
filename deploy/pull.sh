#!/usr/bin/env bash
# 取网站的新版本并切换过去。定时运行，不需要任何令牌；任何一步失败，线上都保持原来的版本。
#
#   pull.sh auto               定时任务用：安静时段里什么都不做，其余同 update
#   pull.sh update             有新版本就取来换上
#   pull.sh rollback [提交号]  退回上一版，或指定的那一版，并停住自动更新
#   pull.sh resume             恢复自动更新，马上换到最新
#   pull.sh status             现在是哪一版、能退到哪几版、上次的结果
#   pull.sh manifest 清单       校验清单并输出包名和 SHA256，发布时用
#   pull.sh verify 包 提交号   只检查一个包，打包时用
#
# $ROOT/www 是静态服务看得到的部分：releases/<时间-提交号>/site 是网页，current 指向正在用的那一版。
# $ROOT/state 是锁、停住的标记和上次的结果，不对外。
set -euo pipefail
umask 022
export LC_ALL=C

# 环境变量优先于配置文件
declare -A given=()
for name in ROOT SOURCE LIMIT_RATE KEEP QUIET; do [[ -v $name ]] && given[$name]=${!name}; done
CONFIG=${CONFIG:-/etc/web-site.env}
# shellcheck source=/dev/null
[[ -r $CONFIG ]] && . "$CONFIG"
for name in "${!given[@]}"; do printf -v "$name" %s "${given[$name]}"; done

ROOT=${ROOT:-/var/lib/web-site}
SOURCE=${SOURCE:-https://github.com/yile2020/web-site/releases/download/site-package}
LIMIT_RATE=${LIMIT_RATE:-200k}
KEEP=${KEEP:-5}
QUIET=${QUIET:-}
MAX_PACKAGE=104857600  # 包最大 100 MB
MAX_SITE=524288000     # 解开最大 500 MB
MAX_LIST=4194304       # 文件清单最大 4 MB

www=$ROOT/www
state=$ROOT/state
stage=
reason=意外中断

die() { reason=$*; echo "失败：$*" >&2; exit 1; }

record() { echo "$(date '+%F %T') $*" 2>/dev/null >"$state/last-result" || true; }

finish() {
  local code=$?
  [[ -z $stage ]] || rm -rf "$stage"
  ((code == 0)) || record "失败：$reason"
}

prepare() {
  # 用 root 跑会留下低权限用户改不了的文件，之后的定时任务就全失败了
  [[ $EUID -ne 0 || ! -d $ROOT || $(stat -c %u "$ROOT") -eq 0 ]] || { echo '请用 web-site 命令，不要直接用 root 运行 pull.sh' >&2; exit 1; }
  [[ $KEEP =~ ^[1-9][0-9]*$ ]] || die 'KEEP 必须是正整数'
  mkdir -p "$www/releases" "$state"
}

current() { basename "$(readlink "$www/current" 2>/dev/null)" 2>/dev/null || true; }
# 名字只用来显示和指定版本，先后关系看每一版自己的 previous
releases() { find "$www/releases" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort; }
held() { [[ -e $state/hold ]]; }

in_quiet() {
  [[ -n $QUIET ]] || return 1
  [[ $QUIET =~ ^([01][0-9]|2[0-3]):([0-5][0-9])-([01][0-9]|2[0-3]):([0-5][0-9])$ ]] || die "QUIET 要写成 HH:MM-HH:MM，现在是 $QUIET"
  local from=$((10#${BASH_REMATCH[1]}${BASH_REMATCH[2]})) to=$((10#${BASH_REMATCH[3]}${BASH_REMATCH[4]})) now
  now=$((10#$(date +%H%M)))
  if ((from <= to)); then ((now >= from && now < to)); else ((now >= from || now < to)); fi
}

fetch() {
  local proto='=https'
  # 只有测试从本机取
  [[ $SOURCE == http://127.0.0.1:* ]] && proto='=http'
  curl -fsSL --proto "$proto" --proto-redir "$proto" --connect-timeout 15 --limit-rate "$LIMIT_RATE" "$@"
}

# 检查包并解到 $3。包里只该有普通文件和文件夹，名字只用常见字符，解开后关键的几页都在
unpack() {
  local package=$1 commit=$2 to=$3 problem file
  # 很小的包也能列出极长的清单，写到上限就断开
  tar -tvzf "$package" --numeric-owner --quoting-style=escape | head -c "$MAX_LIST" >"$to.list" || problem=1
  (($(stat -c %s "$to.list") < MAX_LIST)) || die '包不能用，文件清单太大'
  [[ -z ${problem:-} ]] || die '包打不开'
  problem=$(awk -v max="$MAX_SITE" '
    !/^[-d]/ { print "不是普通文件：" $0; exit }
    NF != 6 || $6 !~ /^\.\/[A-Za-z0-9_@+.\/-]*$/ || $6 ~ /(^|\/)\.\.(\/|$)/ { print "名字不对：" $0; exit }
    { size += $3 }
    size > max { print "解开后太大"; exit }
    NR > 20000 { print "文件太多"; exit }
  ' "$to.list") || die '包的清单读不了'
  [[ -z $problem ]] || die "包不能用，$problem"
  mkdir "$to" || die '建不了文件夹'
  # -m：修改时间用解包的时间。包里的时间都一样，照搬的话，大小没变的文件 ETag 也不变，浏览器会一直用旧的
  tar -xzmf "$package" -C "$to" --no-same-owner --no-same-permissions || die '解包没有完成'
  chmod -R u=rwX,go=rX "$to" || die '改不了文件权限'
  for file in index.html en/index.html 404.html en/404.html version.json; do
    [[ -s $to/$file ]] || die "包里缺少 $file"
  done
  [[ $(<"$to/version.json") == "{\"commit\":\"$commit\"}" ]] || die "包里的 version.json 不是 $commit"
}

# 改名是一次完成的：任何时刻 current 都指着一个完整的版本
point() {
  ln -sfn "releases/$1" "$www/.next" && mv -T "$www/.next" "$www/current"
}

# 只沿正在生效的版本往前走。遇到旧脚本留下的目录，没有可靠记录就停。
previous() {
  local file=$www/releases/$1/previous id
  [[ -f $file ]] || return 1
  id=$(<"$file") || return 1
  [[ $id =~ ^[0-9]{8}-[0-9]{6}(-[a-zA-Z0-9]{6})?-[0-9a-f]{12}$ && -d $www/releases/$id ]] || return 1
  echo "$id"
}

prune() {
  local ids id extra
  local -A keep=()
  id=$(current)
  while [[ -n $id && ! -v keep[$id] ]] && ((${#keep[@]} < KEEP)); do
    keep[$id]=1
    id=$(previous "$id") || break
  done
  mapfile -t ids < <(releases)
  extra=$((${#ids[@]} - KEEP))
  for id in "${ids[@]}"; do
    ((extra > 0)) || break
    [[ ! -v keep[$id] ]] || continue
    rm -rf "${www:?}/releases/$id" || continue
    extra=$((extra - 1))
  done
}

# 404 不能证明正在换清单，也不能证明备份比当前版本新。只有首次安装才用备份。
read_manifest() {
  local code error
  code=$(fetch --max-time 60 --max-filesize 65536 -o "$stage/manifest" -w '%{http_code}' "$SOURCE/latest.json") || {
    error=$?
    [[ $code == 404 && $error == 22 ]] || die "读不到 latest.json（HTTP $code，curl $error）"
    if [[ -e $www/current || -L $www/current ]]; then
      die '读不到 latest.json（HTTP 404），保留当前版本，稍后重试'
    fi
    fetch --max-time 60 --max-filesize 65536 -o "$stage/manifest" "$SOURCE/latest.old.json" || die '读不到 latest.json 和 latest.old.json'
    echo '首次安装，latest.json 暂缺，使用上一份清单' >&2
  }
  manifest=$(<"$stage/manifest")
}

# pack.sh 固定输出一行。逐项取值后再对照整行，拒绝截断、重复字段和额外内容。
parse_manifest() {
  local manifest=$1
  [[ $manifest =~ \"commit\":\ *\"([0-9a-f]{40})\" ]] || die 'latest.json 里没有提交号'
  commit=${BASH_REMATCH[1]}
  [[ $manifest =~ \"sha256\":\ *\"([0-9a-f]{64})\" ]] || die 'latest.json 里没有 SHA256'
  sha=${BASH_REMATCH[1]}
  file=site-$commit-${sha:0:8}.tar.gz
  [[ $manifest =~ \"file\":\ *\"$file\" ]] || die 'latest.json 里的文件名对不上'

  [[ $manifest =~ \"builtAt\":\"([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z)\" ]] || die 'latest.json 不完整'
  [[ $manifest == "{\"commit\":\"$commit\",\"file\":\"$file\",\"sha256\":\"$sha\",\"builtAt\":\"${BASH_REMATCH[1]}\"}" ]] || die 'latest.json 不完整或格式不对'
}

update() {
  local manifest commit file sha id old='' item now
  exec 8>"$state/update.lock"
  flock -n 8 || { echo '另一个更新正在进行' >&2; exit 1; }
  trap finish EXIT
  # 上次被强行中断留下的
  rm -rf "$ROOT"/stage.*
  if held; then echo "已停在 $(current)，不自动更新。恢复用 resume"; return; fi

  stage=$(mktemp -d "$ROOT/stage.XXXXXX") || die '建不了临时文件夹'
  read_manifest
  parse_manifest "$manifest"

  # 比 SHA256，不只比提交号：同一个提交改了仓库变量再发布，内容会变
  if [[ $(cat "$www/current/sha256" 2>/dev/null) == "$sha" ]]; then
    echo "已经是最新：$commit"
    record "没有新版本，当前 $commit"
    return
  fi

  # 取过的不再下载，例如退回以后恢复
  for item in "$www"/releases/*/sha256; do
    [[ -e $item && $(<"$item") == "$sha" ]] && old=$(dirname "$item")
  done
  if [[ -z $old ]]; then
    fetch --max-time 1200 --speed-limit 1000 --speed-time 60 --max-filesize "$MAX_PACKAGE" -o "$stage/$file" "$SOURCE/$file" || die '下载没有完成'
    [[ $(sha256sum "$stage/$file") == "$sha "* ]] || die '包的 SHA256 和 latest.json 不一致'
    mkdir "$stage/release" || die '建不了文件夹'
    unpack "$stage/$file" "$commit" "$stage/release/site"
    rm -f "$stage/release/site.list"
    echo "$sha" >"$stage/release/sha256" || die '写不下 sha256'
  else
    # 复用文件，但不挪动旧目录；切换失败或再次退回时旧的历史仍然可用
    mkdir "$stage/release" || die '建不了文件夹'
    cp -al "$old/site" "$old/sha256" "$stage/release/" || die '复用旧版本失败'
  fi

  exec 7>"$state/switch.lock"
  flock 7
  # 下载期间有人退回了，以他的为准
  if held; then echo '下载期间已退回并停住，这次不切换'; return; fi
  # 先把上一版和新网站一起写好；切换 current 就同时提交了历史。退回时盘满也不用重写。
  now=$(current)
  printf '%s\n' "$now" >"$stage/release/previous" || die '写不下切换记录'
  sync -f "$stage/release" || die '写磁盘失败'
  # 同秒重发同一提交也用不同的目录，避免已删的历史记录指向后来的一版
  id=$(date -u +%Y%m%d-%H%M%S)-${stage##*.}-${commit:0:12}
  mv -T "$stage/release" "$www/releases/$id" || die '新版本放不进去'
  if ! point "$id"; then
    rm -rf "${www:?}/releases/$id"
    die '切换失败'
  fi
  prune
  echo "已换到 $commit"
  record "已换到 $commit"
}

rollback() {
  local wanted=${1:-} now target='' id fresh=1
  exec 7>"$state/switch.lock"
  flock 7
  trap finish EXIT
  now=$(current)
  [[ -n $now ]] || die '还没有任何版本'
  if [[ -n $wanted ]]; then
    while read -r id; do
      [[ ${id##*-} == "${wanted:0:12}"* ]] && target=$id
    done < <(releases)
  else
    target=$(previous "$now") || target=''
  fi
  [[ -n $target ]] || die "没有可以退回的版本，现有的见 status"
  [[ -s $www/releases/$target/site/index.html ]] || die "$target 不完整"
  # 先停住再切换，定时任务不会在中间换回去。标记是空文件，磁盘满了也建得出来
  if held; then fresh=0; else : >"$state/hold" || die '建不了停住的标记'; fi
  if ! point "$target"; then
    ((fresh == 0)) || rm -f "$state/hold"
    die '切换失败'
  fi
  echo "已退回 $target，自动更新已停住。恢复用 resume"
  record "已退回 $target"
}

status() {
  local id now
  now=$(current)
  echo "当前：${now:-还没有}"
  if held; then echo '自动更新：已停住，恢复用 resume'; else echo '自动更新：开着'; fi
  [[ -z $QUIET ]] || echo "安静时段：$QUIET"
  echo "上次：$(cat "$state/last-result" 2>/dev/null || echo 没有记录)"
  echo '本机有的版本：'
  while read -r id; do
    if [[ $id == "$now" ]]; then echo "  $id  <- 当前"; else echo "  $id"; fi
  done < <(releases)
}

main() {
  case ${1:-} in
    auto)
      prepare
      if in_quiet; then echo "安静时段 $QUIET，跳过"; else update; fi
      ;;
    update) prepare; update ;;
    rollback) prepare; rollback "${2:-}" ;;
    resume)
      prepare
      rm -f "$state/hold"
      update
      ;;
    status) prepare; status ;;
    manifest)
      parse_manifest "$(<"$2")"
      echo "$file $sha"
      ;;
    verify)
      stage=$(mktemp -d)
      trap '[[ -z $stage ]] || rm -rf "$stage"' EXIT
      unpack "$2" "$3" "$stage/site"
      echo "包可以用：$3"
      ;;
    *) echo '用法：auto | update | rollback [提交号] | resume | status' >&2; exit 2 ;;
  esac
}

main "$@"
