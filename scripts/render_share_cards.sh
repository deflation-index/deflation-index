#!/usr/bin/env bash
# Render share/cards/<id>.html (written by `npm run build`) to share/<id>.png,
# 1200x630, for Open Graph / social cards and the "Download this chart" links.
# Needs a local Chrome/Chromium (free). Not part of CI; the PNGs are committed.
#   npm run build && bash scripts/render_share_cards.sh
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME="${CHROME:-$(command -v google-chrome || command -v chromium || command -v chromium-browser)}"
PORT="${PORT:-8799}"
python3 -m http.server "$PORT" >/dev/null 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null || true; [ -z "${CHROME_PROFILE:-}" ] && rm -rf "$PROFILE"' EXIT
PROFILE="${CHROME_PROFILE:-$(mktemp -d)}"
sleep 1
for f in share/cards/*.html; do
  id="$(basename "$f" .html)"
  timeout 20 "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --user-data-dir="$PROFILE" \
    --window-size=1200,630 --force-device-scale-factor=1 --virtual-time-budget=3000 \
    --screenshot="share/$id.png" "http://localhost:$PORT/$f" >/dev/null 2>&1 || true
  echo "share/$id.png"
done
