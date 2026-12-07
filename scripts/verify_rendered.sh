#!/usr/bin/env bash
# Headless-render every public route (including /explore hash routes) and
# grep the resulting DOM for stale figures.
#
# Chrome's bare --dump-dom can hang on this site, so the actual render is
# done by scripts/render_routes.cjs (puppeteer-core, one browser, headless
# "new", unique user-data-dir, 20s timeout per URL).
#
#   bash scripts/verify_rendered.sh http://127.0.0.1:8765
#   bash scripts/verify_rendered.sh https://deflationindex.com
set -euo pipefail
BASE="${1:?usage: verify_rendered.sh <base-url>}"
BASE="${BASE%/}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
exec node "$ROOT/scripts/render_routes.cjs" "$BASE"
