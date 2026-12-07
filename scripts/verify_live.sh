#!/usr/bin/env bash
# Re-check a deployed site for stale figures and for cache headers.
# Uses plain requests — no cache-busting query strings — so a cached
# edge copy will be visible, just as a visitor would see it.
#
#   bash scripts/verify_live.sh                         # production
#   bash scripts/verify_live.sh https://<preview>.pages.dev
#
set -euo pipefail
BASE="${1:-https://deflationindex.com}"
BASE="${BASE%/}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CHROME="${CHROME:-$(command -v google-chrome || command -v chromium || true)}"

echo "== verify_live against $BASE =="
echo "All requests are plain (no ?v= cache-bust)."
echo

fail=0
header_check() {
  local path="$1"
  local tmp code cc cfs age
  tmp="$(mktemp)"
  code="$(curl -sS -D "$tmp" -o /dev/null -A "DeflationIndex-verify_live/1.0" --max-time 30 "$BASE$path" -w "%{http_code}" || echo ERR)"
  cc="$(rg -i "^cache-control:" "$tmp" | tr -d '\r' || true)"
  cfs="$(rg -i "^cf-cache-status:" "$tmp" | tr -d '\r' || true)"
  age="$(rg -i "^age:" "$tmp" | tr -d '\r' || true)"
  echo "GET $path  HTTP $code"
  echo "  ${cc:-cache-control: (none)}"
  echo "  ${cfs:-cf-cache-status: (none)}"
  echo "  ${age:-age: (none)}"
  rm -f "$tmp"
}

echo "-- cache headers (plain GET) --"
for p in / /src/data.js /dist/app.js /data/constants.json /data/master_index.json /explore.html /explore /method.html /legal; do
  header_check "$p"
done
# Follow redirects: Pages serves /explore.html as 308 → /explore.
hash_path="$(curl -sSL -A "DeflationIndex-verify_live/1.0" --max-time 30 "$BASE/explore.html" | rg -o '/b/data\.[a-f0-9]+\.js' | head -1 || true)"
if [ -n "$hash_path" ]; then
  header_check "$hash_path"
else
  echo "NOTE: /explore does not reference /b/data.<hash>.js (old build, or fetch failed)"
  fail=$((fail+1))
fi
echo

echo "-- stale-figure grep of fetched HTML and JS (plain GET) --"
tmpdir="$(mktemp -d)"
paths="/ /method.html /explore.html /explore /sectors/ /sectors/computing.html /sectors/communications.html /sectors/energy.html /sectors/transportation.html /ai-price-of-capability.html /legal /src/data.js /dist/app.js /dist/abundance-v2-pages.js /data/constants.json"
for p in $paths; do
  safe="$(echo "$p" | tr '/?' '__')"
  curl -sSL -A "DeflationIndex-verify_live/1.0" --max-time 30 -o "$tmpdir/$safe" "$BASE$p" || echo "FETCH_FAIL $p"
done
for src in $(rg -o '/b/[a-zA-Z0-9._-]+\.js' "$tmpdir/"*explore.html 2>/dev/null || true); do
  safe="$(echo "$src" | tr '/?' '__')"
  curl -sSL -A "DeflationIndex-verify_live/1.0" --max-time 30 -o "$tmpdir/$safe" "$BASE$src" || true
done

legal_code="$(curl -sS -o /dev/null -A "DeflationIndex-verify_live/1.0" --max-time 30 -w "%{http_code}" "$BASE/legal" || echo ERR)"
if [ "$legal_code" = "200" ] && rg -q "financial, investment or tax advice" "$tmpdir/_legal"; then
  echo "/legal: HTTP 200, legal page content present"
else
  echo "FAIL: /legal returned $legal_code or lacks the legal page text"; fail=$((fail+1))
fi
for f in "$tmpdir"/*; do
  case "$f" in *.js|*.json|*data.js|*app.js|*pages.js|*constants.json) continue;; esac
  rg -q "<html" "$f" || continue
  if ! rg -qF "For informational purposes only. Not financial or investment advice. Data provided as is, without warranty." "$f"; then
    echo "FAIL: footer disclaimer missing in $(basename "$f")"; fail=$((fail+1))
  fi
done
if node "$ROOT/scripts/grep_stale.cjs" "$tmpdir"; then
  echo "no stale-figure hits in fetched files"
else
  fail=$((fail+1))
fi
echo

echo "-- headless render of every route, including /explore hash routes --"
if [ -z "$CHROME" ]; then
  echo "FAIL: no Chrome/Chromium in PATH; could not render hash routes"
  fail=$((fail+1))
else
  if bash "$ROOT/scripts/verify_rendered.sh" "$BASE"; then
    echo "verify_rendered: OK"
  else
    fail=$((fail+1))
  fi
fi

rm -rf "$tmpdir"
echo
if [ "$fail" -gt 0 ]; then
  echo "verify_live: FAILED ($fail check group(s))"
  exit 1
fi
echo "verify_live: OK"
