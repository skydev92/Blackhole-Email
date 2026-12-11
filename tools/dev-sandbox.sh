#!/bin/bash
set -u
cd "$(dirname "$0")/.."
DATA="${CC_DEV_DATA:-.harness/dev}"
export CC_DEV_PORT="${CC_DEV_PORT:-5173}"
DEBUG_PORT="${CC_DEV_DEBUG_PORT:-9229}"
INSPECT_PORT="${CC_DEV_INSPECT_PORT:-9230}"

if [ ! -d "$DATA" ] && [ -d .harness/ui/seed ]; then cp -R .harness/ui/seed "$DATA"; fi
mkdir -p "$DATA"

if [ -z "${CC_DEV_SKIP_BUILD:-}" ]; then
  npx electron-vite build --logLevel warn > /dev/null || { echo "build failed"; exit 1; }
fi

node tools/dev-renderer.mjs &
DEV=$!
trap 'kill $DEV 2> /dev/null' EXIT

for _ in $(seq 1 60); do
  curl -s -o /dev/null "http://localhost:$CC_DEV_PORT/" && break
  sleep 0.5
done

echo "UI dev server: http://localhost:$CC_DEV_PORT  data: $DATA  DevTools: http://localhost:$DEBUG_PORT  main inspector: $INSPECT_PORT"
CC_HARNESS_DATA="$DATA" CC_HARNESS_OUT=out-lite ELECTRON_RENDERER_URL="http://localhost:$CC_DEV_PORT" \
  npx electron tools/ui-harness/entry.cjs --use-mock-keychain --remote-debugging-port="$DEBUG_PORT" --inspect="$INSPECT_PORT"
