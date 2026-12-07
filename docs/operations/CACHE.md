# Caching and how to purge

Site release v4.1.2 changed how assets are cached, after a v4.1.1 correction
sat behind a Cloudflare cache for `/src/data.js` and `/dist/*.js`
(`Cache-Control: public, max-age=14400, stale-while-revalidate=86400`,
`cf-cache-status: HIT`). The explore app kept showing the old freeze copy
and the pre-correction CPI line.

## What the site does now

- The explore app loads JavaScript from `/b/<name>.<hash>.js`. Those
  filenames change whenever the file changes, and they are cached as
  immutable.
- HTML, JSON, and the unhashed fallback paths `/src/*` and `/dist/*` are
  served with `Cache-Control: public, max-age=0, must-revalidate`.

## Purge after every production deploy

Cloudflare may still have an edge copy of an old `/src/data.js` or an old
HTML page. Right after merging to `main` and waiting for the Pages deploy
to finish, an admin should:

1. Open the Cloudflare dashboard for the `deflationindex.com` zone.
2. Go to **Caching → Configuration**.
3. Click **Purge Everything**.
4. Confirm. This is a free-plan action; it does not change DNS or settings.

Then run `bash scripts/verify_live.sh https://deflationindex.com` (plain
requests, no cache-busting query strings). It prints `cache-control` and
`cf-cache-status` and greps for stale figures. You want
`cf-cache-status: MISS`, `EXPIRED`, `REVALIDATED`, or `DYNAMIC` on HTML
and `/src/data.js` immediately after the purge, and no stale-figure hits.

If a zone **Cache Rule** still forces a long TTL on HTML or `/src/*` /
`/dist/*`, change it so the origin `Cache-Control` is respected, or
exclude those paths.
