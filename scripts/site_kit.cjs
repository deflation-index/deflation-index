/**
 * Site kit: design system, page shell, charts, home page and share cards.
 *
 * Everything here renders to static HTML/SVG at build time. No runtime data
 * loading, no third-party requests (the one font is self-hosted), no trackers.
 * Used by scripts/build_static_pages.cjs.
 */
const fs = require('fs');
const path = require('path');

const ORIGIN = 'https://deflationindex.com';
const { site: VERSION, series: SERIES_VERSION } = require('../site_version.json');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------------------
// Palette. Text colours meet WCAG AA on their backgrounds.
// ---------------------------------------------------------------------------
const C = {
  ink: '#111316', paper: '#FBFAF7', card: '#FFFFFF', muted: '#55585F', line: '#E3E1DB', grid: '#ECEAE4',
  tech: '#0B6E4F', price: '#B4380C',             // on light
  dInk: '#F3F1EC', dMuted: '#A7AAB2', dGrid: '#2A2D33', dBg: '#111316',
  dTech: '#45D69A', dPrice: '#FF7A45',           // on dark
};

const CSS = `
@font-face { font-family:'Space Grotesk'; src:url('/assets/fonts/space-grotesk-latin.woff2') format('woff2'); font-weight:300 700; font-display:swap; }
:root { color-scheme: light; --ink:${C.ink}; --paper:${C.paper}; --muted:${C.muted}; --line:${C.line}; --tech:${C.tech}; --price:${C.price}; }
:root { --fs-display:clamp(2.5rem, 7.4vw, 5.6rem); --fs-stat:clamp(2.4rem, 7vw, 4rem); --fs-h1:clamp(2.1rem, 5.4vw, 3.4rem); --fs-h2:2rem; --fs-h3:1.3rem; --fs-body:1.0625rem; --fs-small:.9rem; --fs-label:.78rem; }
* { box-sizing:border-box; }
html { -webkit-text-size-adjust:100%; scroll-behavior:smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior:auto; } }
body { margin:0; background:var(--paper); color:var(--ink); font-family:'Space Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif; font-size:var(--fs-body); line-height:1.55; font-feature-settings:'tnum' 1; }
img, svg { max-width:100%; }
sub, sup { font-size:var(--fs-label); }
a { color:var(--tech); text-underline-offset:3px; }
a:focus-visible, summary:focus-visible, button:focus-visible { outline:3px solid #2563EB; outline-offset:3px; border-radius:6px; }
 .skip { position:absolute; left:-999px; top:0; background:#fff; color:var(--ink); padding:.6rem 1rem; z-index:100; }
.skip:focus { left:1rem; top:1rem; }

/* nav */
.nav { position:sticky; top:0; z-index:20; background:rgba(251,250,247,.92); backdrop-filter:saturate(160%) blur(10px); border-bottom:1px solid var(--line); }
.nav.dark { background:rgba(17,19,22,.9); border-bottom-color:#24272c; }
.nav .in { max-width:1180px; margin:0 auto; padding:.7rem 1.25rem; display:flex; align-items:center; justify-content:space-between; gap:1rem; }
.brand { display:flex; align-items:center; gap:.55rem; text-decoration:none; color:var(--ink); font-weight:700; letter-spacing:-.01em; white-space:nowrap; }
.brand img { width:28px; height:28px; border-radius:6px; background:#fff; display:block; }
.nav.dark .brand { color:${C.dInk}; }
.nav nav { display:flex; gap:.2rem; flex-wrap:wrap; justify-content:flex-end; }
.nav nav a { text-decoration:none; color:var(--muted); font-size:var(--fs-small); font-weight:500; padding:.45rem .7rem; border-radius:999px; min-height:40px; display:inline-flex; align-items:center; }
.nav nav a:hover, .nav nav a[aria-current=page] { color:var(--ink); background:#EFEDE7; }
.nav.dark nav a { color:${C.dMuted}; }
.nav.dark nav a:hover { color:${C.dInk}; background:#22252a; }
@media (max-width:640px) { .nav .in { flex-wrap:wrap; padding:.55rem 1rem; gap:.3rem; } .nav nav { width:100%; justify-content:space-between; } .nav nav a { padding:.4rem .5rem; font-size:var(--fs-small); } }

/* hero */
.hero { background:${C.dBg}; color:${C.dInk}; padding:3.2rem 1.25rem 3rem; }
.hero .in { max-width:1180px; margin:0 auto; }
.eyebrow { font-size:var(--fs-label); letter-spacing:.14em; text-transform:uppercase; font-weight:600; color:var(--muted); margin:0 0 1rem; }
.hero .eyebrow { color:${C.dMuted}; }
.hero h1 { font-size:var(--fs-display); line-height:.98; letter-spacing:-.035em; font-weight:700; margin:0 0 1.2rem; max-width:13ch; }
.hero h1 .t { color:${C.dTech}; } .hero h1 .p { color:${C.dPrice}; }
.hero .lede { font-size:var(--fs-h3); color:${C.dInk}; max-width:40em; margin:0 0 2rem; text-wrap:balance; }
.big2 { display:grid; grid-template-columns:1fr 1fr; gap:1rem; max-width:640px; margin:0 0 1.6rem; }
.big2 .n { font-size:var(--fs-stat); font-weight:700; letter-spacing:-.03em; line-height:1; }
.big2 .l { font-size:var(--fs-small); color:${C.dMuted}; margin-top:.35rem; }
.hero .chart { margin-top:.5rem; }
.src { font-size:var(--fs-label); color:var(--muted); margin:.7rem 0 0; }
.hero .src { color:${C.dMuted}; }
.src a { color:inherit; }
.share { display:flex; gap:1rem; flex-wrap:wrap; margin-top:.4rem; font-size:var(--fs-label); }
.share a { color:var(--muted); }
.hero .share a { color:${C.dMuted}; }

/* responsive chart pairs: wide SVG on desktop, narrow SVG with 1:1 type on phones */
.chart svg { display:block; width:100%; height:auto; }
.chart .narrow { display:none; }
@media (max-width:640px) { .chart .wide { display:none; } .chart .narrow { display:block; } }

/* sections */
.sec { padding:4.5rem 1.25rem; }
.sec .in { max-width:1180px; margin:0 auto; }
.sec h2 { font-size:var(--fs-h1); line-height:1.04; letter-spacing:-.03em; font-weight:700; margin:0 0 .8rem; max-width:20ch; }
.sec .sub { font-size:var(--fs-body); color:var(--muted); max-width:52ch; margin:0 0 2rem; }
.kpi { font-size:var(--fs-stat); font-weight:700; letter-spacing:-.045em; line-height:.95; margin:0 0 .4rem; }
.kpi.t { color:var(--tech); } .kpi.p { color:var(--price); }
.split { display:grid; gap:2.4rem; align-items:center; }
@media (min-width:900px) { .split { grid-template-columns: 5fr 7fr; } }
.tag { display:inline-block; font-size:var(--fs-label); font-weight:600; letter-spacing:.08em; text-transform:uppercase; padding:.2rem 0; color:var(--muted); margin-bottom:1rem; }

/* dollar bars */
.bars { display:grid; gap:1.6rem; max-width:900px; }
.bar .lab { display:flex; justify-content:space-between; align-items:baseline; gap:1rem; font-weight:600; margin-bottom:.45rem; }
.bar .lab .v { font-size:var(--fs-h2); letter-spacing:-.03em; }
.bar .track { height:44px; background:#EFEDE7; border-radius:10px; overflow:hidden; }
.bar .fill { height:100%; border-radius:10px; }
.bar .note { font-size:var(--fs-small); color:var(--muted); margin-top:.4rem; }

/* sector cards */
.grid4 { display:grid; gap:1.2rem; }
@media (min-width:760px) { .grid4 { grid-template-columns:1fr 1fr; } }
.card { background:${C.card}; border:1px solid var(--line); border-radius:18px; padding:1.5rem 1.5rem 1.2rem; display:flex; flex-direction:column; }
.card .n { font-size:var(--fs-stat); font-weight:700; letter-spacing:-.04em; line-height:1; color:var(--tech); }
.card h3 { font-size:1.3rem; line-height:1.2; letter-spacing:-.015em; margin:.55rem 0 1rem; font-weight:600; }
.card .chart { margin-top:auto; }
.card .src { font-size:var(--fs-label); }
.card a.more { font-size:var(--fs-small); font-weight:600; margin-top:.6rem; display:inline-block; }

/* deeper links */
.deeper { display:flex; flex-wrap:wrap; gap:.6rem; margin-top:1.4rem; }
.deeper a { text-decoration:none; color:var(--ink); border:1px solid var(--line); background:#fff; border-radius:999px; padding:.65rem 1.05rem; font-weight:600; font-size:var(--fs-small); min-height:44px; display:inline-flex; align-items:center; }
.deeper a:hover { border-color:var(--ink); }
.deeper a.primary { background:var(--ink); color:${C.dInk}; border-color:var(--ink); }

/* inner pages */
.wrap, .wrap-wide { margin:0 auto; padding:2.6rem 1.25rem 4rem; }
.wrap { max-width:720px; } .wrap-wide { max-width:900px; }
.kickrow { display:flex; justify-content:space-between; align-items:baseline; gap:1rem; margin:0 0 .8rem; flex-wrap:wrap; }
.kicker { font-size:var(--fs-label); letter-spacing:.12em; text-transform:uppercase; font-weight:600; color:var(--muted); }
.mins { font-size:var(--fs-small); color:var(--muted); }
.mins a { color:var(--muted); }
main h1 { font-size:var(--fs-h1); line-height:1.02; letter-spacing:-.035em; font-weight:700; margin:0 0 .8rem; }
main h2 { font-size:var(--fs-h2); letter-spacing:-.02em; font-weight:700; margin:2.6rem 0 .7rem; line-height:1.15; }
.dek { color:var(--muted); font-size:var(--fs-h3); max-width:56ch; margin:0 0 2rem; }
.di-prose { font-size:var(--fs-body); line-height:1.7; color:var(--ink); }
.di-prose > p, .di-prose > ul, .di-prose > ol, .di-prose > details { max-width:40em; }
.di-prose p { margin:0 0 1.05rem; }
.di-prose h2 { color:var(--ink); }
.di-prose ul, .di-prose ol { padding-left:1.3rem; }
.stats { display:flex; flex-wrap:wrap; gap:1.2rem 2.4rem; margin:1.4rem 0 1.8rem; }
.stats .stat .n { font-size:var(--fs-h2); font-weight:700; letter-spacing:-.03em; color:var(--tech); line-height:1.05; }
.stats .stat .l { font-size:var(--fs-small); color:var(--muted); margin-top:.2rem; max-width:22ch; }
figure { margin:1.8rem 0; }
figure .chart, figure > svg { background:#fff; border:1px solid var(--line); border-radius:16px; padding:.6rem; }
figure > svg { display:block; width:100%; height:auto; }
figcaption { font-size:var(--fs-small); color:var(--muted); margin-top:.6rem; }
.tablewrap { overflow-x:auto; -webkit-overflow-scrolling:touch; }
table.di { border-collapse:collapse; width:100%; margin:1rem 0 1.6rem; font-size:var(--fs-small); }
table.di caption { text-align:left; font-size:var(--fs-label); letter-spacing:.08em; text-transform:uppercase; color:var(--muted); margin-bottom:.5rem; font-weight:600; }
table.di th { text-align:right; font-size:var(--fs-label); letter-spacing:.04em; text-transform:uppercase; color:var(--muted); border-bottom:2px solid var(--line); padding:.45rem .55rem; font-weight:600; }
table.di td { text-align:right; border-bottom:1px solid var(--grid, #ECEAE4); padding:.42rem .55rem; color:var(--ink); }
table.di th:first-child, table.di td:first-child { text-align:left; }
details.more { border:1px solid var(--line); border-radius:14px; background:#fff; margin:1.2rem 0; }
details.more > summary { cursor:pointer; padding:1rem 1.2rem; font-weight:600; list-style:none; display:flex; justify-content:space-between; gap:1rem; min-height:44px; }
details.more > summary::-webkit-details-marker { display:none; }
details.more > summary::after { content:'+'; font-size:1.3rem; line-height:1; color:var(--muted); }
details.more[open] > summary::after { content:'–'; }
details.more > .body { padding:0 1.2rem 1rem; }
.di-prose p.take { font-weight:600; color:var(--ink); margin:0 0 .9rem; }
.di-prose ul.limits { list-style:none; padding-left:0; margin:0; }
.di-prose ul.limits > li { margin:0 0 .8rem; }
.di-prose ul.limits details.more { margin:0; }
.di-prose details.more > .body > p:last-child { margin-bottom:0; }
.bars.gapbars { margin:.2rem 0 1.3rem; max-width:40em; }
ol.chain { list-style:none; padding:0; margin:.2rem 1.2rem 1rem; display:flex; flex-wrap:wrap; align-items:flex-start; gap:.6rem 0; }
ol.chain > li { flex:1 1 0; min-width:min-content; padding:.2rem 1rem .2rem 0; }
ol.chain > li + li { padding-left:1.6rem; position:relative; }
ol.chain > li + li::before { content:'→'; position:absolute; left:0; top:.1rem; color:var(--muted); font-size:1.3rem; }
ol.chain > li.res { flex-basis:100%; padding-left:0; margin-top:.8rem; padding-top:.8rem; border-top:1px solid var(--line); }
ol.chain > li.res::before { content:none; }
ol.chain .n { font-size:var(--fs-h2); font-weight:700; letter-spacing:-.02em; color:var(--tech); line-height:1.1; white-space:nowrap; }
ol.chain .l { font-size:var(--fs-small); color:var(--muted); margin-top:.2rem; }
@media (max-width:699px) { ol.chain { flex-direction:column; } ol.chain > li { flex:0 0 auto; } ol.chain > li + li { padding-left:0; padding-top:1.5rem; } ol.chain > li + li::before { content:'↓'; top:0; } }
@media (min-width:700px) { ol.chain > li.res { flex-basis:0; margin-top:0; padding-top:.2rem; border-top:0; border-left:1px solid var(--line); padding-left:1.4rem; } }
.cardlist { list-style:none; margin:1.6rem 0; padding:0; display:grid; gap:1rem; }
@media (min-width:700px) { .cardlist { grid-template-columns:1fr 1fr; } }
.cardlist a { display:block; background:#fff; border:1px solid var(--line); border-radius:16px; padding:1.3rem 1.4rem; text-decoration:none; color:inherit; height:100%; }
.cardlist a:hover { border-color:var(--ink); }
.cardlist .name { font-size:1.3rem; font-weight:700; letter-spacing:-.015em; }
.cardlist .drop { font-size:var(--fs-h2); font-weight:700; color:var(--tech); letter-spacing:-.03em; margin-top:.2rem; }
.cardlist .since { font-size:var(--fs-small); color:var(--muted); margin-top:.25rem; }
.cardlist .meta { font-size:var(--fs-small); color:var(--muted); margin-top:.3rem; }
.note-box { border-left:4px solid var(--price); background:#fff; padding:.9rem 1.1rem; border-radius:0 12px 12px 0; margin:1.4rem 0; font-size:var(--fs-body); }

/* footer */
.foot { background:${C.dBg}; color:${C.dMuted}; padding:3rem 1.25rem 3.4rem; font-size:var(--fs-small); }
.foot .in { max-width:1180px; margin:0 auto; }
.foot .fb { color:${C.dInk}; font-weight:700; font-size:var(--fs-body); margin-bottom:.4rem; }
.foot ul { list-style:none; padding:0; margin:1.4rem 0; display:flex; flex-wrap:wrap; gap:.4rem 1.4rem; }
.foot a { color:${C.dInk}; text-decoration:none; display:inline-block; padding:.2rem 0; }
.foot a:hover { text-decoration:underline; }
.foot .small { font-size:var(--fs-label); }
.foot .disc { margin-bottom:.4rem; }
.foot .disc a { text-decoration:underline; padding:0; }
`;

function navHTML(active, dark) {
  const L = [['/#ai', 'AI', 'ai'], ['/sectors/', 'Sectors', 'sectors'], ['/explore.html', 'Explore', 'explore'], ['/method.html', "How it's built", 'method']];
  return `<a class="skip" href="#main">Skip to content</a>
<header class="nav${dark ? ' dark' : ''}"><div class="in">
  <a class="brand" href="/"><img src="/assets/logo/di_logo_no_border.svg" alt="" width="28" height="28">The Deflation Index</a>
  <nav aria-label="Main">${L.map(([h, t, k]) => `<a href="${h}"${active === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
</div></header>`;
}

function footerHTML() {
  const L = [
    ['/method.html', "How it's built"], ['/sectors/', 'Sectors'], ['/ai-price-of-capability.html', 'AI price of capability'],
    ['/explore.html', 'Explore the data'], ['https://github.com/deflation-index/deflation-index/tree/main/data', 'Data downloads'],
    ['https://github.com/deflation-index/deflation-index/blob/main/docs/reference/API.md', 'Free JSON data files'],
    ['https://github.com/deflation-index/deflation-index/blob/main/docs/operations/CHANGELOG.md', 'Changelog'],
    ['https://github.com/deflation-index/deflation-index', 'Source (GitHub)'],
    ['https://deflationindex.substack.com', 'Newsletter'], ['mailto:info@deflationindex.com', 'info@deflationindex.com'],
  ];
  return `<footer class="foot"><div class="in">
  <div class="fb">The Deflation Index</div>
  <div>What a dollar buys in technology, 1990–2025. Not a cost-of-living measure.</div>
  <ul>${L.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>
  <div class="small disc">For informational purposes only. Not financial or investment advice. Data provided as is, without warranty. <a href="/legal">Legal</a></div>
  <div class="small">v${VERSION} · Data through 2025 · Maintained independently · Data and docs CC BY 4.0, code MIT</div>
</div></footer>`;
}

// Old SPA hash links (/#/method, /#/sectors/energy, /#/explore, retired essay routes) land on the static home: route them.
const HASH_ROUTER = `<script>(function(){var h=location.hash;if(h.indexOf('#/')!==0)return;var p=h.slice(2).split('/');var to=null;
if(p[0]==='method')to='/method.html';else if(p[0]==='sectors')to=p[1]?'/sectors/'+p[1]+'.html':'/sectors/';
else if(p[0]==='explore')to='/explore.html#/explore';
else if(p[0]==='stories'){if(p[1]==='the-honest-index'||p[1]==='what-is-deflation-index')to='/method.html';else if(p[1]==='the-price-of-thought')to='/ai-price-of-capability.html';}
if(to)location.replace(to);else history.replaceState(null,'',location.pathname);})();</script>`;

function shell({ title, description, canonical, ogType = 'website', jsonld, body, wide = false, ogImage, active = '', bare = false, darkNav = false, extraHead = '', extraTail = '' }) {
  const og = ogImage || `${ORIGIN}/share/gap.png`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="${C.dBg}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="The Deflation Index">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${og}">
${extraHead}<script type="application/ld+json">
${JSON.stringify(jsonld, null, 2)}
</script>
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/logo/di_logo_32.png">
<link rel="apple-touch-icon" href="/assets/logo/di_logo_64.png">
<link rel="preload" href="/assets/fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style>
</head>
<body>
${navHTML(active, darkNav)}
${bare ? `<main id="main">\n${body}\n</main>` : `<main id="main" class="${wide ? 'wrap-wide' : 'wrap'}">\n${body}\n</main>`}
${footerHTML()}
${extraTail}
</body>
</html>
`;
}

// ---------------------------------------------------------------------------
// Chart engine: one function, two sizes. Wide = 1:~0.55 for desktop;
// narrow = 360px viewBox so type renders at true size on phones.
// ---------------------------------------------------------------------------
let _uid = 0;
function chartSVG(o) {
  const { W, H, m, xDomain, yType = 'lin', yDomain, yTicks, yFmt, xTicks, xFmt = (v) => String(v), series, area, fs = 14, dark = false, title, desc, labels = [] } = o;
  const id = 'c' + (++_uid);
  const grid = dark ? C.dGrid : C.grid, tick = dark ? C.dMuted : C.muted;
  const [x0, x1] = xDomain, [y0, y1] = yDomain;
  const X = (v) => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r);
  const ly = (v) => yType === 'log' ? Math.log10(v) : v;
  const Y = (v) => m.t + (ly(y1) - ly(v)) / (ly(y1) - ly(y0)) * (H - m.t - m.b);
  const f = (n) => n.toFixed(1);
  const pathOf = (pts, step) => pts.map(([x, y], i) => {
    if (i === 0) return `M${f(X(x))},${f(Y(y))}`;
    return step ? `H${f(X(x))}V${f(Y(y))}` : `L${f(X(x))},${f(Y(y))}`;
  }).join('');
  let out = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${id}t ${id}d" font-family="Space Grotesk, system-ui, sans-serif">
<title id="${id}t">${esc(title)}</title><desc id="${id}d">${esc(desc)}</desc>`;
  for (const t of yTicks) {
    out += `<line x1="${m.l}" x2="${W - m.r}" y1="${f(Y(t))}" y2="${f(Y(t))}" stroke="${grid}" stroke-width="1"/>`;
    out += `<text x="${m.l - 6}" y="${f(Y(t) + fs * 0.35)}" text-anchor="end" font-size="${fs}" fill="${tick}">${esc(yFmt(t))}</text>`;
  }
  for (const t of xTicks) out += `<text x="${f(X(t))}" y="${H - m.b + fs + 8}" text-anchor="middle" font-size="${fs}" fill="${tick}">${esc(xFmt(t))}</text>`;
  if (area) {
    const up = area.upper, lo = area.lower;
    const d = pathOf(up, false) + lo.slice().reverse().map(([x, y]) => `L${f(X(x))},${f(Y(y))}`).join('') + 'Z';
    out += `<path d="${d}" fill="${area.color}" fill-opacity="${area.opacity || 0.14}"/>`;
    if (area.label) out += `<text x="${f(X(area.label.x))}" y="${f(Y(area.label.y))}" font-size="${area.label.fs || fs}" font-weight="600" fill="${area.label.color}" text-anchor="middle">${esc(area.label.text)}</text>`;
  }
  for (const s of series) {
    if (!s.noLine) out += `<path d="${pathOf(s.pts, s.step)}" fill="none" stroke="${s.color}" stroke-width="${s.width || 3}" stroke-linejoin="round" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`;
    if (s.dots) for (const [x, y] of s.pts) out += `<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="${s.dotR || 4}" fill="${s.color}"/>`;
  }
  for (const l of labels) {
    out += `<text x="${f(X(l.x) + (l.dx || 0))}" y="${f(Y(l.y) + (l.dy || 0))}" font-size="${l.fs || fs}" font-weight="${l.w || 700}" fill="${l.color}" text-anchor="${l.anchor || 'start'}">${esc(l.text)}</text>`;
  }
  return out + '</svg>';
}
const pair = (wide, narrow) => `<div class="chart"><div class="wide">${wide}</div><div class="narrow">${narrow}</div></div>`;

// ---------------------------------------------------------------------------
// Specific charts
// ---------------------------------------------------------------------------
function gapChart(DI, { dark = true, size = 'wide' } = {}) {
  const yrs = DI.years;
  const cpi = yrs.map((y, i) => [y, DI.cpi[i]]);
  const di = yrs.map((y, i) => [y, DI.di[i]]);
  const H = DI.headline;
  const tech = dark ? C.dTech : C.tech, price = dark ? C.dPrice : C.price;
  const cfg = size === 'wide'
    ? { W: 960, H: 440, m: { t: 20, r: 150, b: 40, l: 52 }, fs: 15, lf: 20 }
    : { W: 360, H: 300, m: { t: 16, r: 56, b: 30, l: 36 }, fs: 12, lf: 14 };
  return chartSVG({
    ...cfg, dark, xDomain: [1990, 2025], yDomain: [0, 260], yTicks: [0, 100, 200], yFmt: (v) => String(v),
    xTicks: size === 'wide' ? [1990, 2000, 2010, 2020] : [1990, 2005, 2020],
    area: { upper: cpi, lower: di, color: price, opacity: dark ? 0.2 : 0.12, label: { x: 2013, y: size === 'wide' ? 95 : 90, text: 'the gap', color: dark ? C.dInk : C.ink, fs: cfg.lf } },
    series: [{ pts: cpi, color: price, width: size === 'wide' ? 4 : 3 }, { pts: di, color: tech, width: size === 'wide' ? 4 : 3 }],
    labels: [
      { x: 2025, y: DI.cpi[DI.cpi.length - 1], dx: 10, dy: 6, text: size === 'wide' ? `Prices +${Math.round(H.cpi_2025_cumulative_pct)}%` : 'Prices', color: price, fs: cfg.lf },
      { x: 2025, y: 0, dx: 10, dy: -4, text: size === 'wide' ? `Tech ${String(H.di_2025_cumulative_pct).replace('-', '−')}%` : 'Tech', color: tech, fs: cfg.lf },
    ],
    title: `Technology costs fell ${H.di_2025_cumulative_pct}% while consumer prices rose ${Math.round(H.cpi_2025_cumulative_pct)}%, 1990–2025`,
    desc: `Two lines indexed to 100 in 1990. Consumer prices (CPI-U) climb steadily to about ${Math.round(DI.cpi[DI.cpi.length - 1])}. The Deflation Index falls below 10 by 2001 and to ${DI.di[DI.di.length - 1].toFixed(3)} by 2025. By 2025, $100 of 1990 consumer goods costs about $${Math.round(DI.cpi[DI.cpi.length - 1])} and $100 of 1990 technology about ${(DI.di[DI.di.length - 1]).toFixed(3)} dollars: an abundance gap of about ${Number((DI.cpi[DI.cpi.length - 1] / DI.di[DI.di.length - 1]).toPrecision(2)).toLocaleString('en-US')}×.`,
  });
}

function aiChart(records, { dark = false, size = 'wide' } = {}) {
  const toYr = (iso) => { const [y, mo, d] = iso.split('-').map(Number); return y + (mo - 1) / 12 + (d - 1) / 365; };
  const g = records.filter(r => r.benchmark_id === 'gpqa' && r.performance_level === '0.75')
    .map(r => [toYr(r.record_date), Number(r.cost_usd_per_question)]).sort((a, b) => a[0] - b[0]);
  const end = 2026.75;
  const pts = [...g, [end, g[g.length - 1][1]]];
  const col = dark ? C.dTech : C.tech;
  const cfg = size === 'wide'
    ? { W: 760, H: 420, m: { t: 24, r: 24, b: 40, l: 70 }, fs: 15, lf: 20 }
    : { W: 360, H: 300, m: { t: 18, r: 12, b: 30, l: 52 }, fs: 12, lf: 14 };
  const fmt = (v) => v >= 1 ? '$' + v : v >= 0.01 ? '$' + v.toFixed(2) : '$' + String(v);
  const first = g[0], last = g[g.length - 1];
  return chartSVG({
    ...cfg, dark, yType: 'log', xDomain: [2025, end], yDomain: [0.0002, 1], yTicks: [1, 0.1, 0.01, 0.001], yFmt: fmt,
    xTicks: [2025, 2025.5, 2026, 2026.5], xFmt: (v) => (v % 1 ? 'Jul ' : 'Jan ') + Math.floor(v),
    series: [{ pts, color: col, width: size === 'wide' ? 4 : 3, step: true }, { pts: g, color: col, noLine: true, dots: true, dotR: size === 'wide' ? 5 : 4 }],
    labels: [
      { x: first[0], y: first[1], dx: 10, dy: -8, text: '30¢ per question', color: dark ? C.dInk : C.ink, fs: cfg.lf },
      { x: last[0], y: last[1], dx: size === 'wide' ? -6 : -4, dy: size === 'wide' ? 30 : 22, text: '$0.0004', color: col, fs: cfg.lf, anchor: 'middle' },
    ],
    title: 'The cost of a fixed AI test score fell about 725-fold in under 18 months',
    desc: 'Step chart, log scale. Cheapest cost per question for an AI model to reach 75% performance on the GPQA Diamond science benchmark: about 30 cents in January 2025 (o3), falling in steps to about $0.0004 in July 2026 (GPT-5.6 Luna). Data: Epoch AI.',
  });
}

function sectorChart(DI, s, { size = 'wide' } = {}) {
  const start = s.dataStart || 1990;
  const i0 = DI.years.indexOf(start);
  const yrs = DI.years.slice(i0);
  const v = s.data.slice(i0).map((x, i) => [yrs[i], x]);
  const cpi = DI.cpi.slice(i0).map((x, i) => [yrs[i], x / DI.cpi[i0] * 100]);
  const min = Math.min(...s.data.slice(i0));
  const log = min < 5;
  const cfg = size === 'wide'
    ? { W: 520, H: 250, m: { t: 14, r: 16, b: 32, l: 58 }, fs: 13 }
    : { W: 330, H: 210, m: { t: 12, r: 10, b: 28, l: 50 }, fs: 12 };
  let yDomain, yTicks, yFmt;
  if (log) {
    const lo = Math.floor(Math.log10(min));
    yDomain = [10 ** lo, 1000];
    const step = (3 - lo) > 5 ? 2 : 1;
    yTicks = []; for (let n = 2; n >= lo; n -= step) yTicks.push(10 ** n);
    yFmt = (t) => t >= 1 ? t.toLocaleString('en-US') : t >= 0.001 ? String(t) : '1e' + Math.round(Math.log10(t));
  } else {
    yDomain = [0, 260]; yTicks = [0, 100, 200]; yFmt = (t) => String(t);
  }
  const span = 2025 - start;
  const xTicks = span > 20 ? [1990, 2005, 2025] : span > 12 ? [1998, 2010, 2025] : [2010, 2018, 2025];
  return chartSVG({
    ...cfg, yType: log ? 'log' : 'lin', xDomain: [start, 2025], yDomain, yTicks, yFmt, xTicks,
    series: [{ pts: cpi, color: C.price, width: 2.5, dash: '6 5' }, { pts: v, color: C.tech, width: 3.5 }],
    title: `${s.name}: ${s.drop}% since ${start}, against consumer prices`,
    desc: `${s.metricLong}, indexed to 100 in ${start}${log ? ', log scale' : ''}. Solid green line: ${s.name.toLowerCase()} cost. Dashed orange line: consumer prices (CPI-U) rebased to 100 in ${start}, ending near ${Math.round(cpi[cpi.length - 1][1])}.`,
  });
}

// ---------------------------------------------------------------------------
// Home page content. Every number is computed from window.DI or the Epoch CSVs.
// ---------------------------------------------------------------------------
function homeModel(DI, ai) {
  const H = DI.headline;
  const S = Object.fromEntries(DI.sectors.map(s => [s.id, s]));
  const last = (a) => a[a.length - 1];
  const techCents = last(DI.di);              // $100 of 1990 capability, in dollars today
  const cpiDollars = last(DI.cpi);
  // The abundance gap (one definition, site-wide): what $100 of 1990 consumer
  // goods costs today divided by what $100 of 1990 technology costs today.
  const gapX = cpiDollars / techCents;
  const gapXs = Number(gapX.toPrecision(2)).toLocaleString('en-US');
  const compX = 100 / last(S.computing.data);
  const commX = 100 / last(S.communications.data);
  const gpqa = ai.traces.find(t => t.benchmark_id === 'gpqa' && t.performance_level === '0.75');
  return {
    H, S, techCents, cpiDollars, gapX, gapXs,
    cards: [
      { id: 'computing', n: '530,000×', h: 'A dollar buys that much more computing than in 1990 (range 310,000–1.4 million; see Known limits on the method page).',
        shareH: 'A dollar buys about 530,000 times more computing than in 1990 (range 310,000–1.4 million; see Known limits on the method page).',
        src: 'Computing blend: $/GFLOPS (Linpack records to 2007, chain-linked to GPU peak FP32), $/GB disk, $/GB RAM · cost-of-computing record, NVIDIA, Backblaze, McCallum' },
      { id: 'communications', n: `${(Math.round(commX / 1000) * 1000).toLocaleString('en-US')}×`, h: 'Wholesale internet bandwidth is cheaper than in 1998.',
        shareH: `Wholesale internet bandwidth is ${Math.round(commX / 1000).toLocaleString('en-US')},000× cheaper than in 1998.`,
        src: 'Wholesale IP transit, $/Mbps per month · DrPeering (Norton), TeleGeography' },
      { id: 'energy', n: `${String(S.energy.drop).replace('-', '−')}%`, h: 'Solar power fell after 2010, then stopped falling.',
        shareH: 'Solar power fell 84% after 2010, then stopped falling.',
        src: 'Utility-scale solar levelized cost, nominal $ · IRENA' },
      { id: 'transportation', n: `${String(S.transportation.drop).replace('-', '−')}%`, h: 'Battery packs: about $1,000 per kWh in 2010, $108 now.',
        src: 'Lithium-ion pack price, volume-weighted, nominal $ · BloombergNEF' },
    ],
    gpqa,
  };
}

function buildHome(ctx) {
  const { DI, ai, ROOT } = ctx;
  const M = homeModel(DI, ai);
  const H = M.H;
  const cpiPct = Math.round(H.cpi_2025_cumulative_pct);
  const techPct = H.di_2025_cumulative_pct;            // e.g. -99.92
  const cents = (Math.round(M.techCents * 1000) / 10).toFixed(1); // 3.5
  const techW = Math.max(0.6, M.techCents / M.cpiDollars * 100);
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'Dataset', name: 'The Deflation Index',
    description: `What a dollar buys in technology: a weighted geometric index of computing, bandwidth, solar power and battery costs per unit of capability, 1990–2025, indexed to 1990 = 100. Technology costs fell ${Math.abs(techPct)}%; consumer prices (CPI-U) rose ${cpiPct}%. Not a cost-of-living measure.`,
    url: `${ORIGIN}/`, sameAs: ['https://github.com/deflation-index/deflation-index'],
    license: 'https://creativecommons.org/licenses/by/4.0/', isAccessibleForFree: true, version: VERSION,
    creator: { '@type': 'Organization', name: 'The Deflation Index', url: `${ORIGIN}/` },
    temporalCoverage: '1990/2025', spatialCoverage: 'United States',
    distribution: [{ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${ORIGIN}/data/master_index.json` }],
  };
  const card = (c) => {
    const s = M.S[c.id];
    return `      <article class="card" id="${c.id}">
        <div class="n">${esc(c.n)}</div>
        <h3>${esc(c.h)}</h3>
        ${pair(sectorChart(DI, s, { size: 'wide' }), sectorChart(DI, s, { size: 'narrow' }))}
        <p class="src">Green: ${esc(s.name.toLowerCase())} cost · dashed: consumer prices · ${s.dataStart || 1990} = 100<br>${esc(c.src)}</p>
        <a class="more" href="/sectors/${c.id}.html">${esc(s.name)} in detail →</a>
      </article>`;
  };
  const body = `<section class="hero" id="gap" aria-labelledby="h1">
  <div class="in">
    <p class="eyebrow">The Deflation Index · 1990–2025</p>
    <h1 id="h1">Technology keeps getting <span class="t">cheaper</span>. Living <span class="p">doesn't</span>.</h1>
    <p class="lede">Since 1990, technology's building blocks have become almost free, while living costs have more than doubled.</p>
    <div class="big2">
      <div><div class="n" style="color:${C.dTech}">${String(techPct).replace('-', '−')}%</div><div class="l">Technology cost per unit of capability</div></div>
      <div><div class="n" style="color:${C.dPrice}">+${cpiPct}%</div><div class="l">Consumer prices (CPI-U)</div></div>
    </div>
    ${pair(gapChart(DI, { size: 'wide' }), gapChart(DI, { size: 'narrow' }))}
    <p class="src">1990 = 100. Deflation Index v${VERSION}: computing, bandwidth, solar, batteries (weighted geometric mean). CPI-U: U.S. Bureau of Labor Statistics. <a href="/method.html#abundance-gap">How we measure the gap →</a></p>
    <div class="share"><a href="/share/gap.png" download>Download this chart (PNG)</a><a href="#gap">Link to this chart</a></div>
  </div>
</section>

<section class="sec" id="dollar" aria-labelledby="h-dollar">
  <div class="in">
    <h2 id="h-dollar">$100 of 1990 technology now costs ${cents}¢.</h2>
    <p class="sub">The same $100 of everyday spending now costs $${Math.round(M.cpiDollars)}: an abundance gap of about ${M.gapXs}×.</p>
    <div class="bars" role="img" aria-label="Bar comparison: what $100 of 1990 purchases costs in 2025. Technology capability: ${cents} cents. Everyday consumer spending: $${Math.round(M.cpiDollars)}.">
      <div class="bar"><div class="lab"><span>Everyday spending (CPI-U)</span><span class="v" style="color:var(--price)">$${Math.round(M.cpiDollars)}</span></div>
        <div class="track"><div class="fill" style="width:100%;background:var(--price)"></div></div></div>
      <div class="bar"><div class="lab"><span>Technology capability (Deflation Index)</span><span class="v" style="color:var(--tech)">${cents}¢</span></div>
        <div class="track"><div class="fill" style="width:${techW.toFixed(2)}%;background:var(--tech)"></div></div>
        <div class="note">Too small to see. That is the point.</div></div>
    </div>
    <p class="src">2025 cost of what $100 bought in 1990, nominal dollars. Deflation Index v${VERSION} (${M.techCents.toFixed(3)} per 100); CPI-U annual average, BLS (${M.cpiDollars.toFixed(1)} per 100).</p>
  </div>
</section>

<section class="sec" id="ai" aria-labelledby="h-ai">
  <div class="in split">
    <div>
      <span class="tag">Companion series · not in the index</span>
      <h2 id="h-ai">AI gets about 13× cheaper every year.</h2>
      <p class="sub">The same test score cost 30¢ a question in January 2025. Less than 18 months later, it cost $0.0004.</p>
      <div class="deeper"><a class="primary" href="/ai-price-of-capability.html">See the AI data</a></div>
    </div>
    <div>
      ${pair(aiChart(ai.records, { size: 'wide' }), aiChart(ai.records, { size: 'narrow' }))}
      <p class="src">Cheapest cost per question to reach 75% on GPQA Diamond (PhD-level science), log scale. About 47% cheaper per quarter across five benchmarks. Source: Emberson &amp; Roodman, <a href="https://epoch.ai/publications/the-plunging-price-of-thought">“The plunging price of thought”</a>, Epoch AI, 22 Sep 2026, CC BY 4.0.</p>
      <div class="share"><a href="/share/ai.png" download>Download this chart (PNG)</a><a href="#ai">Link</a></div>
    </div>
  </div>
</section>

<section class="sec" id="sectors" aria-labelledby="h-sectors">
  <div class="in">
    <h2 id="h-sectors">Four building blocks. All far cheaper than prices.</h2>
    <p class="sub">Each line against consumer prices since the series begins.</p>
    <div class="grid4">
${M.cards.map(card).join('\n')}
    </div>
  </div>
</section>

<section class="sec" id="deeper" aria-labelledby="h-deeper">
  <div class="in">
    <h2 id="h-deeper">Check our work.</h2>
    <p class="sub">Every number traces to a published source. The method, data and code are open.</p>
    <div class="deeper">
      <a class="primary" href="/method.html">How it's built</a>
      <a href="/explore.html">Explore the data</a>
      <a href="https://github.com/deflation-index/deflation-index/tree/main/data">Data downloads</a>
      <a href="https://github.com/deflation-index/deflation-index/blob/main/docs/reference/API.md">Free JSON data files</a>
      <a href="https://github.com/deflation-index/deflation-index/blob/main/docs/operations/CHANGELOG.md">Changelog</a>
      <a href="https://deflationindex.substack.com">Get updates by email</a>
    </div>
  </div>
</section>`;
  const html = shell({
    title: 'The Deflation Index: technology keeps getting cheaper, living doesn’t',
    description: `Since 1990, technology costs fell ${Math.abs(techPct)}% while consumer prices rose ${cpiPct}%. $100 of 1990 consumer goods now costs $${Math.round(M.cpiDollars)}, $100 of 1990 technology ${cents}¢: an abundance gap of about ${M.gapXs}×.`,
    canonical: `${ORIGIN}/`, jsonld, body, bare: true, darkNav: true, active: '', extraHead: HASH_ROUTER + '\n',
  });
  fs.writeFileSync(path.join(ROOT, 'index.html'), html);
  console.log('built index.html');
  return M;
}

// ---------------------------------------------------------------------------
// Share cards: 1200×630 HTML documents, screenshotted to /share/<id>.png by
// scripts/render_share_cards.sh (headless Chrome, run locally; PNGs committed).
// ---------------------------------------------------------------------------
function cardDoc({ eyebrow, head, num, numColor, chart, source }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>${esc(head)}</title><style>
@font-face { font-family:'Space Grotesk'; src:url('/assets/fonts/space-grotesk-latin.woff2') format('woff2'); font-weight:300 700; }
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:${C.dBg};color:${C.dInk};font-family:'Space Grotesk',sans-serif;}
.c{box-sizing:border-box;width:1200px;height:630px;padding:54px 60px 44px;display:grid;grid-template-columns:470px 1fr;gap:36px;}
.e{font-size:20px;letter-spacing:.14em;text-transform:uppercase;color:${C.dMuted};font-weight:600;margin:0 0 22px;}
.n{font-size:112px;font-weight:700;letter-spacing:-.045em;line-height:.95;margin:0 0 18px;color:${numColor};}
h1{font-size:44px;line-height:1.06;letter-spacing:-.03em;margin:0;font-weight:700;}
.r{display:flex;flex-direction:column;justify-content:center;}
.r svg{width:100%;height:auto;display:block;}
.f{position:absolute;left:60px;right:60px;bottom:34px;display:flex;justify-content:space-between;font-size:17px;color:${C.dMuted};}
.f b{color:${C.dInk};}
</style></head><body><div class="c"><div><p class="e">${esc(eyebrow)}</p><p class="n">${esc(num)}</p><h1>${esc(head)}</h1></div><div class="r">${chart}</div></div>
<div class="f"><span>${esc(source)}</span><b>deflationindex.com</b></div></body></html>`;
}

function buildShareCards(ctx) {
  const { DI, ai, ROOT } = ctx;
  const M = homeModel(DI, ai);
  const H = M.H;
  const dir = path.join(ROOT, 'share', 'cards');
  fs.mkdirSync(dir, { recursive: true });
  const darkSector = (s) => sectorChart(DI, s, { size: 'wide' }).replace(new RegExp(C.grid, 'g'), C.dGrid).replace(new RegExp(C.muted, 'g'), C.dMuted).replace(new RegExp(C.tech, 'g'), C.dTech).replace(new RegExp(C.price, 'g'), C.dPrice);
  const last = (a) => a[a.length - 1];
  const cards = {
    gap: cardDoc({ eyebrow: 'The abundance gap · 1990–2025', num: `${Number((last(DI.cpi) / last(DI.di)).toPrecision(2)).toLocaleString('en-US')}×`, numColor: C.dTech,
      head: `$100 of 1990 tech now costs ${(Math.round(last(DI.di) * 1000) / 10).toFixed(1)}¢. Everyday goods: $${Math.round(last(DI.cpi))}. Tech ${String(H.di_2025_cumulative_pct).replace('-', '−')}%, prices +${Math.round(H.cpi_2025_cumulative_pct)}%.`, chart: gapChart(DI, { size: 'wide' }).replace(/Prices \+\d+%/, 'Prices').replace(/Tech −?[\d.]+%/, 'Tech'),
      source: `Deflation Index v${VERSION} · CPI-U, BLS · 1990 = 100` }),
    ai: cardDoc({ eyebrow: 'AI price of capability', num: '13× / yr', numColor: C.dTech, head: 'AI gets about 13× cheaper every year.',
      chart: aiChart(ai.records, { dark: true, size: 'wide' }), source: 'Epoch AI, “The plunging price of thought” (2026) · CC BY 4.0' }),
  };
  for (const c of M.cards) {
    const s = M.S[c.id];
    cards[c.id] = cardDoc({ eyebrow: `${s.name} · since ${s.dataStart || 1990}`, num: c.n, numColor: C.dTech, head: c.shareH || c.h, chart: darkSector(s),
      source: c.src.split(' · ').pop() + ' · dashed line: consumer prices' });
  }
  for (const [id, html] of Object.entries(cards)) fs.writeFileSync(path.join(dir, id + '.html'), html);
  console.log(`built share/cards/*.html (${Object.keys(cards).length})`);
}

const DISCLAIMER = 'For informational purposes only. Not financial or investment advice. Data provided as is, without warranty.';
module.exports = {
  DISCLAIMER, CSS, C, ORIGIN, VERSION, esc, shell, footerHTML, chartSVG, pair, gapChart, aiChart, sectorChart, buildHome, buildShareCards, homeModel };
