#!/usr/bin/env python3
"""
Build the AI price-of-capability companion series from Epoch AI's public data.

This is a COMPANION series. It is not part of the 1990-based Deflation Index
composite, and nothing here changes data/master_index.json or src/data.js.

Source: Luke Emberson and David Roodman (2026), "The plunging price of thought",
Epoch AI, published 2026-09-22 (updated 2026-09-23).
  Paper: https://epoch.ai/publications/the-plunging-price-of-thought
  Data and code: https://github.com/droodman/inference-cost (linked from the paper)
Licence: Epoch AI states its work is "free to use, distribute, and reproduce
provided the source and authors are credited under the Creative Commons
Attribution license" (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/).
The GitHub repository itself carries no LICENSE file; we rely on Epoch's
published statement and credit the source and authors everywhere the data
appears.

Usage:
  python3 scripts/build_ai_companion.py            # process the committed raw files
  python3 scripts/build_ai_companion.py --fetch    # re-download raw files at PINNED_SHA first

Outputs (committed):
  data/companion/ai-price-of-capability/raw/*.csv              exact upstream bytes
  data/companion/ai-price-of-capability/ai_cost_records.csv    one row per cost record
  data/companion/ai-price-of-capability/ai_cost_traces.csv     first vs latest record per trace
  data/companion/ai-price-of-capability/ai_decline_rates.csv   Epoch's model-free rate per benchmark
  data/companion/ai-price-of-capability/tech_comparison.csv    Epoch's cross-technology comparison
  data/companion/ai-price-of-capability/manifest.json          provenance, licence, checksums
"""
import csv, datetime, hashlib, json, math, os, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'companion', 'ai-price-of-capability')
RAW = os.path.join(OUT, 'raw')

REPO = 'droodman/inference-cost'
PINNED_SHA = '9163c17ee7217b9f09ac51bcc71ed64c18c04bc8'  # main as of 2026-12-06 (commit dated 2026-09-24)
RETRIEVED = '2026-12-06'
RAW_FILES = {
    # local name                 upstream path
    'figure2_cost_records.csv': 'output/slides/Figure 2.csv',
    'figure1_tech_comparison.csv': 'output/slides/Figure 1.csv',
    'staircase_check.csv': 'output/tables/staircase_check.csv',
}
PAPER_URL = 'https://epoch.ai/publications/the-plunging-price-of-thought'
LICENCE_URL = 'https://creativecommons.org/licenses/by/4.0/'
ATTRIBUTION = ('Luke Emberson and David Roodman (2026), "The plunging price of thought", '
               'Epoch AI. CC BY 4.0. Data: github.com/droodman/inference-cost')

BENCH_IDS = {'aime': 'AIME (OTIS Mock)', 'chess': 'Chess Puzzles', 'fm13': 'FrontierMath, tiers 1–3',
             'gpqa': 'GPQA Diamond'}


def raw_url(path):
    return f'https://raw.githubusercontent.com/{REPO}/{PINNED_SHA}/' + path.replace(' ', '%20')


def sha256(p):
    with open(p, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def fetch():
    os.makedirs(RAW, exist_ok=True)
    for local, path in RAW_FILES.items():
        req = urllib.request.Request(raw_url(path), headers={'User-Agent': 'deflation-index-build'})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
        with open(os.path.join(RAW, local), 'wb') as f:
            f.write(data)
        print(f'fetched {path} -> raw/{local} ({len(data)} bytes)')


def write_csv(name, header, rows):
    with open(os.path.join(OUT, name), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(header)
        w.writerows(rows)
    print(f'wrote {name} ({len(rows)} rows)')


def main():
    if '--fetch' in sys.argv:
        fetch()

    # --- Figure 2: cost records at 25% and 75% performance --------------------------
    with open(os.path.join(RAW, 'figure2_cost_records.csv'), encoding='utf-8') as f:
        recs = list(csv.DictReader(f))
    records = []
    for r in recs:
        records.append([r['bench'], r['benchmark'], f"{float(r['level']):.2f}", r['date'],
                        r['model_label'], f"{float(r['cost']):.6g}", f"{float(r['acc']):.4f}"])
    write_csv('ai_cost_records.csv',
              ['benchmark_id', 'benchmark', 'performance_level', 'record_date', 'model',
               'cost_usd_per_question', 'score'],
              records)

    traces = {}
    for r in recs:
        traces.setdefault((r['bench'], r['benchmark'], r['level']), []).append(r)
    trace_rows = []
    for (bid, bname, lvl), rs in traces.items():
        rs = sorted(rs, key=lambda x: x['date'])
        a, b = rs[0], rs[-1]
        d0, d1 = datetime.date.fromisoformat(a['date']), datetime.date.fromisoformat(b['date'])
        c0, c1 = float(a['cost']), float(b['cost'])
        months = (d1 - d0).days / 30.4375
        fold = c0 / c1 if c1 else float('nan')
        trace_rows.append([bid, bname, f'{float(lvl):.2f}', len(rs), a['date'], a['model_label'],
                           f'{c0:.6g}', b['date'], b['model_label'], f'{c1:.6g}',
                           f'{months:.1f}', f'{fold:.1f}'])
    write_csv('ai_cost_traces.csv',
              ['benchmark_id', 'benchmark', 'performance_level', 'n_records', 'first_date',
               'first_model', 'first_cost_usd', 'latest_date', 'latest_model', 'latest_cost_usd',
               'months_between', 'fold_decline'],
              trace_rows)

    # --- Staircase check: model-free decline rate per benchmark ---------------------
    with open(os.path.join(RAW, 'staircase_check.csv'), encoding='utf-8') as f:
        st = list(csv.DictReader(f))
    write_csv('ai_decline_rates.csv',
              ['benchmark', 'decline_pct_per_quarter', 'implied_fold_per_year', 'share_records_moved', 'n_nodes'],
              [[r['benchmark'], f"{float(r['decline_pct_qtr']):.1f}",
                f"{(1 / (1 - float(r['decline_pct_qtr']) / 100)) ** 4:.1f}",
                f"{float(r['share_records_moved']):.3f}", r['n_nodes']] for r in st])

    # --- Figure 1: cross-technology comparison (file is Windows-1252 encoded) -------
    with open(os.path.join(RAW, 'figure1_tech_comparison.csv'), encoding='cp1252') as f:
        rows = list(csv.reader(f))
    comp = []
    for r in rows[1:]:
        if not r or not r[0] or r[0].startswith('Price drops') or r[0] == 'Year':
            if r and r[0] == 'Year':
                break
            continue
        comp.append([r[0], r[1].replace('\u2013', '–'), r[2], r[3], r[4], r[8]])
    write_csv('tech_comparison.csv',
              ['technology', 'date_range', 'unit', 'avg_decline_per_quarter', 'fastest_3yr_decline_per_quarter',
               'equivalent_per_year'],
              comp)

    manifest = {
        'series': 'AI price of capability (companion series)',
        'status': 'Companion series. NOT part of the 1990-based Deflation Index composite; '
                  'it does not enter data/master_index.json or any headline figure.',
        'source': {
            'title': 'The plunging price of thought',
            'authors': ['Luke Emberson', 'David Roodman'],
            'publisher': 'Epoch AI',
            'published': '2026-09-22',
            'updated': '2026-09-23',
            'paper_url': PAPER_URL,
            'data_repository': f'https://github.com/{REPO}',
            'pinned_commit': PINNED_SHA,
            'files': {local: raw_url(path) for local, path in RAW_FILES.items()},
        },
        'retrieved': RETRIEVED,
        'licence': {
            'name': 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
            'url': LICENCE_URL,
            'basis': 'Epoch AI publication page and epoch.ai/data: "Epoch AI\u2019s work is free to use, '
                     'distribute, and reproduce provided the source and authors are credited under the '
                     'Creative Commons Attribution license." The GitHub repository has no LICENSE file '
                     '(checked 2026-12-06).',
            'changes_made': 'Columns renamed and reordered; Figure 1 re-encoded from Windows-1252 to UTF-8; '
                            'first-vs-latest summaries and implied yearly rates derived. No values altered.',
        },
        'attribution': ATTRIBUTION,
        'units': {
            'cost_usd_per_question': 'Average US dollars per benchmark question for the cheapest model '
                                     'to reach the performance level, as published by Epoch AI.',
            'performance_level': 'Share of the way from chance to a perfect score (Epoch AI\u2019s definition; '
                                 'on four-way multiple choice, 0.75 means a raw score of 81.25%).',
        },
        'caveats_from_source': [
            'Benchmark scores can overstate real-world usefulness ("benchmaxxing").',
            'Frontier costs assume a user who always switches to the cheapest capable model.',
            'Data are incomplete and noisy; about three years of history.',
            'The "price of thought" is a more ambiguous concept than the price of electricity.',
        ],
        'checksums_sha256': {f'raw/{n}': sha256(os.path.join(RAW, n)) for n in RAW_FILES},
    }
    with open(os.path.join(OUT, 'manifest.json'), 'w', encoding='utf-8') as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
        f.write('\n')
    print('wrote manifest.json')


if __name__ == '__main__':
    main()
