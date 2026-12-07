#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const stale = require('./stale_patterns.cjs');
const dir = process.argv[2];
if (!dir) { console.error('usage: grep_stale.cjs <dir>'); process.exit(2); }
let hits = 0;
function walk(d) {
  for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, ent.name);
    if (ent.isDirectory()) walk(p);
    else {
      const text = fs.readFileSync(p, 'utf8');
      for (const { name, re } of stale) {
        const m = text.match(re);
        if (m) {
          console.log('HIT', path.relative(dir, p), name, '→', JSON.stringify(m[0]));
          hits++;
        }
      }
    }
  }
}
walk(dir);
process.exit(hits ? 1 : 0);
