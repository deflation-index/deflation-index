#!/usr/bin/env node
'use strict';
/**
 * Headless-render every public route (including /explore hash routes)
 * and grep the DOM for stale figures.
 *
 * Chrome's bare --dump-dom can hang on this site. This script launches
 * one Chrome via puppeteer-core (headless: 'new'), visits each URL in
 * the same browser, and always uses a unique --user-data-dir.
 *
 *   node scripts/render_routes.cjs http://127.0.0.1:8765
 *   node scripts/render_routes.cjs https://preview.pages.dev
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const stale = require('./stale_patterns.cjs');

const BASE = (process.argv[2] || '').replace(/\/$/, '');
if (!BASE) { console.error('usage: render_routes.cjs <base-url>'); process.exit(2); }

function which(cmds) {
  for (const c of cmds) {
    if (process.env[c] && fs.existsSync(process.env[c])) return process.env[c];
  }
  for (const name of ['google-chrome', 'chromium', 'chromium-browser', 'chrome']) {
    const r = spawnSync('bash', ['-lc', `command -v ${name}`], { encoding: 'utf8' });
    if (r.status === 0 && r.stdout.trim()) return r.stdout.trim();
  }
  return null;
}

async function httpCode(url) {
  try {
    const res = await fetch(url, { method: 'GET', redirect: 'manual' });
    return res.status;
  } catch {
    return 0;
  }
}

(async () => {
  const chrome = which(['CHROME', 'PUPPETEER_EXECUTABLE_PATH']);
  if (!chrome) {
    console.error('FAIL: no Chrome/Chromium in PATH (or CHROME / PUPPETEER_EXECUTABLE_PATH)');
    process.exit(1);
  }
  console.log(`== render_routes against ${BASE} ==`);
  console.log(`chrome: ${chrome}`);

  const exCode = await httpCode(BASE + '/explore');
  const explorePath = (exCode === 200 || exCode === 308 || exCode === 301 || exCode === 302)
    ? '/explore' : '/explore.html';
  if (explorePath !== '/explore') console.log(`NOTE: /explore returned ${exCode}; using ${explorePath}`);
  else console.log(`using ${explorePath} (HTTP ${exCode})`);

  const routes = [
    '/',
    '/method.html',
    explorePath,
    explorePath + '#/home',
    explorePath + '#/explore',
    explorePath + '#/method',
    explorePath + '#/sectors',
    explorePath + '#/sectors/computing',
    explorePath + '#/sectors/communications',
    explorePath + '#/sectors/energy',
    explorePath + '#/sectors/transportation',
    '/sectors/',
    '/sectors/computing.html',
    '/sectors/communications.html',
    '/sectors/energy.html',
    '/sectors/transportation.html',
    '/ai-price-of-capability.html',
    '/legal',
  ];

  const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'di-pw-'));
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'di-render-'));
  let failed = 0;
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', `--user-data-dir=${ud}`],
    timeout: 20000,
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  try {
    for (const route of routes) {
      const url = BASE + route;
      const t0 = Date.now();
      try {
        await page.goto(url, { waitUntil: 'networkidle0', timeout: 20000 });
        // Hash-route views need a tick after React paints.
        if (route.includes('#')) await new Promise(r => setTimeout(r, 400));
        const html = await page.content();
        const name = route.replace(/[/?#]/g, '_') || '_home';
        fs.writeFileSync(path.join(outDir, name + '.html'), html);
        console.log(`rendered ${url} (${html.length} bytes, ${Date.now() - t0}ms)`);
        if (html.length < 2000) {
          console.error(`  FAIL: dump too small for ${url}`);
          failed++;
        }
        if (!html.includes('For informational purposes only. Not financial or investment advice. Data provided as is, without warranty.') || !/href="\/legal"/.test(html)) {
          console.error(`  FAIL: footer disclaimer or /legal link missing on ${route}`);
          failed++;
        }
        for (const { name: pname, re } of stale) {
          const m = html.match(re);
          if (m) {
            console.error(`  HIT ${route} ${pname} → ${JSON.stringify(m[0])}`);
            failed++;
          }
        }
      } catch (err) {
        console.error(`FAIL render ${url}: ${err.message}`);
        failed++;
      }
    }
  } finally {
    await browser.close();
    fs.rmSync(ud, { recursive: true, force: true });
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  if (failed) {
    console.error(`render_routes: FAILED (${failed})`);
    process.exit(1);
  }
  console.log('render_routes: OK');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
