#!/usr/bin/env node
/** Inspect or clean WaiMaoYa runtime temp with explicit, bounded targets. */

const fs = require('fs');
const path = require('path');
const runtime = require('./runtime-context');

const args = process.argv.slice(2);
const action = args[0] || 'status';
const apply = args.includes('--apply');
const daysArg = args.find((x) => x.startsWith('--older-than-days='));
const olderThanDays = daysArg ? Number(daysArg.split('=')[1]) : 7;
const root = runtime.getTempRoot();

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file, out);
    else if (entry.isFile()) out.push(file);
  }
  return out;
}

function status() {
  const files = walk(root);
  const bytes = files.reduce((sum, file) => sum + fs.statSync(file).size, 0);
  console.log(JSON.stringify({ root, session: runtime.getSessionContext().id, files: files.length, bytes }, null, 2));
}

function clean() {
  if (!Number.isFinite(olderThanDays) || olderThanDays < 0) throw new Error('--older-than-days 必须为非负数字');
  const cutoff = Date.now() - olderThanDays * 86400000;
  const candidates = walk(root).filter((file) => fs.statSync(file).mtimeMs < cutoff);
  if (apply) {
    for (const file of candidates) fs.unlinkSync(file);
    const dirs = [];
    (function collect(dir) {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) { const child = path.join(dir, entry.name); collect(child); dirs.push(child); }
      }
    })(root);
    for (const dir of dirs) { try { if (!fs.readdirSync(dir).length) fs.rmdirSync(dir); } catch (_) {} }
  }
  console.log(JSON.stringify({ root, olderThanDays, apply, matched: candidates.length }, null, 2));
}

try {
  if (action === 'status') status();
  else if (action === 'clean') clean();
  else throw new Error('用法: temp-manager.js status | clean --older-than-days=N [--apply]');
} catch (error) {
  console.error(JSON.stringify({ code: -1, message: error.message }));
  process.exit(1);
}
