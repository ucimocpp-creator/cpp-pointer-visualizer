#!/usr/bin/env bash
# Exercise the exact inline guard without credentials, checkout or a deployment.
set -euo pipefail
workflow=.github/workflows/pages.yml
guard=$(sed -n '/^        run: |$/,/^      - name: Deploy validated artifact/{ /^          /s/^          //p; }' "$workflow")
[[ -n "$guard" ]]
grep -Fq "if: success() && steps.head.outputs.publish == 'true'" "$workflow"

export GITHUB_REPOSITORY=example/repo
export GITHUB_SHA=0123456789012345678901234567890123456789
GITHUB_OUTPUT=$(mktemp)
export GITHUB_OUTPUT
trap 'rm -f "$GITHUB_OUTPUT"' EXIT

gh() {
  [[ "$*" == 'api repos/example/repo/git/ref/heads/main --jq .object.sha' ]] || return 2
  echo "$reply"
  return "$api_status"
}

check() {
  local reply=$1 api_status=$2 expected_status=$3 expected_output=$4 status=0
  : > "$GITHUB_OUTPUT"
  # A fresh shell preserves errexit even when the test expects failure.
  export reply api_status
  export -f gh
  bash -c "$guard" >/dev/null || status=$?
  [[ "$status" == "$expected_status" && "$(cat "$GITHUB_OUTPUT")" == "$expected_output" ]] ||
    { echo "Unexpected guard result for $reply (API status $api_status)" >&2; exit 1; }
}

check "$GITHUB_SHA" 0 0 publish=true
check aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa 0 0 ''
check '' 0 1 ''
check malformed 0 1 ''
check "$GITHUB_SHA" 7 7 ''
echo 'Deployment guard passed 5 cases'
