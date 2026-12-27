#!/usr/bin/env bash
# Prints the name of a pull request's preview: its number, then its branch in lower case,
# with a dash for anything but a-z and 0-9. The result is safe in a URL, a path and an artifact name.
# The Test and Deploy workflows both use it, so they agree on the address.
#
# Usage: scripts/preview-name.sh 39 feat/joined-toggle-buttons   # 39-feat-joined-toggle-buttons
set -euo pipefail
export LC_ALL=C

name=$(printf '%s-%s' "$1" "$2" | tr '[:upper:]' '[:lower:]' | tr -cs 'a-z0-9' '-')
echo "${name%-}"
