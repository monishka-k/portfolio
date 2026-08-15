#!/usr/bin/env bash
# Builds self-contained preview HTML files (inlines CSS/JS + base64 fonts)
# so the single-file preview can render the site.
# Uses sed 'r' file-read for insertion — immune to bash substitution quirks.
# Usage: bash tools/build-standalone.sh
set -euo pipefail
cd "$(dirname "$0")/.."

OUT=".preview"
TMP=".preview.tmp"
rm -rf "$OUT" "$TMP"
mkdir -p "$OUT" "$TMP"

b64() { base64 -w0 "$1" 2>/dev/null || base64 "$1"; }

inline_fonts() {
  # $1 = css input file, $2 = css output file
  sed -e "s|url('../assets/fonts/fraunces-normal.woff2')|url('data:font/woff2;base64,$(b64 assets/fonts/fraunces-normal.woff2)')|g" \
      -e "s|url('../assets/fonts/fraunces-italic.woff2')|url('data:font/woff2;base64,$(b64 assets/fonts/fraunces-italic.woff2)')|g" \
      -e "s|url('../assets/fonts/space-grotesk.woff2')|url('data:font/woff2;base64,$(b64 assets/fonts/space-grotesk.woff2)')|g" \
      -e "s|url('../assets/fonts/space-mono-400.woff2')|url('data:font/woff2;base64,$(b64 assets/fonts/space-mono-400.woff2)')|g" \
      -e "s|url('../assets/fonts/space-mono-italic.woff2')|url('data:font/woff2;base64,$(b64 assets/fonts/space-mono-italic.woff2)')|g" \
      -e "s|url('../assets/fonts/space-mono-700.woff2')|url('data:font/woff2;base64,$(b64 assets/fonts/space-mono-700.woff2)')|g" \
      "$1" > "$2"
}

build() {
  local src="$1" dst="$2" extra_css="$3" extra_js="$4" vendor_js="$5"

  # combined css + js
  local cssfiles=(css/base.css css/index.css)
  [ -n "$extra_css" ] && cssfiles+=("$extra_css")
  cat "${cssfiles[@]}" > "$TMP/all.css"
  inline_fonts "$TMP/all.css" "$TMP/all.inlined.css"
  local jsfiles=()
  [ -n "$vendor_js" ] && jsfiles+=("$vendor_js")
  jsfiles+=(js/scroller.js js/core.js)
  if [ -n "$extra_js" ]; then
    local f
    for f in $extra_js; do jsfiles+=("$f"); done
  fi
  cat "${jsfiles[@]}" > "$TMP/all.js"

  sed -e "/<!-- @@INLINE_CSS@@ -->/{r $TMP/all.inlined.css" -e "d" -e "}" \
      -e "/<!-- @@INLINE_JS@@ -->/{r $TMP/all.js" -e "d" -e "}" \
      -e '/<link rel="stylesheet" href="css\/base.css">/d' \
      -e '/<link rel="stylesheet" href="css\/index.css">/d' \
      -e '/<link rel="stylesheet" href="css\/project.css">/d' \
      -e '/<script src="js\/scroller.js"><\/script>/d' \
      -e '/<script src="js\/core.js"><\/script>/d' \
      -e '/<script src="js\/index.js"><\/script>/d' \
      -e '/<script src="js\/project.js"><\/script>/d' \
      -e '/<script src="js\/hero3d.js"><\/script>/d' \
      -e '/<script src="assets\/vendor\/three.min.js"><\/script>/d' \
      "$src" > "$dst"
  echo "built $dst ($(wc -c < "$dst") bytes)"
}

build "index.html" "$OUT/index.html" "" "js/index.js js/hero3d.js" "assets/vendor/three.min.js"
build "project.html" "$OUT/project.html" "" "js/project.js" ""
rm -rf "$TMP"
echo "done"
