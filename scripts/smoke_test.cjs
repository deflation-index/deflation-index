#!/usr/bin/env node
/**
 * Smoke test for the Deflation Index site.
 *
 * 1. Static pages (home, AI, method, sectors): parse the built HTML in jsdom
 *    and check the message, numbers, structure and accessibility basics.
 * 2. Interactive app (explore.html): execute the compiled dist/ bundles with
 *    browser scoping semantics (each dist file in its own strict scope,
 *    matching the type="module" tags; src/data.js as a classic script) and
 *    assert the app mounts. Guards against the duplicate-top-level-const
 *    outage that eval()-per-file tests cannot catch.
 *
 * Run:  npm test   (after `npm run build`)
 */
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const results = [];
const check = (name, ok) => { results.push([name, !!ok]); };

// ---------- data ----------
const dw = new JSDOM('', { runScripts: 'outside-only' }).window;
dw.eval(read('src/data.js'));
const DI = dw.DI;
const H = DI.headline;
check('gap arithmetic internally consistent (data-level)',
  Math.abs((Math.abs(H.di_2025_cumulative_pct) + H.m2_2025_cumulative_pct - H.cpi_2025_cumulative_pct) - H.abundance_gap_2025_pp) < 1);
check('abundance gap ratio = cpi/di (2025)', Math.abs(H.abundance_gap_ratio_2025 - DI.cpi[DI.cpi.length - 1] / DI.di[DI.di.length - 1]) < 1);
check('no stories left in data', !('stories' in DI));

// ---------- static home ----------
const home = new JSDOM(read('index.html')).window.document;
const homeText = home.body.textContent.replace(/\s+/g, ' ');
const minus = (v) => String(v).replace('-', '−');
check('home: one-line message in h1', /Technology keeps getting cheaper\. Living doesn.t\./.test(home.querySelector('h1').textContent));
check('home: hero numbers derive from data', homeText.includes(minus(H.di_2025_cumulative_pct) + '%') && homeText.includes('+' + Math.round(H.cpi_2025_cumulative_pct) + '%'));
check('home: no React needed (static)', !home.querySelector('script[src*="react"]') && !home.getElementById('app'));
check('home: no essays or stories linked', !home.querySelector('a[href*="stories"]') && !/essay/i.test(homeText));
check('home: AI section labelled outside the index', /not in the index/i.test(home.getElementById('ai').textContent) && !!home.querySelector('a[href="/ai-price-of-capability.html"]'));
check('home: four sector cards', home.querySelectorAll('#sectors article.card').length === 4);
check('home: method one click away', !!home.querySelector('a[href="/method.html"]'));
check('home: honest email signup (Substack, no yearly promise)', !!home.querySelector('a[href="https://deflationindex.substack.com"]') && /Get updates by email/.test(homeText) && !/Yearly update/.test(homeText));
check('home: data files not pitched as a live API', /Free JSON data files/.test(homeText) && !/>API</.test(home.innerHTML));

const svgs = [...home.querySelectorAll('svg')];
check('home: every chart has title + desc', svgs.length >= 6 && svgs.every(s => s.getAttribute('role') === 'img' && s.querySelector('title') && s.querySelector('desc')));
check('home: images have alt', [...home.querySelectorAll('img')].every(i => i.hasAttribute('alt')));
check('home: share images exist', ['gap', 'ai', 'computing', 'communications', 'energy', 'transportation'].every(id => exists(`share/${id}.png`)));
check('home: og image is a chart card', /share\/gap\.png/.test(home.querySelector('meta[property="og:image"]').content));
check('home: no third-party requests', ![...home.querySelectorAll('link[href]:not([rel=canonical]),script[src]')].some(e => /^https?:/.test(e.getAttribute('href') || e.getAttribute('src'))));
check('home: no freeze copy', !/no further updates planned|archived/i.test(homeText));
check('home: no Florida', !/Florida/.test(read('index.html')));

// ---------- static inner pages ----------
const ai = new JSDOM(read('ai-price-of-capability.html')).window.document;
check('ai page: companion outside the composite', /Not part of the index/.test(ai.body.textContent));
check('ai page: Epoch attribution + CC BY 4.0', /Emberson/.test(ai.body.textContent) && /CC BY 4\.0/.test(ai.body.textContent));
check('ai page: details deeper', ai.querySelectorAll('details.more').length >= 4);
const method = new JSDOM(read('method.html')).window.document;
check('method page renders formula + weights', /geometric/.test(method.body.textContent) && !!method.querySelector('table.di'));
check('method notes companion outside composite', /not<\/strong> part of the composite/.test(read('method.html')));
for (const f of ['method.html', 'ai-price-of-capability.html', 'sectors/index.html', ...DI.sectors.map(s => `sectors/${s.id}.html`)]) {
  check(`${f}: no story links`, !read(f).includes('/stories/'));
}

// ---------- removed essays redirect ----------
const redirects = read('_redirects');
check('essays deleted', !exists('stories') && !exists('data/stories'));
for (const slug of ['the-price-of-thought', 'what-is-deflation-index', 'the-abundance-gap', 'the-honest-index']) {
  check(`redirect: /stories/${slug}`, redirects.includes(`/stories/${slug}.html `) && redirects.includes(`/stories/${slug} `));
}
{
  const DISC = 'For informational purposes only. Not financial or investment advice. Data provided as is, without warranty.';
  const pages = ['index.html', 'method.html', 'explore.html', '404.html', 'ai-price-of-capability.html', 'legal.html',
    'sectors/index.html', ...DI.sectors.map(s => `sectors/${s.id}.html`)];
  for (const f of pages) check(`footer disclaimer + /legal link: ${f}`, read(f).includes(DISC) && read(f).includes('href="/legal"'));
  const lg = read('legal.html');
  check('legal page covers advice, warranty, liability, credits, licence, privacy, contact',
    /financial, investment or tax advice/.test(lg) && /as is, without warranty/.test(lg) && /not liable/.test(lg) &&
    /Epoch AI/.test(lg) && /Bureau of Labor Statistics/.test(lg) && /CC BY 4\.0/.test(lg) && /sets no cookies/.test(lg) && /info@deflationindex\.com/.test(lg));
  check('sitemap lists /legal', read('sitemap.xml').includes('https://deflationindex.com/legal<'));
}
check('sitemap has no stories', !read('sitemap.xml').includes('/stories'));
check('old /data/api/ paths redirect to api_legacy_v3.0', /\/data\/api\/\*\s+\/data\/api_legacy_v3.0\/:splat\s+301/.test(read('_redirects')));



// ---------- stale-figure sweep of everything the site serves ----------
const stale = require('./stale_patterns.cjs');
const versions = require('../site_version.json');
const walk = (dir, acc = []) => {
  for (const ent of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(rel, acc);
    else acc.push(rel);
  }
  return acc;
};
const served = [
  'index.html', 'method.html', 'explore.html', '404.html', 'ai-price-of-capability.html', 'legal.html',
  'src/data.js', 'src/app.jsx', 'src/abundance-v2-pages.jsx', 'src/abundance-v2.jsx', 'src/DIChart.jsx',
  ...['DIChart', 'abundance-v2', 'abundance-v2-pages', 'app'].map(f => `dist/${f}.js`),
  ...walk('sectors').filter(f => f.endsWith('.html')),
  ...walk('share/cards').filter(f => f.endsWith('.html')),
  ...walk('assets').filter(f => /\.(svg|txt|json)$/.test(f)),
  'data/constants.json', 'data/master_index.json', 'site_version.json',
  ...fs.existsSync(path.join(ROOT, 'b')) ? walk('b') : [],
];
for (const f of served) {
  if (!exists(f)) { check(`stale sweep: ${f} exists`, false); continue; }
  const text = read(f);
  for (const { name, re } of stale) {
    const m = text.match(re);
    check(`${f}: no ${name}`, !m);
    if (m) console.error('  HIT', f, name, '→', m[0]);
  }
}
check('explore.html loads hashed /b/ assets', /src="\/b\/data\.[a-f0-9]{10}\.js"/.test(read('explore.html')) && /src="\/b\/app\.[a-f0-9]{10}\.js"/.test(read('explore.html')));
check('explore.html does not load unhashed /src/data.js or /dist/*.js', !/src="(?:src\/data\.js|dist\/[^"]+)"/.test(read('explore.html')));
check('site_version matches package.json and constants',
  require('../package.json').version === versions.site &&
  JSON.parse(read('data/constants.json')).version === versions.site);
check('site_version is 4.2.0', versions.site === '4.2.0' && versions.series === '4.1.0');
check('essay file is not in the tree', !exists('docs/about/WHY_TECHNOLOGY_MATTERS.md'));
check('_headers: hashed /b/ is immutable', /\/b\/\*\s*\n\s*Cache-Control: public, max-age=31536000, immutable/.test(read('_headers')));
check('_headers: /src and /dist must revalidate',
  /\/src\/\*\s*\n\s*Cache-Control: public, max-age=0, must-revalidate/.test(read('_headers')) &&
  /\/dist\/\*\s*\n\s*Cache-Control: public, max-age=0, must-revalidate/.test(read('_headers')));

check('method kicker and caption use the current site version',
  read('method.html').includes('Method · v' + versions.site) &&
  read('method.html').includes('sources (v' + versions.site + ')') &&
  !/Method · v4\.0(?!\.\d)/.test(read('method.html')));
check('formatPercent: composite is −99.92%, not −100%', DI.formatPercent(-99.92, false) === '\u221299.92%');
check('formatPercent: computing drop does not round to −100%',
  DI.formatPercent(-99.99981, false) !== '\u2212100%' && !/[-−]100%/.test(DI.formatPercent(-99.99981, false)));
check('formatPercent: communications is not −100%',
  !/[-−]100%/.test(DI.formatPercent(-99.994, false)));
check('formatPercent: batteries are −89.3%', DI.formatPercent(-89.3, false) === '\u221289.3%');
const imgCheck = require('./check_image_text.cjs');
check('image-text manifest: no failures', imgCheck.failed === 0);


// ---------- interactive app ----------
const dom = new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>', {
  url: 'https://deflationindex.com/explore.html', runScripts: 'outside-only', pretendToBeVisual: true,
});
const w = dom.window;
w.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} });
w.ResizeObserver = class { observe() {} disconnect() {} unobserve() {} };
w.IntersectionObserver = class { observe() {} disconnect() {} unobserve() {} };
w.scrollTo = () => {};
w.__TWEAKS__ = { palette: 'paper', device: 'desktop' };
const pkgDir = (name) => path.dirname(require.resolve(`${name}/package.json`));
w.eval(fs.readFileSync(path.join(pkgDir('react'), 'umd/react.production.min.js'), 'utf8'));
w.eval(fs.readFileSync(path.join(pkgDir('react-dom'), 'umd/react-dom.production.min.js'), 'utf8'));
w.eval(read('src/data.js'));
for (const f of ['DIChart', 'abundance-v2', 'abundance-v2-pages', 'app']) {
  const file = `dist/${f}.js`;
  if (!exists(file)) { console.error(`FAIL ${file} missing — run \`npm run build\` first`); process.exit(1); }
  w.eval(`(function(){"use strict";\n${read(file)}\n})()`);
}
check('explore.html loads no essay renderer', !read('explore.html').includes('marked'));

function renderedText() {
  return (w.document.getElementById('app') || w.document.body).innerHTML;
}
function go(hash) {
  return new Promise((resolve) => {
    w.location.hash = hash;
    setTimeout(() => resolve(renderedText()), 300);
  });
}
function staleHits(label, html) {
  for (const { name, re } of stale) {
    const m = html.match(re);
    check(`rendered ${label}: no ${name}`, !m);
    if (m) console.error('  HIT rendered', label, name, '→', m[0]);
  }
}

setTimeout(async () => {
  const h1 = renderedText();
  check('explore: app mounts on explore by default', h1.includes('Comparison year A') && h1.includes('Dollar amount'));
  check('explore: no stories nav', !/Stories|#\/stories/.test(h1));
  check('explore: computing calculator has no ×9.3M', !/[×xX]9\.3M/.test(h1) && !/9\.3 million/i.test(h1));
  staleHits('#/explore', h1);

  const routes = {
    '#/method': 'DI(t)',
    '#/sectors': 'The four series behind the index',
    '#/sectors/computing': null,
    '#/sectors/communications': null,
    '#/sectors/energy': null,
    '#/sectors/transportation': null,
    '#/home': null,
  };
  for (const [hash, needle] of Object.entries(routes)) {
    const html = await go(hash);
    if (needle) check(`explore: ${hash} renders expected copy`, html.includes(needle));
    if (hash === '#/sectors/computing' || hash === '#/sectors/communications' || hash === '#/sectors') {
      check(`explore: ${hash} does not say −100%`, !/[-−]100%/.test(html));
    }
    if (hash === '#/sectors/transportation' || hash === '#/sectors') {
      check(`explore: ${hash} uses −89.3% (not −91% / −89%)`, html.includes('\u221289.3%') && !/[-−]91%\s*in\s*15/.test(html));
    }
    staleHits(hash, html);
  }

  let failed = 0;
  for (const [name, ok] of results) { console.log(ok ? 'PASS' : 'FAIL', name); if (!ok) failed++; }
  console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
  process.exit(failed ? 1 : 0);
}, 500);
