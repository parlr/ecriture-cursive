#!/usr/bin/env bash
# Cuts Noto Serif TC, JP and KR (SIL OFL 1.1, https://github.com/google/fonts) down to the
# characters of our sets, at weight 400, as small woff2 files in src/assets/fonts.
# Needs Node 22.18 or later, which reads TypeScript, and fonttools with brotli: pip install fonttools brotli
# Run again after changing a set in src/domain/characters.ts.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
FONTS="https://raw.githubusercontent.com/google/fonts/main/ofl"

# The characters of one or more groups of CHARACTER_GROUPS.
characters() {
  node --input-type=module -e "
    const { CHARACTER_GROUPS } = await import('$ROOT/src/domain/characters.ts')
    console.log(process.argv.slice(1).map((g) => CHARACTER_GROUPS[g]).join(''))
  " "$@"
}

# build <google/fonts folder> <variable font file> <output name> <groups...>
build() {
  local folder="$1" file="$2" name="$3"
  shift 3
  curl -sfL -o "$WORK/$name.ttf" "$FONTS/$folder/$(printf '%s' "$file" | sed 's/\[/%5B/; s/\]/%5D/')"
  fonttools varLib.instancer -q "$WORK/$name.ttf" wght=400 -o "$WORK/$name-400.ttf"
  pyftsubset "$WORK/$name-400.ttf" --text="$(characters "$@")" --flavor=woff2 \
    --layout-features='' --no-hinting --desubroutinize \
    --output-file="$ROOT/src/assets/fonts/$name-subset.woff2"
  echo "$name: $(wc -c < "$ROOT/src/assets/fonts/$name-subset.woff2") bytes"
}

build notoseriftc 'NotoSerifTC[wght].ttf' NotoSerifTC chinese
build notoserifjp 'NotoSerifJP[wght].ttf' NotoSerifJP hiragana katakana
build notoserifkr 'NotoSerifKR[wght].ttf' NotoSerifKR hangul
