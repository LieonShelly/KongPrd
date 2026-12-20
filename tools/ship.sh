#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo '用法: npm run ship -- "<提交信息>" <改动路径>...' >&2
  exit 1
fi
msg=$1
shift

if [ -z "$msg" ]; then
  echo "提交信息不能为空。" >&2
  exit 1
fi

branch=$(git branch --show-current)
if [ "$branch" != "main" ]; then
  echo "拒绝：当前在分支 '$branch'，只能在 main 提交。先切回 main 再重试。" >&2
  exit 1
fi

if [ -z "$(git status --porcelain -- "$@")" ]; then
  echo "错误：传入路径没有改动，或路径不存在：$*" >&2
  git status --short -- "$@"
  exit 1
fi

npm run check
npm run build

git add -A -- "$@"
git commit -m "$msg" -- "$@"
git pull --rebase --autostash origin main
git push origin main

echo "已提交并推送到 origin/main：$msg"
