// Deflation Index data — composite series v4.1.0 (generated from data/v4/draft_output.json); site release v4.2.0
// Available on window.DI. Versions also on window.DI_SITE_VERSION / window.DI_SERIES_VERSION.

window.DI_SITE_VERSION = '4.2.0';
window.DI_SERIES_VERSION = '4.1.0';

window.DI = (function(){
  // 1990–2025 inclusive (36 years). v4.0.0: all four sectors
  // are single-metric series from published sources, aggregated with weighted
  // GEOMETRIC means. Late-start sectors hold at 100 before their first
  // datapoint (comms 1998, energy 2010, transportation 2010). Every anchor's
  // verification status is public in data/v4/*.csv; the arithmetic variant is
  // published as a sensitivity in data/v4/draft_output.json.
  const years = Array.from({length: 36}, (_, i) => 1990 + i);
  const dataEndMeasured = 2025; // all sectors measured through 2025
  const dataEndEarly = 2025;

  // Rebased to 1990=100 (v4 geometric master)
  const di = [100.0,88.1214,77.6539,66.5639,57.0577,51.6024,42.0178,34.2135,24.9967,17.0674,11.6535,8.80154,6.64756,5.28516,4.20198,3.56578,3.02871,2.33064,1.77656,1.44501,1.2254,0.932246,0.709226,0.545551,0.410865,0.319191,0.264677,0.229156,0.198212,0.15515,0.121443,0.108664,0.09723,0.091424,0.085733,0.082083];  // v4.0.0: weighted geometric mean of v4 sector series (data/v4/draft_output.json)
  // M2: FRED M2SL annual averages, 1990 = 100 (re-pulled 2026-12-07)
  const m2 = [100.0,103.72,105.66,106.75,108.11,110.35,115.73,121.83,130.55,140.22,148.72,161.66,173.74,185.84,194.71,203.0,213.67,226.81,242.2,261.72,268.31,288.08,312.64,333.7,354.24,374.73,400.11,422.74,438.88,461.29,549.21,637.64,669.99,647.1,655.11,680.8];
  // CPI-U: BLS CUUR0000SA0 annual averages (not seasonally adjusted), 1990 = 100; 1990 = 130.7, 2025 = 321.943 (BLS computed 2025 without October). Re-pulled from api.bls.gov 2026-12-07.
  const cpi = [100.0,104.21,107.35,110.56,113.39,116.6,120.05,122.8,124.71,127.47,131.75,135.5,137.64,140.78,144.53,149.43,154.25,158.64,164.73,164.14,166.84,172.1,175.66,178.24,181.13,181.34,183.63,187.54,192.12,195.61,198.02,207.32,223.91,233.13,240.01,246.32];

  // Per-sector indices, 1990=100. 2025 values are early-read where available.
  const computing = [100.0,65.0528,42.3187,25.0596,14.8394,10.5443,5.24321,2.6072,0.896759,0.308444,0.10609,0.0664555,0.041628,0.0262686,0.0165763,0.0119999,0.00871424,0.00632823,0.00444993,0.00312914,0.00253559,0.0018953,0.0014167,0.00115146,0.00087094,0.00073212,0.00062403,0.00061598,0.00060606,0.0004246,0.00029747,0.00026626,0.00023833,0.00021618,0.00020186,0.00018849];  // v4.0.0: geometric blend compute/storage/memory 60/30/10 (data/v4)
  const communications = [100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,75.0,56.25,30.6186,16.6667,11.1803,7.5,5.59017,4.16667,2.04124,1.0,0.645497,0.416667,0.285044,0.195,0.125915,0.0813051,0.0525,0.0397586,0.0301094,0.0228021,0.0172682,0.0130773,0.00990352,0.0075,0.00689731,0.00634305,0.00583333];  // v4.0.0: wholesale IP transit, series starts 1998 (data/v4/comms_transit.csv)
  const energy = [100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,81.1608,65.8708,53.4613,43.3896,35.2153,30.5744,26.545,23.0467,20.0094,17.3724,16.5632,15.7917,15.0561,15.5266,15.9247];  // v4.0.0: IRENA utility PV LCOE, 2025 vintage converted to nominal, starts 2010 (data/v4/energy_solar.csv)
  const transportation = [100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,81.0404,65.6754,53.2236,43.1326,34.9548,28.9413,23.9623,19.8399,16.4267,13.6007,13.6666,13.7328,13.7993,11.4167,10.7217];  // v4.0.0: BNEF pack survey (nominal as published), starts 2010 (data/v4/transportation_battery.csv)

  const sectors = [
    {id:'computing', name:'Computing', icon:'chip', weight:0.2941, metric:'compute · storage · memory',
     metricLong:'Geometric blend: processing ($/GFLOPS, 60%; Linpack records to 2007, chain-linked to GPU peak FP32 after), disk ($/GB, 30%), RAM ($/GB, 10%)',
     drop:-99.99981, annualRate:-31.4, data:computing,
     raw1990:'~$963k/GFLOPS (Linpack) · $9,000/GB disk', raw2025:'$0.018/GFLOPS (GPU peak FP32) · $0.010/GB disk',
     buysPer100: {then: '0.0001 GFLOPS (Linpack)', now: '5,600 GFLOPS of GPU peak FP32 (5.6 TFLOPS)'},
     tangible:{then:'A GFLOP of compute cost roughly a million dollars. A gigabyte of disk: $9,000.', now:'A penny buys the GFLOP; the gigabyte costs one cent.'},
     narrative:'Moore\'s Law, then commodity clusters, then GPUs. On one consistent, chain-linked measure, a dollar buys about 530,000 times more computing than in 1990 (reasonable alternatives give 310,000 to 1.4 million; see Known limits). Two honest wrinkles: GPU price-performance has barely moved since 2020 (RTX 3070 to RTX 5070 at launch prices), and memory and storage prices turned up in late 2025 on AI datacenter demand.',
     sources:['Cost-of-computing record (to 2007)','NVIDIA GeForce launch specs (2007–2025)','Komorowski / Backblaze','McCallum']},

    {id:'communications', name:'Communications', icon:'wave', weight:0.2353, metric:'$/Mbps·mo transit',
     metricLong:'Wholesale IP transit, per Mbps per month (the input layer, not your broadband bill)',
     drop:-99.994, annualRate:-30.31, data:communications, dataStart:1998,
     raw1990:'—', raw2025:'$0.07/Mbps·mo (≈$0.0005/GB)',
     buysPer100: {then:'≈11 GB moved (1998)', now:'≈186 TB moved'},
     tangible:{then:'Moving a month of traffic at 1 Mbps cost $1,200 in 1998.', now:'Seven cents.'},
     narrative:'The market price of reaching the entire internet, surveyed since 1998. A seventeen-thousand-fold decline — and a market that did not exist in 1990, so the series honestly starts when it did.',
     sources:['DrPeering (Norton)','TeleGeography']},

    {id:'energy', name:'Energy', icon:'sun', weight:0.2941, metric:'$/kWh solar LCOE',
     metricLong:'Utility-scale solar PV, global weighted-average levelized cost (IRENA)',
     drop:-84.1, annualRate:-11.5, data:energy, dataStart:2010,
     raw1990:'—', raw2025:'$0.044/kWh',
     buysPer100:{then:'360 kWh of solar (2010)', now:'2,270 kWh of solar'},
     tangible:{then:'A solar kilowatt-hour cost 28 cents in 2010 (in 2010 dollars).', now:'4.4 cents — and the decline has plateaued.'},
     narrative:'IRENA measures an 89% real-terms decline since 2010; in nominal dollars — the basis every sector here uses — it is 84%. And honestly: the curve has flattened. IRENA has utility solar flat at $44/MWh in 2024 and 2025 in real terms, which reads as a slight rise in nominal dollars. We report the plateau too.',
     sources:['IRENA']},

    {id:'transportation', name:'Transportation', icon:'battery', weight:0.1765, metric:'$/kWh Li-ion pack',
     metricLong:'Lithium-ion battery pack cost, volume-weighted average (BloombergNEF survey)',
     drop:-89.3, annualRate:-13.83, data:transportation, dataStart:2010,
     raw1990:'—', raw2025:'$108/kWh',
     buysPer100:{then:'0.099 kWh (2010)', now:'0.93 kWh'},
     tangible:{then:'A battery pack cost about $1,007/kWh in 2010 (2010 dollars).', now:'$108 — roughly a nine-fold drop in fifteen years.'},
     narrative:'The battery is the car. Packs plateaued near $140 from 2020 to 2023, then resumed falling: $115 in 2024, $108 in 2025 ($99 BEV-specific). Below $100, EVs undercut gas cars on sticker price for good.',
     sources:['BloombergNEF','IEA']}
  ];

  // Computing multiple on the chain-linked series, and the range across
  // reasonable alternatives (docs/methodology/COMPUTING_CHAIN_LINK.md)
  const computingMultiple = { value: 530000, low: 310000, high: 1400000,
    text: 'about 530,000×', range: '310,000–1.4 million' };

  const headline = {
    // v4.0.0 — geometric master (see data/v4/draft_output.json)
    di_cumulative_pct: -99.914,       // 2024, 1990 base
    di_annual_pct: -18.37,
    di_2024: 0.0857,
    di_2025_early: 0.0821,            // key name kept for compatibility; 2025 is measured
    di_2025_cumulative_pct: -99.92,
    m2_cumulative_pct: 555.11,
    m2_annual_pct: 5.63,
    m2_2024: 655.11,
    m2_2024_trillions: 21.11,
    m2_2025: 680.8,
    m2_2025_cumulative_pct: 580.8,
    m2_2025_trillions: 21.94,
    cpi_cumulative_pct: 140.01,
    cpi_annual_pct: 2.61,
    cpi_2025: 246.32,
    cpi_2025_cumulative_pct: 146.32,
    // The abundance gap (one definition): cpi_2025 / di_2025, i.e. what $100 of 1990
    // consumer goods costs today over what $100 of 1990 technology costs today.
    abundance_gap_ratio_2025: 3001,
    // DEPRECATED (kept for backward compatibility; not the abundance gap):
    gap_annual_pp: 24.0,              // |di_annual| + m2_annual
    abundance_gap_pp: 515,            // 2024: |di| + m2 - cpi
    abundance_gap_2025_pp: 534        // 2025: |di| + m2 - cpi
  };

  const early2025 = {
    status: 'v4_0_0',
    retrieved: '2026-07-13',
    m2_dec2025_trillions: 22.39,
    m2_yoy: 3.92,
    cpi_yoy: 2.63,
    battery_pack: 108,
    bev_pack: 99,
    stationary: 70,
    ai_compute_yoy: -37,
    ai_doubling_years: 2.2,
    measured: ['M2 (FRED)','CPI (BLS)','Battery pack (BNEF 2025)','Solar LCOE (IRENA 2025)','IP transit (TeleGeography 2025)','Compute/storage (published record)'],
    pending: ['Primary-document verification ledger (data/v4/*.csv)','Memory 2025 basis reconciliation (McCallum)','Direct 1990 compute datapoint (Nordhaus)']
  };

  const timeline = [
    {year:1990, title:'The baseline', text:'A GFLOP of compute costs roughly a million dollars; a gigabyte of disk, $9,000. Solar power is a novelty for calculators and satellites. Everything in the basket starts at 100.'},
    {year:2000, title:'Computing bends the curve', text:"The dot-com boom wires the world. A commodity cluster delivers a GFLOPS for $640. A gigabyte of disk: $10. Wholesale internet transit, first surveyed in 1998 at $1,200/Mbps, is already at $675."},
    {year:2010, title:'Measurement broadens', text:'IRENA starts tracking solar ($0.28/kWh in 2010 dollars). BloombergNEF\'s battery price series begins (about $1,007/kWh per pack in 2010 dollars). Two more sectors become measurable.'},
    {year:2020, title:'The stress test', text:'Pandemic supply shocks hit every sector at once. Battery packs stall near $137 for three years; solar\'s decline flattens. The curve bends — then resumes: packs fall to $115 by 2024.'},
    {year:2025, title:'Where the line ends up', text:'Thirty-five years on, the index reads 0.082: the technology basket costs about 8.2 cents on a 1990 hundred-dollar bill — roughly 18% cheaper every year, for thirty-five years.'},
    {year:2026, title:'The curve meets resistance', text:'For the first time in the record, parts of the curve turn up: AI demand pushes memory and storage prices higher, and solar\'s decline has flattened. Batteries keep falling — packs under $100/kWh. Whether technology deflation continues is now a live question. The index is measured through 2025; the 2026 point is added when its source series publish. Meanwhile AI inference became the fastest cost curve yet measured: about 13× cheaper per year for the same benchmark score (Epoch AI), tracked here as a companion series.'}
  ];

  // The $100 test — what a constant $100 bought then vs now (then = each series' first measured year)
  const dollarTest = [
    { id:'data', label:'Internet transit', unit:'GB moved', baseYear:1998, then:10.8, now:185700,
      thenText:'11 GB — a CD-ROM and change', nowText:'186 terabytes — the input layer got 17,000× cheaper' },
    { id:'compute', label:'Computing power', unit:'GFLOPS (Linpack-equivalent)', baseYear:1990, then:0.000104, now:68.6,
      thenText:'A ten-thousandth of a GFLOPS — spreadsheet territory', nowText:'About 660,000× more processing on one chain-linked measure' },
    { id:'solar', label:'Solar electricity', unit:'kWh', baseYear:2010, then:360, now:2270,
      thenText:'360 kWh — a fridge for most of a year', nowText:'2,270 kWh — most of a small home\'s year' },
    { id:'battery', label:'Battery capacity', unit:'kWh', baseYear:2010, then:0.086, now:0.93,
      thenText:'86 watt-hours — phone battery', nowText:'930 watt-hours — power tool or small e-bike' },
  ];


  return { years, di, m2, cpi, sectors, headline, computingMultiple, early2025, timeline, dollarTest, dataEndMeasured, dataEndEarly };
})();

// Shared formatters. Percentages near ±100 keep enough decimals that they
// never round to ±100% unless the value is actually ±100.
window.DI.formatPercent = function formatPercent(v, plus) {
  if (plus === undefined) plus = true;
  if (!Number.isFinite(v)) return '';
  const sign = v > 0 && plus ? '+' : (v < 0 ? '\u2212' : '');
  const abs = Math.abs(v);
  let decimals;
  if (abs >= 99.5 && abs < 100) {
    decimals = 2;
    while (decimals < 6 && Number(abs.toFixed(decimals)) >= 100) decimals++;
  } else if (abs < 10) {
    decimals = 1;
  } else if (Math.abs(abs - Math.round(abs)) < 0.05) {
    decimals = 0;
  } else {
    decimals = 1;
  }
  let body = abs.toFixed(decimals);
  if (decimals > 1) body = body.replace(/0+$/, '').replace(/\.$/, '');
  return sign + body + '%';
};
window.DI.formatCompact = function formatCompact(n) {
  const sign = n < 0 ? '\u2212' : '';
  const abs = Math.abs(n);
  let body;
  if (abs >= 1e9) body = (abs/1e9).toFixed(1).replace(/\.0$/,'') + 'B';
  else if (abs >= 1e6) body = (abs/1e6).toFixed(1).replace(/\.0$/,'') + 'M';
  else if (abs >= 1e3) body = (abs/1e3).toFixed(1).replace(/\.0$/,'') + 'k';
  else if (abs >= 1) body = abs.toFixed(0);
  else if (abs >= 0.01) body = abs.toFixed(2);
  else body = abs.toExponential(1);
  return sign + body;
};
