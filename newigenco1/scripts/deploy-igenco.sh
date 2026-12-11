#!/usr/bin/env bash
set -euo pipefail
umask 077

request=${SSH_ORIGINAL_COMMAND:-}
if [[ ! $request =~ ^deploy\ ([0-9a-f]{40})$ ]]; then
  printf 'Expected deploy followed by a Git commit SHA.\n' >&2
  exit 1
fi
commit=${BASH_REMATCH[1]}
root="$HOME/igenco-releases"
remote=https://github.com/txnpon2/newigenco1.git
runner="$root/run-igenco.sh"
process=igenco-site
health_url=http://127.0.0.1:3317/admin

exec 9>"$root/deploy.lock"
flock -w 120 9

repo="$root/deploy-source.git"
if [[ ! -d $repo ]]; then
  git init --bare "$repo"
fi
git --git-dir="$repo" fetch --no-tags --depth=1 "$remote" refs/heads/main
latest=$(git --git-dir="$repo" rev-parse FETCH_HEAD)
if [[ $latest != "$commit" ]]; then
  printf 'Skipping %s. GitHub main now points to %s.\n' "$commit" "$latest"
  exit 0
fi

release="$root/$commit"
if [[ ! -s $release/frontend/.output/server/index.mjs ]]; then
  staging=$(mktemp -d "$root/build-$commit.XXXXXX")
  trap 'rm -rf -- "$staging"' EXIT
  git --git-dir="$repo" archive "$commit" | tar -x -C "$staging"
  (
    cd "$staging/frontend"
    npm ci --no-audit --no-fund
    npm run build
    test -s .output/server/index.mjs
  )
  mv -T -- "$staging" "$release"
  trap - EXIT
fi

# Preserve the existing environment loading and PM2 process configuration.
runner_line='^cd "\$HOME/igenco-releases/[0-9a-f]{7,40}/frontend"$'
if [[ $(grep -Ec "$runner_line" "$runner") != 1 ]]; then
  printf 'Unexpected launch script format. No process changes made.\n' >&2
  exit 1
fi
candidate=$(mktemp "$root/run-igenco-next.XXXXXX")
previous=$(mktemp "$root/run-igenco-previous.XXXXXX")
cp -p -- "$runner" "$previous"
new_path='cd "$HOME/igenco-releases/'"$commit"'/frontend"'
sed -E "s~$runner_line~$new_path~" "$runner" > "$candidate"
bash -n "$candidate"
chmod --reference="$runner" "$candidate"

healthy() {
  curl --fail --silent --output /dev/null --max-time 3 "$health_url"
}

# Avoid promoting an older build if another commit arrived while it compiled.
latest=$(git ls-remote --exit-code "$remote" refs/heads/main | cut -f1)
if [[ $latest != "$commit" ]]; then
  rm -f -- "$candidate" "$previous"
  printf 'A newer commit arrived during the build. Leaving the current release live.\n'
  exit 0
fi
if cmp -s "$runner" "$candidate" && healthy; then
  rm -f -- "$candidate" "$previous"
  printf '%s is already live.\n' "$commit"
  exit 0
fi

mv -fT -- "$candidate" "$runner"
if pm2 restart "$process"; then
  for attempt in {1..20}; do
    if healthy; then
      rm -f -- "$previous"
      printf 'Deployed %s and verified /admin.\n' "$commit"
      exit 0
    fi
    sleep 2
  done
fi

printf 'Health check failed. Restoring the previous release.\n' >&2
mv -fT -- "$previous" "$runner"
pm2 restart "$process"
exit 1
