#!/usr/bin/env bash
# Assembles the GitHub Pages site from the artifacts of the Test workflow:
# "site" (main) at the root, and "site-<name>" of each open pull request in preview/<name>/.
# preview-name.sh gives the name, such as 39-feat-joined-toggle-buttons.
#
# Usage: GITHUB_REPOSITORY=owner/repo scripts/assemble-site.sh <site folder> <previews file>
# The previews file lists each published preview as "<folder><TAB><commit>".
set -euo pipefail

site=$1
previews=$2
repo=$GITHUB_REPOSITORY
scripts=$(dirname "${BASH_SOURCE[0]}")

# Prints "<run id><TAB><commit>" of the newest artifact with this name, built from this repository.
# A fork's run could upload any name, so its artifacts never count.
# An artifact exists only if the tests passed.
newest_build() {
  local name=$1 branch=${2:-}
  gh api -X GET "repos/$repo/actions/artifacts" -f name="$name" -f per_page=100 |
    jq -r --arg branch "$branch" '
      [.artifacts[]
        | select(.expired | not)
        | select(.workflow_run.head_repository_id == .workflow_run.repository_id)
        | select($branch == "" or .workflow_run.head_branch == $branch)]
      | max_by(.created_at) // empty
      | .workflow_run | [.id, .head_sha] | @tsv'
}

download_site() {
  gh run download "$1" --repo "$repo" --name "$2" --dir "$3"
}

mkdir -p "$site"
: > "$previews"

IFS=$'\t' read -r run _ < <(newest_build site main) || {
  echo "::error::main has no built site: run the Test workflow on it"
  exit 1
}
download_site "$run" site "$site"

gh api --paginate -X GET "repos/$repo/pulls" -f state=open -f per_page=100 |
  jq -r --arg repo "$repo" '
    .[] | select(.head.repo.full_name == $repo)
      | [.number, .head.ref] | @tsv' |
  while IFS=$'\t' read -r number branch; do
    name=$("$scripts/preview-name.sh" "$number" "$branch")
    folder="preview/$name"
    if IFS=$'\t' read -r run sha < <(newest_build "site-$name") &&
      download_site "$run" "site-$name" "$site/$folder" < /dev/null; then
      printf '%s\t%s\n' "$folder" "$sha" >> "$previews"
    else
      echo "::warning::#$number has no built site for $folder yet, so it gets no preview"
    fi
  done
