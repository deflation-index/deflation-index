# The Deflation Index

An open record of how technology made things radically cheaper, and where the abundance went.

> **v4.1 · data through 2025 · updated December 2026.**
> Technology inputs fell **99.97%** per unit of capability, 1990–2025 (v4.0 index, weighted geometric). The index measures cost per unit of capability — what a dollar buys in compute, bandwidth, kilowatt-hours, and stored energy. It is not a cost-of-living measure. The distance between the two is the subject.

## Running locally

This is a static site. Serve the folder over HTTP (`file://` blocks the script loads):

```bash
# from the repo root
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static server works (`npx serve`, `caddy file-server`, GitHub Pages, Netlify, Cloudflare Pages, etc.).

The JSX in `src/` is precompiled into `dist/` (plain JS, committed to the repo), so deployment needs no build. **If you edit any `.jsx` file**, rebuild and commit `dist/`:

```bash
npm install        # once
npm run build      # or: npm run watch
```

## Structure

```
index.html                    Entry point (static SEO fallback + script loading)
src/
  data.js                     Window-attached DI data (extracted from data/*.json)
  DIChart.jsx                 Reusable chart engine (multi-series, zoom, log/linear)
  abundance-v2.jsx            Home + shared shell (Reveal, theme, newsletter, nav)
  abundance-v2-pages.jsx      Sectors / Sector / Explore / Stories / Method
  app.jsx                     Router + app shell + footer
dist/                         Compiled JS served in production (npm run build)
data/
  constants.json              Single source of truth for series, weights, sources
  master_index.json           Computed geometric index, 1990-2025 (v4.0)
  sectors.json                v3 sector series (superseded; see data/v4/)
  v4/                         Anchor ledger: per-datapoint provenance + verification status
  companion/                  Companion series, NOT part of the index (AI price of capability, Epoch AI)
assets/logo/                  Favicons + lockup
favicon.ico
```

## Data

Series-level URLs and per-datapoint provenance live in [`data/constants.json`](data/constants.json). The Method page lists one canonical link per institution.

The v4.0 index is a weighted geometric mean of four single-metric sector series; every anchor datapoint, its source, and its verification status live in [`data/v4/`](data/v4/sources_manifest.md), and the audit that produced the v4 revision is at [`docs/methodology/AUDIT_2026-07_COMPUTING_SERIES.md`](docs/methodology/AUDIT_2026-07_COMPUTING_SERIES.md). Two published sensitivities: the retired arithmetic variant (`data/v4/draft_output.json`) and the no-deflationary-force weighting variant (`data/v4/sensitivity_no_df.json` — see [the circularity disclosure](docs/methodology/WEIGHT_JUSTIFICATION.md#a-circularity-in-the-weighting)).

The legacy v3.0.3 source spreadsheets are in [`data/excel/`](data/excel/). Detailed methodology, weighting, and changelog live in [`docs/`](docs/). The legacy v3.0 JSON API contract is preserved in [`data/api_legacy_v3.0/`](data/api_legacy_v3.0/) for anyone who linked to it.

## Companion series: AI price of capability

[`data/companion/ai-price-of-capability/`](data/companion/ai-price-of-capability/) holds the cost of reaching a fixed AI benchmark score, from Epoch AI's open data (Emberson and Roodman, "The plunging price of thought", 22 September 2026; CC BY 4.0). Raw upstream files, processed CSVs and a manifest with source URL, retrieval date, licence and checksums live there. It is charted on [`/ai-price-of-capability.html`](https://deflationindex.com/ai-price-of-capability.html) and is **not** part of the 1990-based composite. Rebuild with `python3 scripts/build_ai_companion.py` (add `--fetch` to re-download at the pinned commit), then `npm run build`.

## License

Three-part split, by design:

- **Code** (this repo's HTML, JSX, scripts) — [MIT](LICENSE)
- **Data, methodology, written documentation** — [CC BY 4.0](LICENSE)
- **The Deflation Index name and logo marks** — not licensed for reuse; inquiries to info@deflationindex.com

See [`LICENSE`](LICENSE) for the full text.

## Contributing

The site is maintained independently, with no company behind it. The index is measured through 2025, and the 2026 point is added when its source series publish. Corrections and critiques are welcome as issues, pull requests, or by email (info@deflationindex.com). See [`docs/operations/CONTRIBUTING.md`](docs/operations/CONTRIBUTING.md).

Site: <https://deflationindex.com> · Contact: info@deflationindex.com
