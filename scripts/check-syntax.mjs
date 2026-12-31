#!/usr/bin/env node
/**
 * SmartBox — syntax check for every JS module (no dependencies).
 * Usage: npm run check   (or: node scripts/check-syntax.mjs)
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const skip = new Set(['node_modules', '.git', 'build', 'dist', 'www']);
const files = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (skip.has(name)) continue;
    const full = join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (/\.(m?js)$/.test(name)) files.push(full);
  }
}

walk(root);
let failed = 0;
for (const file of files.sort()) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (error) {
    failed += 1;
    console.error(`✖ ${relative(root, file)}\n${String(error.stderr || error.message).trim()}\n`);
  }
}
if (failed) {
  console.error(`${failed} of ${files.length} modules failed the syntax check.`);
  process.exit(1);
}
console.log(`✔ ${files.length} modules passed the syntax check.`);
