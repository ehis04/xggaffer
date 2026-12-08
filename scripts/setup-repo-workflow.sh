#!/usr/bin/env bash
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
hooks=.githooks
configured_hooks=$(git config --get core.hooksPath || true)

if [[ -n "$configured_hooks" && "$configured_hooks" != "$hooks" ]]; then
  echo "This clone uses $configured_hooks. Review that hook directory before switching paths." >&2
  exit 1
fi

for hook in commit-msg pre-push; do
  if [[ ! -x "$hooks/$hook" ]]; then
    echo "Expected an executable $hooks/$hook. Check the Git checkout." >&2
    exit 1
  fi
done

git config --local core.hooksPath "$hooks"
echo 'Repository hooks enabled for this clone.'
