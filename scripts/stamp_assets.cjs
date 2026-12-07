#!/usr/bin/env node
// Copy data.js and compiled bundles to /b/<name>.<sha256-10>.js and point
// explore.html at those hashed URLs. Also checks that the site version
// label is the same in site_version.json, package.json, constants.json,
// and src/data.js.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const B = path.join(ROOT, 'b');
const versions = require('../site_version.json');

function fail(msg) { console.error('stamp_assets: ' + msg); process.exit(1); }

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const constants = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/constants.json'), 'utf8'));
const dataJs = fs.readFileSync(path.join(ROOT, 'src/data.js'), 'utf8');
if (pkg.version !== versions.site) fail(`package.json version ${pkg.version} != site_version.json ${versions.site}`);
if (constants.version !== versions.site) fail(`constants.json version ${constants.version} != site_version.json ${versions.site}`);
if (!dataJs.includes(`window.DI_SITE_VERSION = '${versions.site}'`)) {
  fail(`src/data.js is missing window.DI_SITE_VERSION = '${versions.site}'`);
}
if (!dataJs.includes(`window.DI_SERIES_VERSION = '${versions.series}'`)) {
  fail(`src/data.js is missing window.DI_SERIES_VERSION = '${versions.series}'`);
}

fs.mkdirSync(B, { recursive: true });
for (const f of fs.readdirSync(B)) {
  fs.unlinkSync(path.join(B, f));
}

function hashCopy(srcRel, destBase) {
  const src = path.join(ROOT, srcRel);
  const buf = fs.readFileSync(src);
  const h = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
  const out = `${destBase}.${h}.js`;
  fs.writeFileSync(path.join(B, out), buf);
  return `/b/${out}`;
}

const urls = {
  data: hashCopy('src/data.js', 'data'),
  DIChart: hashCopy('dist/DIChart.js', 'DIChart'),
  abundance: hashCopy('dist/abundance-v2.js', 'abundance-v2'),
  pages: hashCopy('dist/abundance-v2-pages.js', 'abundance-v2-pages'),
  app: hashCopy('dist/app.js', 'app'),
};

const explorePath = path.join(ROOT, 'explore.html');
let html = fs.readFileSync(explorePath, 'utf8');
const replacements = [
  [/src="(?:\/b\/data\.[a-f0-9]+\.js|src\/data\.js)"/, `src="${urls.data}"`],
  [/src="(?:\/b\/DIChart\.[a-f0-9]+\.js|dist\/DIChart\.js)"/, `src="${urls.DIChart}"`],
  [/src="(?:\/b\/abundance-v2\.[a-f0-9]+\.js|dist\/abundance-v2\.js)"/, `src="${urls.abundance}"`],
  [/src="(?:\/b\/abundance-v2-pages\.[a-f0-9]+\.js|dist\/abundance-v2-pages\.js)"/, `src="${urls.pages}"`],
  [/src="(?:\/b\/app\.[a-f0-9]+\.js|dist\/app\.js)"/, `src="${urls.app}"`],
];
for (const [re, dest] of replacements) {
  if (!re.test(html)) fail(`explore.html has no script tag matching ${re}`);
  html = html.replace(re, dest);
}
fs.writeFileSync(explorePath, html);
console.log('stamped explore.html →', urls);
