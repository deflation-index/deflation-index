# AI price of capability: companion series

> **A companion series, not part of the index.** Nothing in this folder enters the
> 1990-based Deflation Index composite (`data/master_index.json`), its weights, or
> any headline figure. It sits beside the index to show the newest, fastest cost
> curve, measured by someone else, with their caveats intact.

## What it measures

The cheapest published cost, in US dollars **per benchmark question**, for any AI
model to reach a fixed level of performance on a benchmark. When a cheaper model
reaches the same level, the record moves down. Each record is one dot in Epoch
AI's Figure 2.

Performance level is Epoch AI's definition: the share of the way from chance to a
perfect score. On a four-way multiple-choice test, 0.75 means a raw score of
81.25%.

## Source and licence

| | |
|---|---|
| Source | Luke Emberson and David Roodman, ["The plunging price of thought"](https://epoch.ai/publications/the-plunging-price-of-thought), Epoch AI, published 22 September 2026 (updated 23 September 2026) |
| Data | [github.com/droodman/inference-cost](https://github.com/droodman/inference-cost) (linked from the paper as its code and data), pinned at commit `9163c17ee7217b9f09ac51bcc71ed64c18c04bc8` |
| Retrieved | 6 December 2026 |
| Licence | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Epoch AI states its work is "free to use, distribute, and reproduce provided the source and authors are credited under the Creative Commons Attribution license." The GitHub repository has no LICENSE file of its own (checked 6 December 2026), so this rests on Epoch AI's published statement. |
| Attribution | Luke Emberson and David Roodman (2026), "The plunging price of thought", Epoch AI. CC BY 4.0. |
| Changes | Columns renamed and reordered; Figure 1 re-encoded from Windows-1252 to UTF-8; first-vs-latest summaries and implied yearly rates derived. No source values altered. |

## Files

| File | What it is |
|---|---|
| `raw/figure2_cost_records.csv` | Upstream `output/slides/Figure 2.csv`, byte for byte: the data behind the report's Figure 2 |
| `raw/figure1_tech_comparison.csv` | Upstream `output/slides/Figure 1.csv` (Windows-1252): the cross-technology comparison in Figure 1 |
| `raw/staircase_check.csv` | Upstream `output/tables/staircase_check.csv`: model-free decline rate per benchmark |
| `ai_cost_records.csv` | Processed: one row per cost record (benchmark, level, date, model, $/question, score) |
| `ai_cost_traces.csv` | Derived: first and latest record per benchmark-and-level trace, months between, fold decline |
| `ai_decline_rates.csv` | Processed: Epoch's model-free quarterly decline per benchmark, plus the implied yearly multiple |
| `tech_comparison.csv` | Processed: Epoch's comparison of LLM inference against electricity, batteries, compute, and others |
| `manifest.json` | Machine-readable provenance, licence, units, caveats, and SHA-256 of the raw files |

Rebuild: `python3 scripts/build_ai_companion.py` (add `--fetch` to re-download at the pinned commit).

## Caveats, from the source

- AI companies may train for specific benchmarks ("benchmaxxing"), so benchmark gains can outrun real-world usefulness.
- Frontier costs assume a user who always switches to the cheapest capable model. Real users switch less often.
- About three years of noisy, incomplete data.
- In Epoch AI's words, the "price of thought" is a more ambiguous concept than the price of electricity.

Epoch AI's headline estimate (about 47% per quarter, roughly 13× per year, since 2023) comes from its fitted models across five primary benchmarks. The per-benchmark rates in `ai_decline_rates.csv` are Epoch AI's separate model-free check, so they differ slightly from the headline.
