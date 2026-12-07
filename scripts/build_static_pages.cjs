#!/usr/bin/env node
/**
 * Build every static page of the site.
 *
 * The home page, sector pages, method page and AI companion page are plain
 * HTML with server-rendered SVG charts: crawlable, fast, no runtime data
 * loading. The interactive React app lives at /explore.html.
 *
 * Single source of truth: everything numeric comes from src/data.js
 * (window.DI) and the processed Epoch AI CSVs in data/companion/. If either
 * changes, `npm run build` regenerates every page in sync.
 *
 * Output (committed, same policy as dist/):
 *   index.html                   — home: the abundance gap in charts (scripts/site_kit.cjs)
 *   share/cards/<id>.html        — 1200×630 share cards; PNGs via scripts/render_share_cards.sh
 *   sectors/index.html           — sector index
 *   sectors/<id>.html            — per-sector page: chart, table, sources
 *   method.html                  — formula, weights, sources, audit note
 *   ai-price-of-capability.html  — companion series (Epoch AI data; NOT in the composite)
 *
 * Run:  node scripts/build_static_pages.cjs   (chained into `npm run build`)
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ORIGIN = 'https://deflationindex.com';
const TODAY = new Date().toISOString().slice(0, 10);

// Load window.DI from src/data.js (classic script that assigns to window)
const window = {};
new Function('window', fs.readFileSync(path.join(ROOT, 'src/data.js'), 'utf8'))(window);
const DI = window.DI;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// v4 anchor-ledger CSVs per sector (for Dataset JSON-LD distributions)
const SECTOR_CSVS = {
  computing: ['computing_power.csv', 'storage.csv', 'memory.csv'],
  communications: ['comms_transit.csv'],
  energy: ['energy_solar.csv'],
  transportation: ['transportation_battery.csv'],
};

// Query-facing titles per sector
const SECTOR_TITLES = {
  computing: 'Computing costs, 1990–2025: $/GFLOPS, disk and memory',
  communications: 'Internet transit prices, 1998–2025: $/Mbps per month',
  energy: 'Solar electricity costs, 2010–2025: LCOE per kWh',
  transportation: 'Lithium-ion battery pack prices, 2010–2025: $/kWh',
};

// ---------------------------------------------------------------------------
// Shared page chrome — paper palette + type, mirrored from src/abundance-v2.jsx
// ---------------------------------------------------------------------------
const KIT = require('./site_kit.cjs');
const { shell } = KIT;
// The shared site footer is rendered by shell(); siteFooter() is kept as a no-op hook.
function siteFooter() { return ''; }

// ---------------------------------------------------------------------------
// Static SVG chart: sector series vs CPI, 1990=100, log scale
// ---------------------------------------------------------------------------
function sectorChartSVG(s) {
  const W = 720, H = 340, m = { t: 20, r: 18, b: 40, l: 58 };
  const years = DI.years, cpi = DI.cpi;
  const start = s.dataStart || 1990;
  const startIdx = years.indexOf(start);
  const vals = s.data.slice(startIdx);
  const lo = Math.floor(Math.log10(Math.min(...vals)));
  const hi = Math.ceil(Math.log10(Math.max(...cpi)));
  const x = (yr) => m.l + (yr - 1990) / (2025 - 1990) * (W - m.l - m.r);
  const y = (v) => m.t + (hi - Math.log10(v)) / (hi - lo) * (H - m.t - m.b);
  const fmtTick = (n) => n >= 0 ? (10 ** n).toLocaleString('en-US') : (n >= -3 ? (10 ** n).toString() : `1e${n}`);

  const decades = [];
  const step = (hi - lo) > 6 ? 2 : 1;
  for (let n = hi; n >= lo; n -= step) decades.push(n);

  const grid = decades.map(n =>
    `<line x1="${m.l}" y1="${y(10 ** n).toFixed(1)}" x2="${W - m.r}" y2="${y(10 ** n).toFixed(1)}" stroke="#E8E8E5" stroke-width="1"/>` +
    `<text x="${m.l - 8}" y="${(y(10 ** n) + 3).toFixed(1)}" text-anchor="end" font-family="Space Mono, monospace" font-size="10" fill="#9A9A98">${fmtTick(n)}</text>`
  ).join('\n    ');

  const xTicks = [1990, 2000, 2010, 2020, 2025].map(yr =>
    `<text x="${x(yr).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-family="Space Mono, monospace" font-size="10" fill="#9A9A98">${yr}</text>`
  ).join('\n    ');

  const line = (arr, fromIdx, color, width) => {
    const pts = arr.map((v, i) => i < fromIdx ? null : `${x(years[i]).toFixed(1)},${y(v).toFixed(1)}`).filter(Boolean).join(' ');
    return `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  };

  const dropTxt = `${s.drop}%`;
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img"
     aria-label="Log-scale line chart, ${start} to 2025, both series indexed to 100 in 1990: ${esc(s.name)} (${esc(s.metric)}) falls ${dropTxt} while CPI rises to 250.">
    <rect width="${W}" height="${H}" fill="#FFFFFF"/>
    ${grid}
    ${xTicks}
    ${line(cpi, 0, '#6A6A68', 2)}
    ${line(s.data, startIdx, '#2F5F7A', 2.5)}
    <g font-family="Space Grotesk, sans-serif" font-size="12">
      <rect x="${m.l + 10}" y="${m.t + 6}" width="12" height="3" fill="#2F5F7A"/><text x="${m.l + 28}" y="${m.t + 11}" fill="#1A1A1A">${esc(s.name)} (${esc(s.metric)})</text>
      <rect x="${m.l + 10}" y="${m.t + 26}" width="12" height="3" fill="#6A6A68"/><text x="${m.l + 28}" y="${m.t + 31}" fill="#1A1A1A">CPI-U</text>
    </g>
  </svg>`;
}

function fmtIdx(v) {
  if (v >= 100) return v.toFixed(1);
  if (v >= 1) return v.toFixed(2);
  return v.toPrecision(3);
}

function sectorTable(s) {
  const start = s.dataStart || 1990;
  const rows = DI.years.map((yr, i) => {
    const val = yr < start ? '—' : fmtIdx(s.data[i]);
    return `      <tr><td>${yr}</td><td>${val}</td><td>${DI.cpi[i].toFixed(1)}</td></tr>`;
  }).join('\n');
  return `    <table class="di">
      <caption>${esc(s.name)} index vs CPI, 1990 = 100 (series starts ${start})</caption>
      <thead><tr><th>Year</th><th>${esc(s.name)}</th><th>CPI-U</th></tr></thead>
      <tbody>
${rows}
      </tbody>
    </table>`;
}

// ---------------------------------------------------------------------------
// Builders
// ---------------------------------------------------------------------------
function buildSector(s) {
  const start = s.dataStart || 1990;
  const url = `${ORIGIN}/sectors/${s.id}.html`;
  const title = SECTOR_TITLES[s.id] || `${s.name}, ${start}–2025`;
  const description = `${s.tangible.then} ${s.tangible.now}`.slice(0, 300);
  const csvs = (SECTOR_CSVS[s.id] || []).map(f => ({
    '@type': 'DataDownload', encodingFormat: 'text/csv',
    contentUrl: `https://raw.githubusercontent.com/deflation-index/deflation-index/main/data/v4/${f}`,
  }));
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'Dataset',
    name: `${s.name} — The Deflation Index`,
    description: `${s.metricLong}. Indexed to 1990=100, measured ${start}–2025. ${s.narrative}`,
    url, license: 'https://creativecommons.org/licenses/by/4.0/',
    temporalCoverage: `${start}/2025`, isAccessibleForFree: true,
    creator: { '@type': 'Organization', name: 'The Deflation Index', url: ORIGIN },
    isPartOf: { '@type': 'Dataset', name: 'The Deflation Index', url: ORIGIN },
    distribution: csvs,
  };
  const body = `  <article>
    <div class="kickrow"><span class="kicker">Sector · ${(s.weight * 100).toFixed(1)}% of the index</span><span class="mins"><a href="/explore.html#/sectors/${s.id}">Interactive version</a></span></div>
    <h1>${esc(s.name)}.</h1>
    <p class="dek">${esc(s.metricLong)}.</p>
    <div class="stats">
      <div class="stat"><div class="n">${s.drop}%</div><div class="l">since ${start}</div></div>
      <div class="stat"><div class="n">${s.annualRate}%/yr</div><div class="l">annual rate</div></div>
      <div class="stat"><div class="n">$100</div><div class="l">buys: ${esc(s.buysPer100.now)}</div></div>
    </div>
    <div class="di-prose">
      <p><strong>Then:</strong> ${esc(s.tangible.then)}</p>
      <p><strong>Now:</strong> ${esc(s.tangible.now)}</p>
      <p>${esc(s.narrative)}</p>
    </div>
    <figure>
      ${KIT.pair(KIT.sectorChart(DI, s, { size: 'wide' }), KIT.sectorChart(DI, s, { size: 'narrow' }))}
      <figcaption>Green: ${esc(s.name.toLowerCase())} cost (${esc(s.metric)}). Dashed: consumer prices (CPI-U). ${start} = 100.</figcaption>
    </figure>
    <details class="more"><summary>The series, year by year</summary><div class="body tablewrap">
${sectorTable(s)}
    </div></details>
    <h2>Sources</h2>
    <div class="di-prose">
      <p>${s.sources.map(esc).join(' · ')}. Every datapoint's provenance and verification status is public in the <a href="https://github.com/deflation-index/deflation-index/tree/main/data/v4">anchor ledger on GitHub</a>.</p>
    </div>
  </article>
${siteFooter([
    ...DI.sectors.filter(o => o.id !== s.id).map(o => `      <li><a href="/sectors/${o.id}.html">${esc(o.name)}: ${o.drop}% since ${o.dataStart || 1990}</a></li>`),
    `      <li><a href="/method.html">How the index is built</a></li>`,
  ])}`;
  fs.writeFileSync(path.join(ROOT, 'sectors', s.id + '.html'),
    shell({ title: `${title} — The Deflation Index`, description, canonical: url, jsonld, body, wide: true, active: 'sectors', ogImage: `${ORIGIN}/share/${s.id}.png` }));
  console.log(`built sectors/${s.id}.html`);
}

function buildSectorsIndex() {
  const url = `${ORIGIN}/sectors/`;
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'CollectionPage',
    name: 'The four sectors — The Deflation Index', url,
    description: 'Computing, communications, energy, transportation: the four technology-cost series behind the Deflation Index, each a single sourced metric.',
    isPartOf: { '@type': 'WebSite', name: 'The Deflation Index', url: ORIGIN },
  };
  const cards = DI.sectors.map(s => `    <li><a href="/sectors/${s.id}.html">
      <div class="name">${esc(s.name)}</div>
      <div class="drop">${String(s.drop).replace('-', '−')}%</div>
      <div class="since">since ${s.dataStart || 1990}</div>
      <div class="meta">${esc(s.metric)} · ${(s.weight * 100).toFixed(1)}% of the index</div>
    </a></li>`).join('\n');
  const body = `  <article>
    <div class="kickrow"><span class="kicker">Sectors</span><span class="mins"><a href="/explore.html#/sectors">Interactive version</a></span></div>
    <h1>Four sectors. One curve each.</h1>
    <p class="dek">The index averages four technology costs. Each starts when reliable measurement starts.</p>
    <ul class="cardlist">
${cards}
    </ul>
  </article>
${siteFooter([`      <li><a href="/method.html">How the index is built</a></li>`])}`;
  fs.writeFileSync(path.join(ROOT, 'sectors', 'index.html'),
    shell({ title: 'The four sectors — The Deflation Index', description: 'Computing, communications, energy, transportation: the four technology-cost series behind the Deflation Index.', canonical: url, jsonld, body, active: 'sectors' }));
  console.log('built sectors/index.html');
}

function buildMethod() {
  const url = `${ORIGIN}/method.html`;
  const H = DI.headline;
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'WebPage',
    name: 'How the Deflation Index is built', url,
    description: 'A weighted geometric mean of four technology-cost series, 1990–2025, indexed to 1990=100 with CPI as reference. Formula, weights, sources, and the v4.0 audit.',
    isPartOf: { '@type': 'WebSite', name: 'The Deflation Index', url: ORIGIN },
  };
  const weightRows = DI.sectors.map(s =>
    `      <tr><td><a href="/sectors/${s.id}.html">${esc(s.name)}</a></td><td>${esc(s.metric)}</td><td>${(s.weight * 100).toFixed(2)}%</td><td>${s.dataStart || 1990}</td><td>${s.sources.map(esc).join(', ')}</td></tr>`
  ).join('\n');
  const NODF = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/v4/sensitivity_no_df.json'), 'utf8'));
  const DRAFT = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/v4/draft_output.json'), 'utf8'));
  const body = `  <article>
    <div class="kickrow"><span class="kicker">Method · v${KIT.VERSION}</span><span class="mins"><a href="/explore.html#/method">Interactive version</a></span></div>
    <h1>How it's built.</h1>
    <p class="dek">The Deflation Index measures cost per unit of capability: what a dollar buys in compute, bandwidth, kilowatt-hours, and stored energy. It is not a cost-of-living measure. It is a weighted geometric mean of four technology-cost series, indexed to 1990 = 100. CPI is the reference line.</p>
    <div class="di-prose">
      <h2>The formula</h2>
      <p class="take">The index is a weighted <strong>geometric</strong> mean.</p>
      <details class="more"><summary>The formula in detail</summary><div class="body di-prose">
      <p>DI<sub>t</sub> = ∏ S<sub>i,t</sub><sup>w<sub>i</sub></sup>. Each S<sub>i,t</sub> is a sector cost series indexed to 100 at its 1990 base, and each w<sub>i</sub> is its weight. It is geometric, not arithmetic, because the series span orders of magnitude. An arithmetic average quietly becomes a chart of its slowest component. Late-start sectors hold at 100 until their first measured year. The arithmetic variant is published alongside as a sensitivity.</p>
      </div></details>
      <h2>The four series</h2>
    </div>
    <table class="di">
      <caption>Sectors, weights, and sources (v${KIT.VERSION})</caption>
      <thead><tr><th>Sector</th><th>Metric</th><th>Weight</th><th>Starts</th><th>Sources</th></tr></thead>
      <tbody>
${weightRows}
      </tbody>
    </table>
    <div class="di-prose">
      <p class="take">The weights balance GDP contribution, enabling effect, and deflationary force.</p>
      <details class="more"><summary>A circularity in the weighting</summary><div class="body di-prose">
      <p>That third factor makes the index partly weighted by the thing it measures. We disclose and size that circularity in <a href="https://github.com/deflation-index/deflation-index/blob/main/docs/methodology/WEIGHT_JUSTIFICATION.md#a-circularity-in-the-weighting">the weighting doc</a>. Removing the factor entirely leaves the composite at ${NODF.headline.no_df_cumulative_pct_2025.toFixed(2).replace('-', '−')}% (published: ${NODF.headline.published_cumulative_pct_2025.toFixed(2).replace('-', '−')}%). Averaging arithmetically instead of geometrically gives ${(DRAFT.master_arithmetic_sensitivity['2025'] - 100).toFixed(1).replace('-', '−')}%. Both are in the data.</p>
      </div></details>
      <h2 id="abundance-gap" style="scroll-margin-top:6rem">The abundance gap</h2>
      <p class="take">One number: what $100 of 1990 consumer goods costs today divided by what $100 of 1990 technology costs today.</p>
      <div class="bars gapbars" role="img" aria-label="Bar comparison, 2025: $${DI.cpi[DI.cpi.length - 1].toFixed(2)} (CPI-U) against ${(DI.di[DI.di.length - 1] * 100).toFixed(1)}¢ (the Deflation Index), about ${Number((DI.cpi[DI.cpi.length - 1] / DI.di[DI.di.length - 1]).toPrecision(2)).toLocaleString('en-US')}×.">
        <div class="bar"><div class="lab"><span>Everyday goods (CPI-U)</span><span class="v" style="color:var(--price)">$${DI.cpi[DI.cpi.length - 1].toFixed(2)}</span></div>
          <div class="track"><div class="fill" style="width:100%;background:var(--price)"></div></div></div>
        <div class="bar"><div class="lab"><span>Technology (Deflation Index)</span><span class="v" style="color:var(--tech)">${(DI.di[DI.di.length - 1] * 100).toFixed(1)}¢</span></div>
          <div class="track"><div class="fill" style="width:${Math.max(0.6, DI.di[DI.di.length - 1] / DI.cpi[DI.cpi.length - 1] * 100).toFixed(2)}%;background:var(--tech)"></div></div>
          <div class="note">Abundance gap: about ${Number((DI.cpi[DI.cpi.length - 1] / DI.di[DI.di.length - 1]).toPrecision(2)).toLocaleString('en-US')}×.</div></div>
      </div>
      <p>In 2025 that is $${DI.cpi[DI.cpi.length - 1].toFixed(2)} (CPI-U) against ${(DI.di[DI.di.length - 1] * 100).toFixed(1)}¢ (the Deflation Index), about ${Number((DI.cpi[DI.cpi.length - 1] / DI.di[DI.di.length - 1]).toPrecision(2)).toLocaleString('en-US')}×. It is published per year as <code>abundance_gap_ratio</code> in <a href="/data/master_index.json">master_index.json</a>. Older percentage-point versions in the JSON are marked deprecated.</p>
      <h2>The line, and its reference</h2>
      <p class="take">The index is drawn against <strong>CPI-U</strong> (BLS series CUUR0000SA0, annual averages), indexed to 1990 = 100, so a nominal-dollar series has its context.</p>
      <p>Through 2025: technology ${String(H.di_2025_cumulative_pct).replace('-', '−')}%, CPI +${Math.round(H.cpi_2025_cumulative_pct)}%.</p>
      <details class="more"><summary>M2, the money supply</summary><div class="body di-prose">
      <p><strong>M2</strong> (FRED, M2SL) is published in the data for anyone who wants the monetary comparison and kept out of the headline.</p>
      </div></details>
      <h2>The v4.0 correction</h2>
      <p class="take">In 2026 we audited our own index and found the headline was too small.</p>
      <details class="more"><summary>What the audit found and changed</summary><div class="body di-prose">
      <p>Arithmetic averaging muted the fastest series, some early anchors were back-extrapolations rather than measurements, and some labels didn't match their series.</p>
      <p>v4.0 rebuilt the index on three rules. Every series is the single metric its label claims. Every datapoint traces to a published source. Every series starts when defensible measurement starts.</p>
      <p>The audit memo is in <a href="https://github.com/deflation-index/deflation-index/tree/main/docs/methodology">the repository</a>, next to the data it criticizes.</p>
      </div></details>
      <h2>Known limits</h2>
      <ul class="limits">
        <li><details class="more"><summary><strong>Annual values are interpolated.</strong></summary><div class="body di-prose"><p>Each series is measured at anchor years (6 to 13 per series) and log-linearly interpolated between them. The anchors and their sources are in <a href="https://github.com/deflation-index/deflation-index/tree/main/data/v4">data/v4</a>.</p></div></details></li>
        <li id="limits-computing"><details class="more"><summary><strong>Computing is chain-linked, not one measure end to end.</strong></summary>
          <div class="body di-prose"><p>No free, consistent price-performance series covers 1990–2025. Processing cost uses the record-low Linpack cost of complete systems up to 2007 (1990 is interpolated between 1984 and 1997). From 2007 it uses the launch price per peak single-precision (FP32) GFLOPS of NVIDIA's mid-range GeForce card (8800 GT in 2007 to RTX 5070 in 2025). The two are joined in a single year, 2007, so only changes within each measure count: about 20,000× from 1990 to 2007 and 33× from 2007 to 2025. The computing sector comes out about 530,000× cheaper. Reasonable alternatives (a different 2007 card, AMD's RX 9070 XT for 2025, top-tier x80 cards, Epoch AI's average GPU trend, AI Impacts' frontier range) give 310,000× to 1.4 million×. That means a headline between −99.90% and −99.94%. Launch prices are list prices, not street prices (RTX 5070 cards sold above $549 for much of 2025); most come from Wikipedia's NVIDIA GPU list, each checked against an NVIDIA release or launch review. Any error in the 2007 join carries into every later year. Details and sources: <a href="https://github.com/deflation-index/deflation-index/blob/main/docs/methodology/COMPUTING_CHAIN_LINK.md">the computing note</a>.</p></div></details>
          <ol class="chain" aria-label="Chain-link steps">
            <li><div class="n">about 20,000×</div><div class="l">Processing cost,<br>1990–2007</div></li>
            <li><div class="n">33×</div><div class="l">Processing cost,<br>2007–2025 (NVIDIA GeForce cards)</div></li>
            <li class="res"><div class="n">about 530,000×</div><div class="l">Computing sector,<br>1990–2025 (processing, storage, memory)</div></li>
          </ol></li>
        <li><details class="more"><summary><strong>Bandwidth splices two sources.</strong></summary><div class="body di-prose"><p>DrPeering's informal US survey (1998–2010) and TeleGeography's lowest 10 GigE price in the most competitive markets (2022–2025).</p></div></details></li>
        <li><details class="more"><summary><strong>Nominal dollars throughout.</strong></summary><div class="body di-prose"><p>Where a source publishes real (inflation-adjusted) prices, as IRENA and BloombergNEF do, we convert to nominal with CPI-U annual averages. In real terms, IRENA reports solar −89% and BloombergNEF reports battery packs −93% since 2010.</p></div></details></li>
      </ul>
      <h2>Beside the index: AI</h2>
      <p>The cost of reaching a fixed AI benchmark score is charted as a <a href="/ai-price-of-capability.html">companion series</a> from Epoch AI's open data (CC BY 4.0). It is <strong>not</strong> part of the composite. The series is about three years long. It prices a test score rather than a physical unit of capability.</p>
      <h2>What it isn't</h2>
      <p>Not a counter-CPI, not a cost-of-living measure, not investment advice. It measures the technology input layer: raw units of capability. It deliberately excludes housing, healthcare, education, and everything else you actually spend most of your money on.</p>
    </div>
  </article>
${siteFooter([`      <li><a href="/sectors/">The four sectors</a></li>`])}`;
  fs.writeFileSync(path.join(ROOT, 'method.html'),
    shell({ title: "How the Deflation Index is built: formula, weights, sources — The Deflation Index", description: 'A weighted geometric mean of four technology-cost series, 1990–2025, indexed to 1990=100 with CPI as reference. Formula, weights, sources, and the v4.0 audit.', canonical: url, jsonld, body, wide: true, active: 'method' }));
  console.log('built method.html');
}


// ---------------------------------------------------------------------------
// Companion series: AI price of capability (Epoch AI). NOT part of the index.
// Reads the processed CSVs written by scripts/build_ai_companion.py.
// ---------------------------------------------------------------------------
function readCSV(rel) {
  const text = fs.readFileSync(path.join(ROOT, rel), 'utf8').trim();
  const parseLine = (line) => {
    const out = []; let cur = ''; let q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = ''; } else cur += c;
    }
    out.push(cur); return out;
  };
  const [head, ...lines] = text.split(/\r?\n/);
  const cols = parseLine(head);
  return lines.map(l => { const v = parseLine(l); return Object.fromEntries(cols.map((c, i) => [c, v[i]])); });
}

const AI_DIR = 'data/companion/ai-price-of-capability';
const AI_COLORS = { gpqa: '#0B6E4F', fm13: '#B4380C', aime: '#3E5C9A', chess: '#6B5B2E' };

function fmtUSD(v) {
  if (v >= 1) return '$' + v.toFixed(2);
  if (v >= 0.01) return '$' + v.toFixed(3);
  return '$' + v.toPrecision(2);
}
function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function aiChartSVG(records) {
  const W = 760, H = 380, m = { t: 20, r: 20, b: 40, l: 66 };
  const t = (iso) => Date.parse(iso + 'T00:00:00Z');
  const t0 = t('2023-10-01'), t1 = t('2026-10-01');
  const lo = -5, hi = 1; // $0.00001 .. $10 per question
  const x = (iso) => m.l + (t(iso) - t0) / (t1 - t0) * (W - m.l - m.r);
  const y = (v) => m.t + (hi - Math.log10(v)) / (hi - lo) * (H - m.t - m.b);
  const xEnd = x('2026-09-22'); // report publication date: records hold until then
  const tick = (n) => ({ 1: '$10', 0: '$1', '-1': '$0.10', '-2': '$0.01', '-3': '$0.001', '-4': '$0.0001', '-5': '$0.00001' })[n];
  let grid = '';
  for (let n = hi; n >= lo; n--) {
    grid += `<line x1="${m.l}" y1="${y(10 ** n).toFixed(1)}" x2="${W - m.r}" y2="${y(10 ** n).toFixed(1)}" stroke="#E8E8E5" stroke-width="1"/>\n    `;
    grid += `<text x="${m.l - 8}" y="${(y(10 ** n) + 3).toFixed(1)}" text-anchor="end" font-family="Space Mono, monospace" font-size="10" fill="#9A9A98">${tick(n)}</text>\n    `;
  }
  const xTicks = ['2024-01-01', '2025-01-01', '2026-01-01'].map(d =>
    `<text x="${x(d).toFixed(1)}" y="${H - 14}" text-anchor="middle" font-family="Space Mono, monospace" font-size="10" fill="#9A9A98">${d.slice(0, 4)}</text>`).join('\n    ');
  const traces = {};
  for (const r of records) (traces[r.benchmark_id + '|' + r.performance_level] ||= []).push(r);
  const lines = Object.entries(traces).map(([key, rs]) => {
    rs.sort((a, b) => a.record_date.localeCompare(b.record_date));
    const [bid, lvl] = key.split('|');
    const color = AI_COLORS[bid] || '#4A4A4A';
    let d = '';
    rs.forEach((r, i) => {
      const xi = x(r.record_date).toFixed(1), yi = y(+r.cost_usd_per_question).toFixed(1);
      d += i === 0 ? `M${xi},${yi}` : ` H${xi} V${yi}`;
    });
    d += ` H${xEnd.toFixed(1)}`;
    const dash = lvl === '0.25' ? ' stroke-dasharray="5 4"' : '';
    const dots = rs.map(r => `<circle cx="${x(r.record_date).toFixed(1)}" cy="${y(+r.cost_usd_per_question).toFixed(1)}" r="2.6" fill="${color}"><title>${esc(r.benchmark)} · ${Math.round(+lvl * 100)}% · ${esc(r.model)} · ${fmtDate(r.record_date)} · ${fmtUSD(+r.cost_usd_per_question)} per question</title></circle>`).join('');
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${lvl === '0.75' ? 2.4 : 1.6}"${dash} stroke-linejoin="round"/>${dots}`;
  }).join('\n    ');
  const legendItems = [['gpqa', 'GPQA Diamond'], ['fm13', 'FrontierMath 1–3'], ['aime', 'AIME (OTIS Mock)'], ['chess', 'Chess Puzzles']];
  const legend = legendItems.map(([id, name], i) =>
    `<rect x="${m.l + 16}" y="${m.t + 6 + i * 18}" width="14" height="3" fill="${AI_COLORS[id]}"/><text x="${m.l + 36}" y="${m.t + 11 + i * 18}" fill="#1A1A1A">${name}</text>`).join('') +
    `<text x="${m.l + 16}" y="${m.t + 11 + 4 * 18}" fill="#4A4A4A">solid 75% · dashed 25%</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img"
     aria-label="Log-scale step chart, November 2023 to September 2026: the cheapest cost per question to reach 25% and 75% performance on four AI benchmarks. Every trace falls by roughly one to three orders of magnitude.">
    <rect width="${W}" height="${H}" fill="#FFFFFF"/>
    ${grid}${xTicks}
    ${lines}
    <g font-family="Space Grotesk, sans-serif" font-size="11.5">${legend}</g>
  </svg>`;
}

function buildCompanionAI() {
  const url = `${ORIGIN}/ai-price-of-capability.html`;
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, AI_DIR, 'manifest.json'), 'utf8'));
  const records = readCSV(`${AI_DIR}/ai_cost_records.csv`);
  const traces = readCSV(`${AI_DIR}/ai_cost_traces.csv`);
  const rates = readCSV(`${AI_DIR}/ai_decline_rates.csv`);
  const tech = readCSV(`${AI_DIR}/tech_comparison.csv`);
  const gpqa75 = traces.find(r => r.benchmark_id === 'gpqa' && r.performance_level === '0.75');
  const PRIMARY = ['AIME (OTIS Mock)', 'Chess Puzzles', 'FrontierMath, tiers 1–3', 'GPQA Diamond', 'Mystery Game Puzzles'];
  const RAW = 'https://github.com/deflation-index/deflation-index/tree/main/' + AI_DIR;
  const description = 'The cost of reaching a fixed AI benchmark score fell about 47% per quarter since 2023 (Epoch AI). A companion series to the Deflation Index, from open CC BY 4.0 data. Not part of the 1990-based composite.';
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'Dataset',
    name: 'AI price of capability — companion series to The Deflation Index', url, description,
    license: 'https://creativecommons.org/licenses/by/4.0/', isAccessibleForFree: true,
    temporalCoverage: '2023-11/2026-09',
    creator: [
      { '@type': 'Person', name: 'Luke Emberson' }, { '@type': 'Person', name: 'David Roodman' },
      { '@type': 'Organization', name: 'Epoch AI', url: 'https://epoch.ai' },
    ],
    isBasedOn: manifest.source.paper_url,
    publisher: { '@type': 'Organization', name: 'The Deflation Index', url: ORIGIN },
    distribution: ['ai_cost_records.csv', 'ai_cost_traces.csv', 'ai_decline_rates.csv'].map(f => ({
      '@type': 'DataDownload', encodingFormat: 'text/csv',
      contentUrl: `https://raw.githubusercontent.com/deflation-index/deflation-index/main/${AI_DIR}/${f}`,
    })),
  };
  const traceRows = traces.map(r => `      <tr><td>${esc(r.benchmark)}</td><td>${Math.round(+r.performance_level * 100)}%</td><td>${esc(r.first_model)}<br><span style="color:#9A9A98">${fmtDate(r.first_date)}</span></td><td>${fmtUSD(+r.first_cost_usd)}</td><td>${esc(r.latest_model)}<br><span style="color:#9A9A98">${fmtDate(r.latest_date)}</span></td><td>${fmtUSD(+r.latest_cost_usd)}</td><td>${Math.round(+r.fold_decline).toLocaleString('en-US')}×</td></tr>`).join('\n');
  const rateRows = rates.filter(r => PRIMARY.includes(r.benchmark)).map(r => `      <tr><td>${esc(r.benchmark)}</td><td>${r.decline_pct_per_quarter}%</td><td>${r.implied_fold_per_year}×</td></tr>`).join('\n');
  const techRows = tech.map(r => `      <tr><td>${esc(r.technology)}</td><td>${esc(r.date_range)}</td><td>${esc(r.unit)}</td><td>${esc(r.avg_decline_per_quarter)}</td><td>${esc(r.equivalent_per_year.replace('/year', ''))}</td></tr>`).join('\n');
  const body = `  <article>
    <div class="kickrow"><span class="kicker">Companion series · not part of the index</span><span class="mins">Data: Epoch AI · CC BY 4.0</span></div>
    <h1>AI gets about 13× cheaper every year.</h1>
    <p class="dek">The cost of reaching the same AI test score has fallen about 47% per quarter since 2023.</p>
    <div class="stats">
      <div class="stat"><div class="n">−47%</div><div class="l">per quarter since 2023</div></div>
      <div class="stat"><div class="n">≈13×</div><div class="l">cheaper per year</div></div>
      <div class="stat"><div class="n">725×</div><div class="l">GPQA Diamond, same score, under 18 months</div></div>
    </div>
    <figure>
      ${aiChartSVG(records)}
      <figcaption>Cheapest cost per question to reach 25% (dashed) and 75% (solid) performance, log scale. Each dot is a new low. Source: Emberson &amp; Roodman, <a href="${manifest.source.paper_url}">“The plunging price of thought”</a>, Epoch AI, 22 Sep 2026, CC BY 4.0.</figcaption>
    </figure>
    <div class="note-box"><strong>Not part of the index.</strong> It is about three years long and prices a test score, not a physical unit like a kilowatt-hour, so it sits beside the 1990-based index and does not move it.</div>
    <details class="more"><summary>How to read the chart</summary><div class="body di-prose">
      <p>Each line follows one benchmark at one performance level. A dot appears when a model reaches that level more cheaply than any model before it. Performance level is Epoch AI's definition: the share of the way from chance to a perfect score (on four-way multiple choice, 75% means a raw score of 81.25%). Costs are average US dollars per question as published, not inflation-adjusted.</p>
      <p>Example: on GPQA Diamond (PhD-level science), o3 reached 75% on ${fmtDate(gpqa75.first_date)} at about ${fmtUSD(+gpqa75.first_cost_usd)} per question. On ${fmtDate(gpqa75.latest_date)}, ${esc(gpqa75.latest_model)} matched it for ${fmtUSD(+gpqa75.latest_cost_usd)}. Epoch AI calls that “a 725-fold drop in the price of thought in under 18 months.”</p>
    </div></details>
    <details class="more"><summary>First record vs latest, by benchmark</summary><div class="body tablewrap">
    <table class="di">
      <caption>Cost per question at a fixed performance level · Epoch AI Figure 2 data</caption>
      <thead><tr><th>Benchmark</th><th>Level</th><th>First record</th><th>Cost</th><th>Latest record</th><th>Cost</th><th>Drop</th></tr></thead>
      <tbody>
${traceRows}
      </tbody>
    </table>
    <p class="src">Drops cover different spans, so they are not comparable rates.</p>
    </div></details>
    <details class="more"><summary>Decline rate per benchmark</summary><div class="body tablewrap">
    <table class="di">
      <caption>Model-free rate read off the record staircase · Epoch AI's five primary benchmarks</caption>
      <thead><tr><th>Benchmark</th><th>Per quarter</th><th>Implied per year</th></tr></thead>
      <tbody>
${rateRows}
      </tbody>
    </table>
    <p class="src">Epoch AI's headline 47% per quarter comes from fitted models across these five benchmarks. Yearly multiple = (1 ÷ (1 − quarterly rate))⁴.</p>
    </div></details>
    <details class="more"><summary>Against other technologies</summary><div class="body tablewrap">
    <table class="di">
      <caption>Average price decline per quarter, inflation-adjusted · Epoch AI Figure 1</caption>
      <thead><tr><th>Technology</th><th>Period</th><th>Unit</th><th>Per quarter</th><th>Per year</th></tr></thead>
      <tbody>
${techRows}
      </tbody>
    </table>
    </div></details>
    <details class="more"><summary>Caveats from the source</summary><div class="body di-prose">
      <ul>
        <li><strong>Benchmarks are not work.</strong> Models may be tuned for known tests, so scores can run ahead of real-world usefulness.</li>
        <li><strong>Nobody pays the frontier price.</strong> The curve follows the single cheapest capable model.</li>
        <li><strong>Short and noisy.</strong> About three years of data; not every model on every benchmark.</li>
        <li><strong>An ambiguous price.</strong> In Epoch AI's words, the “price of thought” is more ambiguous than the price of electricity.</li>
      </ul>
    </div></details>
    <details class="more"><summary>Data, licence, attribution</summary><div class="body di-prose">
      <p>Luke Emberson and David Roodman (2026), <a href="${manifest.source.paper_url}">“The plunging price of thought”</a>, Epoch AI. Data: <a href="${manifest.source.data_repository}">github.com/droodman/inference-cost</a>, commit <code>${manifest.source.pinned_commit.slice(0, 7)}</code>, retrieved ${fmtDate(manifest.retrieved)}. Licence: <a href="${manifest.licence.url}">CC BY 4.0</a>. Changes: columns renamed, one file re-encoded to UTF-8, summaries derived; no source values altered.</p>
      <p>Raw files, processed CSVs and a manifest with checksums: <a href="${RAW}">in the repository</a>.</p>
    </div></details>
  </article>`;
  fs.writeFileSync(path.join(ROOT, 'ai-price-of-capability.html'),
    shell({ title: 'AI price of capability: about 13× cheaper every year — The Deflation Index', description, canonical: url, jsonld, body, wide: true, active: 'ai', ogImage: `${ORIGIN}/share/ai.png` }));
  console.log('built ai-price-of-capability.html');
}

// 404 page: Cloudflare Pages serves /404.html with a 404 status for unknown
// paths. Without it, every unknown URL returns the homepage with a 200.
function build404() {
  const body = `<article class="di-page">
    <h1>Page not found</h1>
    <p class="dek">There is nothing at this address. The charts are on the <a href="/">home page</a>; the data files are listed in the <a href="/docs/reference/API.md">file list</a>.</p>
  </article>`;
  fs.writeFileSync(path.join(ROOT, '404.html'),
    shell({ title: 'Page not found — The Deflation Index', description: 'Page not found.', canonical: `${ORIGIN}/`, body, active: '' })
      .replace('<meta name="robots" content="index,follow">', '').replace('<head>', '<head>\n<meta name="robots" content="noindex">'));
  console.log('built 404.html');
}

// Legal page (served at /legal via Pages pretty URLs). Plain language, no byline.
function buildLegal() {
  const url = `${ORIGIN}/legal`;
  const body = `<article class="di-page">
    <div class="kickrow"><span class="kicker">Legal</span></div>
    <h1>Legal</h1>
    <p class="dek">The short version: this is an informational dataset. Use it, check it, credit it, but don't treat it as advice.</p>
    <div class="di-prose">
      <h2>Informational only</h2>
      <p>The Deflation Index is an informational dataset about what technology costs. Nothing on this site is financial, investment or tax advice, and nothing here recommends buying, selling or holding anything.</p>
      <h2>Figures can be wrong, and they change</h2>
      <p>Every figure is built from published sources, and <a href="/method.html">How it's built</a> shows how. Figures may still contain errors, and they change when sources revise their data or when we correct the method. The <a href="https://github.com/deflation-index/deflation-index/blob/main/docs/operations/CHANGELOG.md">changelog</a> records every change. The site and its data are provided as is, without warranty of any kind, including accuracy, completeness or fitness for a particular purpose.</p>
      <h2>No liability</h2>
      <p>We are not liable for any loss or damage arising from decisions made using this site or its data. You use it at your own risk.</p>
      <h2>Third-party data</h2>
      <p>Source data and charts belong to their owners and are used under their terms:</p>
      <ul>
        <li>Consumer prices (CPI-U): U.S. Bureau of Labor Statistics, series CUUR0000SA0.</li>
        <li>Money supply (M2): Federal Reserve Bank of St. Louis, FRED, series M2SL.</li>
        <li>Computing: the cost-of-computing record (to 2007), NVIDIA GeForce launch specifications (2007–2025), Komorowski / Backblaze, McCallum.</li>
        <li>Communications: DrPeering (Norton), TeleGeography.</li>
        <li>Energy: IRENA.</li>
        <li>Transportation: BloombergNEF, IEA.</li>
        <li>AI price of capability: Epoch AI, “The plunging price of thought”, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</li>
      </ul>
      <p>Each <a href="/sectors/">sector page</a> links its sources.</p>
      <h2>Reusing our charts and data</h2>
      <p>The site's own charts, data files and text are licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. You may copy, share and adapt them, including commercially, as long as you credit “The Deflation Index, deflationindex.com”. The code is <a href="https://github.com/deflation-index/deflation-index/blob/main/LICENSE">MIT-licensed</a>. Third-party data stays under its owners' terms.</p>
      <h2>Privacy</h2>
      <p>As checked on 7 December 2026: the site sets no cookies. It loads no analytics, advertising or tracking scripts, and no third-party fonts (fonts are served from this domain). There are no forms or accounts. Our host, Cloudflare Pages, adds one small script, served from this domain, that decodes the email address on each page so spam bots can't read it; it sets no cookies. Like any web host, Cloudflare processes visitors' IP addresses and basic request data to deliver pages and protect the site.</p>
      <h2>Contact</h2>
      <p><a href="mailto:info@deflationindex.com">info@deflationindex.com</a></p>
      <p class="src">Last updated 7 December 2026.</p>
    </div>
  </article>`;
  const jsonld = { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Legal — The Deflation Index', url, isPartOf: { '@type': 'WebSite', name: 'The Deflation Index', url: ORIGIN } };
  fs.writeFileSync(path.join(ROOT, 'legal.html'),
    shell({ title: 'Legal — The Deflation Index', description: 'Informational only, not advice. Data provided as is. Third-party credits, reuse licence (CC BY 4.0), privacy and contact.', canonical: url, jsonld, body, active: '' }));
  console.log('built legal.html');
}


function buildExplore() {
  const { VERSION } = KIT;
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'Dataset', name: 'The Deflation Index',
    description: 'A weighted geometric index of technology cost per unit of capability across computing ($/GFLOPS), communications ($/GB), energy ($/kWh solar LCOE), and transportation (lithium-ion $/kWh), 1990–2025. Technology inputs fell 99.92% per unit of capability over the period; this is not a cost-of-living measure. Rebased to 1990=100, with CPI as reference; M2 and CPI series published alongside. Data through 2025; updated when the source series publish.',
    url: `${ORIGIN}/`, sameAs: ['https://github.com/deflation-index/deflation-index', 'https://deflationindex.substack.com'],
    license: 'https://creativecommons.org/licenses/by/4.0/',
    creator: { '@type': 'Organization', name: 'The Deflation Index', url: `${ORIGIN}/` },
    temporalCoverage: '1990/2025', spatialCoverage: 'United States',
    keywords: ['technological deflation', 'cost per performance', 'M2 money supply', 'CPI', 'productivity', 'computing costs', 'solar LCOE', 'battery prices', 'broadband prices'],
    isAccessibleForFree: true, version: VERSION,
    distribution: [
      { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${ORIGIN}/data/master_index.json` },
    ],
  };
  const extraHead = `<style>
  input[type=range] { -webkit-appearance: none; height: 4px; background: var(--line); border-radius: 999px; outline: none; }
  input[type=range]::-webkit-slider-thumb {
    -webkit-appearance: none; appearance: none;
    width: 18px; height: 18px; border-radius: 50%;
    background: currentColor; cursor: pointer; border: 2px solid white;
    box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  }
  input[type=range]::-moz-range-thumb {
    width: 18px; height: 18px; border-radius: 50%;
    background: currentColor; cursor: pointer; border: 2px solid white;
  }
  .di-cols-1to2, .di-cols-1to3, .di-cols-1to4, .di-cols-1to-fixL, .di-cols-1to-fixR, .di-cols-1to-1p3 { display:grid; grid-template-columns:1fr; }
  .di-timeline-row { display:grid; grid-template-columns:52px 1fr; column-gap:1.4rem; }
  .di-timeline-line { left:65px; }
  @media (min-width:600px) {
    .di-cols-1to2, .di-cols-1to3, .di-cols-1to4 { grid-template-columns:1fr 1fr; }
  }
  @media (min-width:900px) {
    .di-cols-1to3 { grid-template-columns:1fr 1fr 1fr; }
    .di-cols-1to4 { grid-template-columns:repeat(4,1fr); }
    .di-cols-1to-fixL { grid-template-columns:200px 1fr; }
    .di-cols-1to-fixR { grid-template-columns:1fr 200px; }
    .di-cols-1to-1p3 { grid-template-columns:1.3fr 1fr; }
    .di-timeline-row { grid-template-columns:68px 1fr; column-gap:2.6rem; }
    .di-timeline-line { left:92px; }
  }
  .di-hide-mobile { }
  .di-show-mobile { display:none !important; }
  @media (max-width:768px) {
    .di-hide-mobile { display:none !important; }
    .di-show-mobile { display:flex !important; }
    .di-tap { min-height:44px; }
    .di-tap-pill { min-height:44px; padding:.8rem 1.1rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration:0.01ms !important; transition-duration:0.01ms !important; }
  }
</style>`;
  const body = `<div id="app">
  <div class="di-page" style="max-width:720px;margin:0 auto;padding:4rem 1.5rem">
    <h1>Explore the data</h1>
    <p class="dek">Interactive charts for the four technology-cost series behind the Deflation Index. They need JavaScript. The same numbers are on the <a href="/">home page</a>, the <a href="/sectors/">sector pages</a> and <a href="https://github.com/deflation-index/deflation-index">GitHub</a>.</p>
  </div>
</div>`;
  const extraTail = `<script>
  window.__TWEAKS__ = /*EDITMODE-BEGIN*/{ "palette": "paper", "device": "desktop" }/*EDITMODE-END*/;
</script>
<script src="vendor/react-18.3.1.production.min.js" integrity="sha384-DGyLxAyjq0f9SPpVevD6IgztCFlnMF6oW/XQGmfe+IsZ8TqEiDrcHkMLKI6fiB/Z"></script>
<script src="vendor/react-dom-18.3.1.production.min.js" integrity="sha384-gTGxhz21lVGYNMcdJOyq01Edg0jhn/c22nsx0kyqP0TxaV5WVdsSH1fSDUf5YJj1"></script>
<script src="src/data.js"></script>
<script type="module" src="dist/DIChart.js"></script>
<script type="module" src="dist/abundance-v2.js"></script>
<script type="module" src="dist/abundance-v2-pages.js"></script>
<script type="module" src="dist/app.js"></script>`;
  fs.writeFileSync(path.join(ROOT, 'explore.html'),
    shell({
      title: 'Explore the data — The Deflation Index',
      description: 'Interactive charts for the Deflation Index: four technology-cost series, 1990–2025, against consumer prices.',
      canonical: `${ORIGIN}/explore.html`,
      jsonld,
      body,
      bare: true,
      active: 'explore',
      extraHead,
      extraTail,
    }));
  console.log('built explore.html (shared shell)');
}

// ---------------------------------------------------------------------------
fs.mkdirSync(path.join(ROOT, 'sectors'), { recursive: true });
const AI_CTX = { records: readCSV(`${AI_DIR}/ai_cost_records.csv`), traces: readCSV(`${AI_DIR}/ai_cost_traces.csv`) };
KIT.buildHome({ DI, ai: AI_CTX, ROOT });
KIT.buildShareCards({ DI, ai: AI_CTX, ROOT });
buildCompanionAI();
DI.sectors.forEach(buildSector);
buildSectorsIndex();
buildMethod();
build404();
buildLegal();
buildExplore();
console.log('static pages done.');
