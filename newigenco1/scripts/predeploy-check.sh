#!/usr/bin/env bash
# Build a branch in a throw-away copy, the same way the server does
# (npm ci, then npm run build). Your own folder and files are not touched.
#
# Usage:
#   scripts/predeploy-check.sh                 # check the branch you are on
#   scripts/predeploy-check.sh friend/main     # check any branch or commit
#   scripts/predeploy-check.sh friend/main my-branch
#       # merge my-branch into friend/main in the copy, then build the result
set -euo pipefail

base=${1:-HEAD}
other=${2:-}
repo=$(git rev-parse --show-toplevel)
work=$(mktemp -d "${TMPDIR:-/tmp}/igenco-check.XXXXXX")
cleanup() { git -C "$repo" worktree remove --force "$work" >/dev/null 2>&1 || rm -rf -- "$work"; }
trap cleanup EXIT

git -C "$repo" worktree add --detach "$work" "$base" >/dev/null
cd "$work"

if [[ -n $other ]]; then
  echo "== Merging $other into $base (copy only)"
  if ! git -c user.name=check -c user.email=check@local merge --no-edit --no-ff "$other" >/dev/null; then
    echo "!! Merge conflict. These files clash:"
    git diff --name-only --diff-filter=U
    exit 1
  fi
fi

cd frontend
echo "== npm ci"
npm ci --no-audit --no-fund >/dev/null
echo "== npm run build"
npm run build >build.log 2>&1 || { tail -40 build.log; echo "!! Build FAILED"; exit 1; }
test -s .output/server/index.mjs
echo "OK: build passed for $base${other:+ + $other}"
