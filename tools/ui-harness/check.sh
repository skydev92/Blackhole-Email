#!/bin/bash
set -u
cd "$(dirname "$0")/../.."
APP="${1:-/Applications/Central Control.app}"
TOLERANCE="${TOLERANCE:-60}"
H=.harness/ui
mkdir -p "$H"

if [ ! -d out-lite/renderer ]; then echo "run npm run build first"; exit 2; fi
if [ ! -f "$APP/Contents/Resources/app.asar" ]; then echo "no app at $APP"; exit 2; fi

rm -rf "$H/asar" "$H/out-installed"
node tools/extract-asar.mjs "$APP/Contents/Resources/app.asar" "$H/asar" out-lite > /dev/null
mv "$H/asar/out-lite" "$H/out-installed"

if [ ! -d "$H/seed" ]; then
  echo "making sample-data seed"
  node tools/ui-harness/shoot.mjs --out "$H/out-installed" --shots "$H/seed-shots" --data "$H/seed" --script tools/ui-harness/seed.mjs > /dev/null || { echo "seeding failed"; exit 1; }
fi

node tools/ui-harness/shoot.mjs --out "$H/out-installed" --shots "$H/shots-installed" --seed "$H/seed" --data "$H/run" > /dev/null || { echo "installed app run failed"; exit 1; }
node tools/ui-harness/shoot.mjs --out out-lite --shots "$H/shots-built" --seed "$H/seed" --data "$H/run" > /dev/null || { echo "built app run failed, see $H/shots-built/console.log"; exit 1; }
node tools/ui-harness/compare.mjs "$H/shots-installed" "$H/shots-built" "$H/diff" "$TOLERANCE"
