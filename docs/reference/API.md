> **v4.2.0 (2026-12-07):** the computing processing series is chain-linked in 2007 (see docs/methodology/COMPUTING_CHAIN_LINK.md); the composite in `data/master_index.json` is now the v4.1.0 series (2025 = 0.0821, −99.92%).
>
> **v4.1.2 (2026-12-07):** data corrections. The composite index in `data/master_index.json` is now the v4.0.2 series (CPI-U and M2 re-pulled as BLS/FRED annual averages; battery 2010/2015 converted to nominal dollars; see the changelog). Rows now also carry `cpi_index` and `cpi_yoy_change`. An AI price-of-capability companion series was added under `data/companion/` and is **not** part of the index. This page's code examples were corrected to match the v4 `master_index.json` shape (they previously used the retired v3 field names).

# Free JSON data files

**Last updated:** December 2026

These are static files, not a live HTTP API. There are no API keys, no uptime or rate-limit guarantees, and no versioned `/api` host. The same files ship in this repository and are served, with the site, from [deflationindex.com/data/](https://deflationindex.com/data/constants.json) (Cloudflare Pages). They update when the index does — at most a few times a year, when the source series publish.

This page is the canonical reference for what's available, what shape it's in, and how to cite it.

## Files you can read directly

Prefer the website URLs when you want `Content-Type: application/json` and `Access-Control-Allow-Origin: *`. The GitHub copies are the same files; `raw.githubusercontent.com` also allows CORS but serves them as `text/plain`.

| File | Website URL | Description |
|------|-------------|-------------|
| [`data/constants.json`](../../data/constants.json) | [deflationindex.com/data/constants.json](https://deflationindex.com/data/constants.json) | Site-release metadata and headline statistics, including the cumulative −99.92% figure. |
| [`data/master_index.json`](../../data/master_index.json) | [deflationindex.com/data/master_index.json](https://deflationindex.com/data/master_index.json) | Annual v4.0 geometric index, 1990–2025, with M2 and the gap. |
| [`data/sectors.json`](../../data/sectors.json) | [deflationindex.com/data/sectors.json](https://deflationindex.com/data/sectors.json) | **Superseded.** Preserves the v3 sector series. Current sector series live in [`data/v4/`](../../data/v4/sources_manifest.md) and `src/data.js`. |
| [`data/companion/ai-price-of-capability/`](../../data/companion/ai-price-of-capability/) | [manifest.json](https://deflationindex.com/data/companion/ai-price-of-capability/manifest.json) | Companion series only (Epoch AI, CC BY 4.0). Not part of the composite. |
| [`data/excel/`](../../data/excel/) | [e.g. master workbook](https://deflationindex.com/data/excel/master_deflation_index_v3.0.3.xlsx) | v3.0.3 workbooks with formulas exposed, kept for reference. |
| [`data/api_legacy_v3.0/`](../../data/api_legacy_v3.0/) | [legacy master_index.json](https://deflationindex.com/data/api_legacy_v3.0/master_index.json) | Frozen v3.0 JSON, unchanged, for anyone who linked the old paths. Requests to `/data/api/*` redirect here. |

The current *site* release is the `version` field at the top of `data/constants.json` (4.1.2). The composite index series is the `version` field of `data/master_index.json` (4.0.2). The changelog is [`docs/operations/CHANGELOG.md`](../operations/CHANGELOG.md).

## Loading the data

```python
import json, urllib.request

base = "https://deflationindex.com/data"
master = json.loads(urllib.request.urlopen(f"{base}/master_index.json").read())
const = json.loads(urllib.request.urlopen(f"{base}/constants.json").read())

print(const["deflation_index"]["cumulative_deflation_percent"])  # -99.92
print(master["data"][-1])  # 2025 row: {"year": 2025, "di_value": 0.0345, ...}
```

```javascript
const base = "https://deflationindex.com/data";
const master = await (await fetch(`${base}/master_index.json`)).json();
const constants = await (await fetch(`${base}/constants.json`)).json();
console.log(constants.deflation_index.cumulative_deflation_percent);  // -99.92
console.log(master.data.at(-1));  // 2025 row
```

```r
library(jsonlite)
base <- "https://deflationindex.com/data"
master <- fromJSON(paste0(base, "/master_index.json"))
constants <- fromJSON(paste0(base, "/constants.json"))
constants$deflation_index$cumulative_deflation_percent  # -99.92
tail(master$data, 1)  # 2025 row
```

Equivalent files on GitHub:

`https://raw.githubusercontent.com/deflation-index/deflation-index/main/data/master_index.json`

For Excel-based workflows, download the workbooks from `data/excel/` and read with `openpyxl`, `pandas.read_excel`, or any standard library.

## Versioning and stability

The index follows semantic versioning. Patch and site releases may update copy or add companion files without changing the composite. Minor releases may add fields, not remove them. Major releases (v3 → v4) are reserved for changes that break consumers.

The v4 `master_index.json` shape is a year-by-year `data` array (`year`, `di_value`, `di_yoy_change`, `m2_index`, `m2_yoy_change`, `cpi_index`, `cpi_yoy_change`, `abundance_gap_ratio`, and the deprecated `gap_pp`). `abundance_gap_ratio` = `cpi_index / di_value` is the site's one abundance-gap definition (2025: about 3,000×); `gap_pp` (M2 index − DI) and `constants.json` `gap_analysis.abundance_gap` / `di_m2_gap` are deprecated and kept for backward compatibility. It does **not** have the v3 `summary` / `annual_data` fields; those remain only in `data/api_legacy_v3.0/`.

The legacy v3.0 JSON files at `data/api_legacy_v3.0/` will not change.

## License and attribution

Data, methodology, and documentation are released under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). You can copy, redistribute, transform, and build upon the data for any purpose, including commercially, provided you attribute the source. The companion AI series is also CC BY 4.0; credit Epoch AI (Emberson and Roodman) as well when you use it.

A suitable academic citation:

```
The Deflation Index. (2026). The Deflation Index: Measuring Technological
Progress (1990–2025) [Data set]. https://github.com/deflation-index/deflation-index
```

A suitable inline credit:

> Source: [The Deflation Index](https://deflationindex.com), CC BY 4.0.

The repository's [LICENSE](../../LICENSE) file contains the full text and explains how the three-part split (MIT for code, CC BY 4.0 for data and docs, trademark reserved for the brand marks) applies.

## What's not on offer

- A live, authenticated HTTP API with rate limits, keys, or pricing tiers. Not currently planned.
- Real-time streaming. The data refreshes when the source series publish a new year; all four sectors of the composite are measured through 2025.
- White-label or embed-ready widgets. Build your own from the JSON files; we'd love to see what you make.

## If the files don't cover your use case

Open an issue on GitHub describing what you'd want and what you're trying to do. Concrete requests with a worked example are most useful.

For general questions: `info@deflationindex.com`.
