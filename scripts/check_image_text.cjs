#!/usr/bin/env node
'use strict';
// Check that every listed PNG/SVG is backed by a text source (SVG, HTML
// share card, or sidecar) that contains the expected figures and none of
// the stale patterns. Used by smoke_test.cjs; can also be run on its own.
const fs = require('fs');
const path = require('path');
const stale = require('./stale_patterns.cjs');

const ROOT = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'image_text_manifest.json'), 'utf8'));
let failed = 0;
function fail(msg) { console.error('FAIL', msg); failed++; }
function ok(msg) { console.log('PASS', msg); }

for (const [file, spec] of Object.entries(manifest)) {
  if (file.startsWith('_')) continue;
  const abs = path.join(ROOT, file);
  if (!fs.existsSync(abs)) { fail(`${file} missing`); continue; }
  const sources = [];
  if (file.endsWith('.svg') || file.endsWith('.html') || file.endsWith('.txt')) sources.push(file);
  if (spec.source) sources.push(spec.source);
  if (spec.sidecar) sources.push(spec.sidecar);
  if (!sources.length) { fail(`${file}: no text source`); continue; }
  for (const src of sources) {
    const text = fs.readFileSync(path.join(ROOT, src), 'utf8');
    for (const needle of (spec.must_contain || [])) {
      if (!text.includes(needle)) fail(`${file} via ${src}: missing ${JSON.stringify(needle)}`);
      else ok(`${file} via ${src}: has ${JSON.stringify(needle)}`);
    }
    for (const needle of (spec.must_not_contain || [])) {
      if (text.includes(needle)) fail(`${file} via ${src}: still has ${JSON.stringify(needle)}`);
    }
    for (const { name, re } of stale) {
      const m = text.match(re);
      if (m) fail(`${src}: stale ${name} → ${JSON.stringify(m[0])}`);
    }
  }
  ok(`${file} present`);
}

if (require.main === module) {
  if (failed) { console.error(`\n${failed} image-text check(s) failed`); process.exit(1); }
  console.log('\nimage-text checks passed');
}
module.exports = { failed };
