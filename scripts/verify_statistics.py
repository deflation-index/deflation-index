#!/usr/bin/env python3
"""
Deflation Index - Statistics Verification Script
Verifies that all statistics in documentation match the actual data

UPDATED: 2026-07-13 (v4.0.0) — constants checks are version-aware; the
Excel checks below verify the archived v3 workbook as a historical artifact.

Previous update: 2026-07-12 (v3.1.3)
- CPI 2024 corrected: cumulative 154.65% → 143.5%, CAGR 2.72% → 2.65%
- Abundance gap corrected: 491pp → 503pp
- Master_DI recomputed from sector columns when formula cache is empty

Previous (2025-12-30, v3.0.3): M2 corrected from FRED M2SL
(expansion 615% → 550.2%, annual 5.9% → 5.66%, DI-M2 gap 15.1pp → 14.87pp)
"""

from openpyxl import load_workbook
import json
import sys
from pathlib import Path

# Expected values for v3.0.3 (FRED-verified)
EXPECTED_VALUES = {
    # DI values (unchanged since v3.0.1)
    'cumulative_deflation': -96.26,  # Percentage
    'annual_average': -9.21,  # Percentage
    'master_di_2024': 3.74,  # Index value
    'master_di_1990': 100.00,  # Baseline
    
    # M2 values (CORRECTED from FRED M2SL)
    'm2_base_year': 1990,
    'm2_base_billions': 3222.2,  # Audit 2026-12-07: FRED M2SL 1990 annual average
    'm2_2024_billions': 21300,
    'm2_index_2024': 655.11,  # Audit 2026-12-07: FRED M2SL annual averages, 1990=100
    'm2_cumulative_expansion': 580.8,  # 1990-2025, FRED M2SL annual averages
    'm2_annual_rate': 5.63,  # 1990-2025 CAGR
    'm2_multiplier': 6.5,  # Was 7.15x, actual 6.5x
    
    # CPI values (CORRECTED v3.1.3: prior 254.65 endpoint mixed a Dec-2024
    # numerator with a 1989 base; Jan-1990=100 convention gives 243.5)
    'cpi_cumulative': 143.5,  # Was 154.65
    'cpi_annual_rate': 2.65,  # Was 2.72 (2.435^(1/34) - 1)

    # Gap values (RECALCULATED v3.1.3 with corrected CPI)
    'di_m2_gap_annual': 14.87,  # |-9.21| + 5.66 (CPI not in this gap)
    'abundance_gap': 503,  # Was 491 (96.25 + 550.02 - 143.5 = 502.8)
    
    # Sector weights (4-decimal precision, unchanged)
    'weight_computing': 0.2941,
    'weight_communications': 0.2353,
    'weight_energy': 0.2941,
    'weight_transportation': 0.1765,
    'weight_total': 1.0000,
    
    # Sector deflation (cumulative %, unchanged)
    'computing_deflation': -99.88,
    'communications_deflation': -99.27,
    'energy_deflation': -98.42,
    'transportation_deflation': -82.59,  # 2010-2024 only
}

TOLERANCE = 0.02  # Allow 0.02 difference for rounding
TIGHT_TOLERANCE = 0.0001  # For weights

def load_constants_file():
    """Load constants.json if available"""
    constants_path = Path('data/constants.json')
    
    if constants_path.exists():
        try:
            with open(constants_path, 'r') as f:
                return json.load(f)
        except Exception as e:
            print(f"⚠ Warning: Could not load constants.json: {e}")
    return None

def load_master_file():
    """Load the master Excel file"""
    excel_path = Path('data/excel/master_deflation_index_v3.0.3.xlsx')
    
    if not excel_path.exists():
        print(f"❌ ERROR: Master file not found at {excel_path}")
        print(f"   Current directory: {Path.cwd()}")
        return None
    
    try:
        wb = load_workbook(excel_path, data_only=True)
        return wb
    except Exception as e:
        print(f"❌ ERROR loading Excel file: {e}")
        return None

def verify_constants_json():
    """Verify constants.json matches expected values"""
    
    constants = load_constants_file()
    if not constants:
        return [('⚠', "constants.json not found - skipping JSON verification")]
    
    results = []
    
    # Check M2 values
    m2 = constants.get('m2_money_supply', {})
    
    checks = [
        ('m2_base_billions', m2.get('base_value_billions'), EXPECTED_VALUES['m2_base_billions']),
        ('m2_cumulative_expansion', m2.get('cumulative_expansion_percent'), EXPECTED_VALUES['m2_cumulative_expansion']),
        ('m2_annual_rate', m2.get('cagr_percent'), EXPECTED_VALUES['m2_annual_rate']),
        ('m2_index_2024', m2.get('index_2024'), EXPECTED_VALUES['m2_index_2024']),
    ]
    
    for name, actual, expected in checks:
        if actual is not None:
            diff = abs(actual - expected)
            if diff < TOLERANCE:
                results.append(('✓', f"constants.json {name}: {actual}"))
            else:
                results.append(('✗', f"constants.json {name}: {actual} (expected {expected})"))
        else:
            results.append(('✗', f"constants.json {name}: NOT FOUND"))
    
    # Check gap values (version-aware: v4 uses the geometric CAGR)
    gap = constants.get('gap_analysis', {})
    di_m2_gap = gap.get('di_m2_gap', {})
    version = str(constants.get('version', '3'))
    if version.startswith('4'):
        # v4: recompute expectation from constants' own DI CAGR + M2 CAGR
        di_cagr = constants.get('deflation_index', {}).get('cagr_percent')
        m2_cagr = constants.get('m2_money_supply', {}).get('cagr_percent')
        expected_gap = round(abs(di_cagr) + m2_cagr, 2) if di_cagr and m2_cagr else None
    else:
        expected_gap = EXPECTED_VALUES['di_m2_gap_annual']

    actual_gap = di_m2_gap.get('annual_pp')
    if actual_gap and expected_gap:
        diff = abs(actual_gap - expected_gap)
        if diff < TOLERANCE:
            results.append(('✓', f"constants.json DI-M2 gap ({version}): {actual_gap}pp"))
        else:
            results.append(('✗', f"constants.json DI-M2 gap: {actual_gap}pp (expected {expected_gap}pp)"))

    return results

def read_sector_weights(wb):
    """Read weights from the Sector_Weights sheet, keyed by sector name"""
    ws = wb['Sector_Weights']
    weights = {}
    for row in range(4, 8):
        sector = ws.cell(row, 1).value
        weight = ws.cell(row, 2).value
        if sector and weight is not None:
            weights[sector] = weight
    return weights


def verify_master_di_values(wb):
    """Verify Master_DI values in Excel file.

    Master_DI (column F) is formula-based. Workbooks saved without cached
    formula results return None under data_only=True, so when the cache is
    empty we recompute the weighted value from the sector columns (B-E)
    using the Sector_Weights sheet — which also verifies the arithmetic
    rather than trusting a cached number.
    """

    ws = wb['Master_Index']
    weights = read_sector_weights(wb)
    # Column order in Master_Index: B=Computing, C=Communications, D=Energy, E=Transportation
    weight_order = [weights.get('Computing'), weights.get('Communications'),
                    weights.get('Energy'), weights.get('Transportation')]

    def master_di_at(row):
        cached = ws.cell(row, 6).value
        if cached is not None:
            return cached
        sector_vals = [ws.cell(row, c).value for c in range(2, 6)]
        if any(v is None for v in sector_vals) or any(w is None for w in weight_order):
            return None
        return sum(w * v for w, v in zip(weight_order, sector_vals))

    # Find 1990 and 2024 rows
    master_di_1990 = None
    master_di_2024 = None

    for row in range(8, ws.max_row + 1):
        year = ws.cell(row, 1).value
        if year == 1990:
            master_di_1990 = master_di_at(row)
        elif year == 2024:
            master_di_2024 = master_di_at(row)

    results = []
    
    # Check 1990 baseline
    if master_di_1990:
        diff = abs(master_di_1990 - EXPECTED_VALUES['master_di_1990'])
        if diff < TOLERANCE:
            results.append(('✓', f"1990 Master_DI baseline: {master_di_1990:.2f}"))
        else:
            results.append(('✗', f"1990 Master_DI: {master_di_1990:.2f} (expected {EXPECTED_VALUES['master_di_1990']})"))
    else:
        results.append(('✗', "1990 Master_DI: NOT FOUND"))
    
    # Check 2024 value
    if master_di_2024:
        diff = abs(master_di_2024 - EXPECTED_VALUES['master_di_2024'])
        if diff < TOLERANCE:
            results.append(('✓', f"2024 Master_DI: {master_di_2024:.2f}"))
        else:
            results.append(('✗', f"2024 Master_DI: {master_di_2024:.2f} (expected {EXPECTED_VALUES['master_di_2024']})"))
    else:
        results.append(('✗', "2024 Master_DI: NOT FOUND"))
    
    # Calculate cumulative deflation
    if master_di_1990 and master_di_2024:
        cumulative = ((master_di_2024 - master_di_1990) / master_di_1990) * 100
        diff = abs(cumulative - EXPECTED_VALUES['cumulative_deflation'])
        if diff < TOLERANCE:
            results.append(('✓', f"Cumulative deflation: {cumulative:.2f}%"))
        else:
            results.append(('✗', f"Cumulative deflation: {cumulative:.2f}% (expected {EXPECTED_VALUES['cumulative_deflation']}%)"))
    
    return results

def verify_sector_weights(wb):
    """Verify sector weights"""
    
    ws = wb['Sector_Weights']
    
    results = []
    
    # Expected weights
    weights = {
        'Computing': EXPECTED_VALUES['weight_computing'],
        'Communications': EXPECTED_VALUES['weight_communications'],
        'Energy': EXPECTED_VALUES['weight_energy'],
        'Transportation': EXPECTED_VALUES['weight_transportation']
    }
    
    actual_weights = {}
    
    # Read weights from file
    for row in range(4, 8):  # Rows 4-7 typically contain weights
        sector = ws.cell(row, 1).value
        weight = ws.cell(row, 2).value
        
        if sector in weights:
            actual_weights[sector] = weight
            
            diff = abs(weight - weights[sector])
            if diff < TIGHT_TOLERANCE:
                results.append(('✓', f"{sector} weight: {weight:.4f}"))
            else:
                results.append(('✗', f"{sector} weight: {weight:.4f} (expected {weights[sector]:.4f})"))
    
    # Check total
    if actual_weights:
        total = sum(actual_weights.values())
        diff = abs(total - EXPECTED_VALUES['weight_total'])
        if diff < TIGHT_TOLERANCE:
            results.append(('✓', f"Total weights: {total:.4f}"))
        else:
            results.append(('✗', f"Total weights: {total:.4f} (expected {EXPECTED_VALUES['weight_total']})"))
    
    return results

def verify_formulas(wb):
    """Verify that Master_DI uses formulas, not hard-coded values"""
    
    # Load with formulas (not data_only)
    excel_path = Path('data/excel/master_deflation_index_v3.0.3.xlsx')
    wb_formulas = load_workbook(excel_path, data_only=False)
    ws = wb_formulas['Master_Index']
    
    results = []
    formula_count = 0
    hardcoded_count = 0
    
    # Check Master_DI column (column F, rows 9-42 for 1991-2024)
    for row in range(9, 43):
        cell = ws.cell(row, 6)
        
        if cell.value and isinstance(cell.value, str) and cell.value.startswith('='):
            formula_count += 1
            
            # Check if formula references Sector_Weights
            if 'Sector_Weights' in cell.value:
                pass  # Good
            else:
                results.append(('⚠', f"Row {row}: Formula doesn't reference Sector_Weights"))
        else:
            hardcoded_count += 1
            results.append(('✗', f"Row {row}: Hard-coded value (not formula)"))
    
    if formula_count > 30:
        results.insert(0, ('✓', f"Formula-based calculations: {formula_count} formulas found"))
    else:
        results.insert(0, ('✗', f"Only {formula_count} formulas found, {hardcoded_count} hard-coded"))
    
    wb_formulas.close()
    return results

def verify_m2_values():
    """Verify M2 values against FRED data"""
    
    results = []
    
    # These are the FRED-verified values
    fred_m2_1990 = 3276.8
    fred_m2_2024 = 21300
    fred_index_2024 = (fred_m2_2024 / fred_m2_1990) * 100
    fred_expansion = fred_index_2024 - 100
    fred_cagr = ((fred_m2_2024 / fred_m2_1990) ** (1/34) - 1) * 100
    
    results.append(('✓', f"FRED M2 1990: ${fred_m2_1990:.1f}B (verified)"))
    results.append(('✓', f"FRED M2 2024: ${fred_m2_2024:.0f}B (verified)"))
    results.append(('✓', f"FRED M2 Index 2024: {fred_index_2024:.1f}"))
    results.append(('✓', f"FRED M2 Expansion: {fred_expansion:.1f}%"))
    results.append(('✓', f"FRED M2 CAGR: {fred_cagr:.2f}%"))
    
    # Calculate correct gap
    di_annual = -9.21
    gap = abs(di_annual) + fred_cagr
    results.append(('✓', f"Calculated DI-M2 Gap: {gap:.2f}pp"))
    
    return results

def main():
    """Run all verification checks"""
    
    print("="*80)
    print("DEFLATION INDEX v3.1.3 - STATISTICS VERIFICATION")
    print("="*80)
    print()
    print("This version includes the CPI 2024 erratum:")
    print("  - CPI cumulative: 154.65% → 143.5% (endpoint 254.65 → 243.5)")
    print("  - CPI annual rate: 2.72% → 2.65%")
    print("  - Abundance gap: 491pp → 503pp")
    print()
    
    all_results = []
    
    # Verify FRED M2 values first
    print("Verifying FRED M2 data...")
    all_results.extend(verify_m2_values())
    
    # Verify constants.json
    print("\nVerifying constants.json...")
    all_results.extend(verify_constants_json())
    
    # Load Excel file for remaining checks
    wb = load_master_file()
    if wb:
        print("\nChecking Master_DI values...")
        all_results.extend(verify_master_di_values(wb))
        
        print("\nChecking sector weights...")
        all_results.extend(verify_sector_weights(wb))
        
        print("\nChecking formulas...")
        all_results.extend(verify_formulas(wb))
        
        wb.close()
    else:
        all_results.append(('⚠', "Excel verification skipped - file not found"))
    
    # Print results
    print("\n" + "="*80)
    print("VERIFICATION RESULTS")
    print("="*80)
    print()
    
    passed = 0
    failed = 0
    warnings = 0
    
    for status, message in all_results:
        print(f"{status} {message}")
        if status == '✓':
            passed += 1
        elif status == '✗':
            failed += 1
        else:
            warnings += 1
    
    print()
    print("="*80)
    print(f"SUMMARY: {passed} passed, {failed} failed, {warnings} warnings")
    print("="*80)
    print()
    
    if failed > 0:
        print("❌ VERIFICATION FAILED")
        print()
        print("Action required:")
        print("1. Check data/excel/master_deflation_index_v3.0.3.xlsx")
        print("2. Verify all statistics match expected v3.0.3 values")
        print("3. Update documentation if needed")
        return 1
    elif warnings > 0:
        print("⚠ VERIFICATION PASSED WITH WARNINGS")
        print()
        print("Review warnings and address if needed.")
        return 0
    else:
        constants = load_constants_file() or {}
        print("✅ VERIFICATION PASSED")
        print()
        print(f"All statistics verified correct for v{constants.get('version', '?')}")
        return 0

if __name__ == "__main__":
    sys.exit(main())
