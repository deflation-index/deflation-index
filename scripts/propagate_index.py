#!/usr/bin/env python3
"""
Propagate the built index (data/v4/draft_output.json, written by
scripts/build_v4_index.py) into every published copy of the numbers:

  src/data.js          di + sector arrays, headline DI fields, sector drop/annualRate
  data/constants.json  deflation_index block, gap_analysis, display strings
  data/master_index.json  di_value, di_yoy_change, gap_pp per year

CPI and M2 are read from the existing src/data.js arrays (BLS / FRED pulls)
and are not changed here. Idempotent: run after build_v4_index.py.

Usage: python3 scripts/build_v4_index.py && python3 scripts/propagate_index.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
D = json.loads((ROOT / 'data/v4/draft_output.json').read_text())
YEARS = list(range(1990, 2026))


def g6(v):
    return float(f'{v:.6g}')


def arr(js, name):
    s = js.index(f'const {name} = [') + len(f'const {name} = [')
    e = js.index('];', s)
    return [float(x) for x in re.findall(r'-?\d+\.?\d*(?:[eE]-?\d+)?', js[s:e])]


def set_arr(js, name, vals):
    s = js.index(f'const {name} = [')
    e = js.index('];', s)
    return js[:s] + f'const {name} = [' + ','.join(repr(v) for v in vals) + js[e:]


def set_head(js, key, val):
    new, n = re.subn(rf'(\n\s+{key}: )-?[\d.]+', lambda m: m.group(1) + str(val), js, count=1)
    assert n == 1, key
    return new


def set_sector(js, sector, key, val):
    i = js.index(f"{{id:'{sector}'")
    j = js.index(key + ':', i) + len(key) + 1
    m = re.match(r'-?[\d.]+', js[j:])
    return js[:j] + str(val) + js[j + m.end():]


def cagr(idx, n):
    return round(((idx / 100) ** (1 / n) - 1) * 100, 2)


def main():
    p = ROOT / 'src/data.js'
    js = p.read_text()
    di = [g6(D['master_geometric'][str(y)]) for y in YEARS]
    js = set_arr(js, 'di', di)
    for k, ser in D['sector_series'].items():
        js = set_arr(js, k, [g6(ser[str(y)]) for y in YEARS])
    cpi, m2 = arr(js, 'cpi'), arr(js, 'm2')
    di25, di24 = D['master_geometric']['2025'], D['master_geometric']['2024']
    H = {
        'di_cumulative_pct': round(di24 - 100, 3),
        'di_annual_pct': cagr(di25, 35),
        'di_2024': round(di24, 4),
        'di_2025_early': round(di25, 4),
        'di_2025_cumulative_pct': round(di25 - 100, 2),
    }
    H['gap_annual_pp'] = round(abs(H['di_annual_pct']) + cagr(m2[-1], 35), 1)
    H['abundance_gap_pp'] = round(abs(H['di_cumulative_pct']) + (m2[-2] - 100) - (cpi[-2] - 100))
    H['abundance_gap_2025_pp'] = round(abs(H['di_2025_cumulative_pct']) + (m2[-1] - 100) - (cpi[-1] - 100))
    H['abundance_gap_ratio_2025'] = round(cpi[-1] / di25)
    for k, v in H.items():
        js = set_head(js, k, v)
    comp25 = D['sector_series']['computing']['2025']
    js = set_sector(js, 'computing', 'drop', round(comp25 - 100, 5))
    js = set_sector(js, 'computing', 'annualRate', round(cagr(comp25, 35), 1))
    p.write_text(js)

    # constants.json
    cp = ROOT / 'data/constants.json'
    C = json.loads(cp.read_text())
    dI = C['deflation_index']
    dI.update(end_value=round(di25, 4), cumulative_deflation_percent=round(di25 - 100, 2),
              cagr_percent=H['di_annual_pct'], value_2024=round(di24, 4),
              cumulative_2024_percent=H['di_cumulative_pct'])
    m2c = C['m2_money_supply']['cagr_percent']
    ga = C['gap_analysis']
    ga['di_m2_gap']['annual_pp'] = round(abs(H['di_annual_pct']) + m2c, 2)
    ga['di_m2_gap']['annual_rounded'] = round(abs(H['di_annual_pct']) + m2c, 1)
    ga['di_m2_gap']['formula'] = f"|DI annual rate| + M2 annual rate = |{H['di_annual_pct']}| + {m2c}"
    if 'abundance_gap' in ga and 'cumulative_pp' in ga['abundance_gap']:
        ga['abundance_gap']['cumulative_pp'] = H['abundance_gap_2025_pp']
        ga['abundance_gap']['formula'] = (f"|DI cumulative| + M2 cumulative - CPI cumulative (2025) = "
                                          f"{abs(H['di_2025_cumulative_pct'])} + {round(m2[-1]-100, 2)} - {round(cpi[-1]-100, 2)}")
    ratio = cpi[-1] / di25
    ga['abundance_gap_ratio'] = {
        'value_2025': round(ratio),
        'display': f"about {float(f'{ratio:.2g}'):,.0f}x",
        'cpi_dollars_2025': round(cpi[-1], 2),
        'tech_dollars_2025': round(di25 / 100 * 100, 4),
        'definition': 'The abundance gap: what $100 of 1990 consumer goods (CPI-U) costs in 2025 divided by what $100 of 1990 technology (Deflation Index) costs in 2025. The only gap definition used on the site.',
    }
    ga['di_m2_gap']['deprecated'] = 'Not the abundance gap. Kept for backward compatibility; use abundance_gap_ratio.'
    if 'abundance_gap' in ga:
        ga['abundance_gap']['deprecated'] = 'Superseded 2026-12-07 by abundance_gap_ratio (a sum of unlike percentages is not a measured quantity). Kept for backward compatibility.'
    ks = C['key_statistics_for_display']
    ks['hero_numbers']['abundance_gap'] = ga['abundance_gap_ratio']['display'].replace('x', '×')
    ks['hero_numbers']['di_annual'] = f"{H['di_annual_pct']:.1f}%"
    ks['hero_numbers']['di_cumulative'] = f"{H['di_2025_cumulative_pct']}%"
    ks['hero_numbers']['gap_annual'] = f"{ga['di_m2_gap']['annual_rounded']}pp"
    ks['prose_descriptions']['di'] = (f"Technology inputs became {abs(H['di_2025_cumulative_pct'])}% cheaper per unit "
                                      f"of capability (1990-2025, v4 geometric)")
    cp.write_text(json.dumps(C, indent=2, ensure_ascii=False) + '\n')

    # master_index.json
    mp = ROOT / 'data/master_index.json'
    M = json.loads(mp.read_text())
    f = M['schema']['fields']
    if 'gap_pp' in f:
        f['gap_pp']['deprecated'] = 'M2 index minus DI. Not the abundance gap; kept for backward compatibility. Use abundance_gap_ratio.'
    f['abundance_gap_ratio'] = {'type': 'float', 'precision': 2, 'unit': 'ratio',
        'description': 'The abundance gap: cpi_index / di_value (what $100 of 1990 consumer goods costs that year over what $100 of 1990 technology costs)'}
    prev = None
    for row in M['data']:
        y = row['year']
        v = D['master_geometric'][str(y)]
        row['di_value'] = round(v, 4)
        row['di_yoy_change'] = None if prev is None else round((v / prev - 1) * 100, 2)
        if 'gap_pp' in row and row['gap_pp'] is not None:
            row['gap_pp'] = round(row['m2_index'] - round(v, 4), 2)
        row['abundance_gap_ratio'] = round(row['cpi_index'] / v, 2)
        prev = v
    mp.write_text(json.dumps(M, indent=1, ensure_ascii=False) + '\n')
    print(json.dumps(H, indent=1))


if __name__ == '__main__':
    main()
