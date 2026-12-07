#!/usr/bin/env node
'use strict';
/**
 * Render share/cards/<id>.html -> share/<id>.png and the OG card SVG ->
 * assets/logo/marks/di_og_card.png, 1200x630.
 * One Chrome via puppeteer-core (headless 'new'), unique --user-data-dir,
 * networkidle0, 20 s timeout per page. Bare `chrome --screenshot` hangs here.
 *
 *   npm run build && node scripts/render_share_cards.cjs
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawnSync } = require('child_process');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..');
const chrome = process.env.CHROME || ['google-chrome', 'chromium', 'chromium-browser']
  .map(n => spawnSync('bash', ['-lc', `command -v ${n}`], { encoding: 'utf8' }).stdout.trim()).find(Boolean);
const TYPES = { '.html': 'text/html', '.svg': 'image/svg+xml', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'di-cards-'));
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', userDataDir,
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--disable-dev-shm-usage'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
    const jobs = fs.readdirSync(path.join(ROOT, 'share/cards')).filter(f => f.endsWith('.html'))
      .map(f => [`/share/cards/${f}`, `share/${path.basename(f, '.html')}.png`]);
    jobs.push(['/assets/logo/marks/di_og_card.svg', 'assets/logo/marks/di_og_card.png']);
    for (const [url, out] of jobs) {
      await page.goto(base + url, { waitUntil: 'networkidle0', timeout: 20000 });
      await page.evaluate(() => document.fonts && document.fonts.ready);
      await page.screenshot({ path: path.join(ROOT, out), clip: { x: 0, y: 0, width: 1200, height: 630 } });
      console.log(out);
    }
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exit(1); });
