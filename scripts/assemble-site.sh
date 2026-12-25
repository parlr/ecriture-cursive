#!/usr/bin/env bash
# Assembles the GitHub Pages site from the artifacts of the Test workflow:
# "site" (main) at the root, and "site-pr-<number>" of each open pull request in pr-<number>/.
#
# Usage: GITHUB_REPOSITORY=owner/repo scripts/assemble-site.sh <site folder> <previews file>
# The previews file lists each published preview as "<folder><TAB><commit>".
set -euo pipefail

site=$1
previews=$2
repo=$GITHUB_REPOSITORY

# Prints "<run id><TAB><commit>" of a branch's last successful run.
# A fork can name its branch "main" too, so only runs of this repository's own branches count.
last_good_run() {
  local branch=$1 events=$2
  gh api -X GET "repos/$repo/actions/workflows/ci.yml/runs" \
    -f branch="$branch" -f status=success -f per_page=50 |
    jq -r --arg repo "$repo" --arg events "$events" '
      [.workflow_runs[]
        | select(.head_repository.full_name == $repo)
        | select(.event as $event | $events | split(" ") | index($event))]
      | first // empty | [.id, .head_sha] | @tsv'
}

download_site() {
  gh run download "$1" --repo "$repo" --name "$2" --dir "$3"
}

mkdir -p "$site"
: > "$previews"

IFS=$'\t' read -r run _ < <(last_good_run main "push workflow_dispatch") || {
  echo "::error::main has no successful Test run"
  exit 1
}
download_site "$run" site "$site"

gh api -X GET "repos/$repo/pulls" -f state=open -f per_page=100 |
  jq -r --arg repo "$repo" '
    .[] | select(.head.repo.full_name == $repo) | [.number, .head.ref] | @tsv' |
  while IFS=$'\t' read -r number branch; do
    folder="pr-$number"
    if IFS=$'\t' read -r run sha < <(last_good_run "$branch" pull_request) &&
      download_site "$run" "site-$folder" "$site/$folder" < /dev/null; then
      printf '%s\t%s\n' "$folder" "$sha" >> "$previews"
    else
      echo "::warning::$folder has no built site yet, so it gets no preview"
    fi
  done
