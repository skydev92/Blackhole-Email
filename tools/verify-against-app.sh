#!/bin/bash
set -u

ORIGINAL="${1:-/Applications/Central Control.app}"
BUILT="${2:-release/mac-universal/Central Control.app}"
HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
FAILED=0

check() {
  local label="$1"; shift
  if "$@" > "$WORK/out.txt" 2>&1; then
    echo "PASS  $label"
  else
    echo "FAIL  $label"; sed 's/^/      /' "$WORK/out.txt" | head -20
    FAILED=1
  fi
}

for side in original built; do
  app="$ORIGINAL"; [ "$side" = built ] && app="$BUILT"
  if [ ! -f "$app/Contents/Resources/app.asar" ]; then echo "missing $app/Contents/Resources/app.asar"; exit 2; fi
  node "$HERE/extract-asar.mjs" "$app/Contents/Resources/app.asar" "$WORK/$side" > /dev/null
  find "$WORK/$side" -type f -path "*/node_modules/*" -exec stat -f "%z %N" {} + | sed "s#$WORK/$side/##" | sort -k2 > "$WORK/$side.files"
  plutil -p "$app/Contents/Info.plist" | sed -E 's/("hash" => )"[0-9a-f]+"/\1"<asar hash>"/' > "$WORK/$side.plist"
  codesign -d --entitlements - --xml "$app" 2>/dev/null | plutil -p - > "$WORK/$side.entitlements"
  codesign -dv "$app" 2>&1 | grep -E "^(Identifier|Format)=" > "$WORK/$side.sign"
done

check "main/index.js (same code after renaming locals)" node "$HERE/compare-bundles.mjs" "$WORK/original/out-lite/main/index.js" "$WORK/built/out-lite/main/index.js"
for chunk in "$WORK"/original/out-lite/main/*.js; do
  name="$(basename "$chunk")"; [ "$name" = index.js ] && continue
  check "main/$name (byte-identical)" cmp "$chunk" "$WORK/built/out-lite/main/$name"
done
check "preload/index.js (byte-identical)" cmp "$WORK/original/out-lite/preload/index.js" "$WORK/built/out-lite/preload/index.js"
echo "SKIP  renderer (rebuilt from source, so not byte-identical: run tools/ui-harness/check.sh)"
check "package.json" diff "$WORK/original/package.json" "$WORK/built/package.json"
check "node_modules files and sizes" diff "$WORK/original.files" "$WORK/built.files"
check "Info.plist (except asar hash)" diff "$WORK/original.plist" "$WORK/built.plist"
check "entitlements" diff "$WORK/original.entitlements" "$WORK/built.entitlements"
check "bundle id and architectures" diff "$WORK/original.sign" "$WORK/built.sign"
check "app-update.yml" diff "$ORIGINAL/Contents/Resources/app-update.yml" "$BUILT/Contents/Resources/app-update.yml"
check "icon" cmp "$ORIGINAL/Contents/Resources/icon.icns" "$BUILT/Contents/Resources/icon.icns"

exit $FAILED
