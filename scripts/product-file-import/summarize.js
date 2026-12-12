#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — summarize.js（统计摘要 + 分层抽样）
 *
 * 用法:
 *   node scripts/product-file-import/summarize.js temp/_parsed.ndjson
 *        [--sample=50] [--anomalies=20] [--rate=0.01] [--seed=42] [--out=temp/_summary.json]
 *
 * 输出（AI 只读此摘要，禁止通读大文件）:
 *   schema/统计/缺失率/字段值分布/编码信息/分层样本（head/random/boundary）
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const SKILL_DIR = path.resolve(__dirname, '..', '..');

function parseArgs(argv) {
  const args = { sample: 50, anomalies: 20, rate: 0.01, seed: 42, out: null };
  const pos = [];
  for (const a of argv) {
    if (a.startsWith('--sample=')) args.sample = parseInt(a.slice('--sample='.length), 10) || 50;
    else if (a.startsWith('--anomalies=')) args.anomalies = parseInt(a.slice('--anomalies='.length), 10) || 20;
    else if (a.startsWith('--rate=')) args.rate = parseFloat(a.slice('--rate='.length)) || 0.01;
    else if (a.startsWith('--seed=')) args.seed = parseInt(a.slice('--seed='.length), 10) || 42;
    else if (a.startsWith('--out=')) args.out = a.slice('--out='.length);
    else pos.push(a);
  }
  args.file = pos[0];
  return args;
}

// 确定性哈希（xorshift 简化，用于抽样种子）
function hashNum(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function sampleType(v) {
  if (v === '' || v === null || v === undefined) return 'empty';
  if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'number';
  if (!isNaN(Number(String(v).replace(/[,¥$€£\s]/g, ''))) && String(v).trim() !== '') return 'numeric-string';
  return 'string';
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file) {
    console.error('用法: node scripts/product-file-import/summarize.js temp/_parsed.ndjson [--sample=50] [--rate=0.01] [--out=temp/_summary.json]');
    process.exit(1);
  }
  const src = path.resolve(args.file);
  if (!fs.existsSync(src)) { console.error('文件不存在: ' + src); process.exit(1); }

  const colStats = {};
  const head = [];
  const reservoir = [];
  const boundary = []; // 缺失最多的行
  let meta = null;
  let rowCount = 0;
  let skipMeta = false;

  const getCol = (name) => {
    if (!colStats[name]) {
      colStats[name] = {
        missing: 0, missingRate: 0, types: {}, distinct: 0,
        top: {}, topList: [], numeric: { min: null, max: null },
      };
    }
    return colStats[name];
  };

  const rl = readline.createInterface({ input: fs.createReadStream(src, { encoding: 'utf8' }), crlfDelay: Infinity });
  await new Promise((res, rej) => {
    rl.on('line', (l) => {
      if (!l.trim()) return;
      let j;
      try { j = JSON.parse(l); } catch (_) { return; }
      if (j.type === 'meta' && !meta) { meta = j; return; }
      if (j.type !== 'row' || !j.values) return;
      rowCount++;
      const keys = Object.keys(j.values);
      for (const k of keys) {
        const c = getCol(k);
        const v = j.values[k];
        if (v === '' || v === null || v === undefined) { c.missing++; continue; }
        const t = sampleType(v);
        c.types[t] = (c.types[t] || 0) + 1;
        c.distinct++;
        const key = String(v);
        c.top[key] = (c.top[key] || 0) + 1;
        if (Object.keys(c.top).length > 500) {
          // distinct 过大：仅保留计数（清空前保留）
          const allKeys = Object.keys(c.top);
          const half = allKeys.slice(0, allKeys.length / 2);
          for (const hk of half) delete c.top[hk];
        }
        if (t === 'number' || t === 'numeric-string') {
          const n = Number(String(v).replace(/[,¥$€£\s]/g, ''));
          if (!isNaN(n)) {
            if (c.numeric.min === null || n < c.numeric.min) c.numeric.min = n;
            if (c.numeric.max === null || n > c.numeric.max) c.numeric.max = n;
          }
        }
      }
      if (head.length < args.sample) head.push({ _row: j._row, values: j.values });
      // 随机抽样（蓄水池，确定性种子）
      const rnd = (hashNum(j._row + ':' + args.seed) % 100000) / 100000;
      if (reservoir.length < args.sample) {
        reservoir.push({ _row: j._row, values: j.values });
      } else if (rnd < args.sample / rowCount) {
        reservoir[Math.floor(rnd * args.sample) % args.sample] = { _row: j._row, values: j.values };
      }
      // 边界：缺失最多的前 5 行
      const missingN = keys.filter((k) => j.values[k] === '' || j.values[k] === null || j.values[k] === undefined).length;
      if (boundary.length < 5 || missingN > boundary[boundary.length - 1].missing) {
        boundary.push({ _row: j._row, missing: missingN, values: j.values });
        boundary.sort((a, b) => b.missing - a.missing);
        if (boundary.length > 5) boundary.pop();
      }
    });
    rl.on('close', res);
    rl.on('error', rej);
  });

  for (const k of Object.keys(colStats)) {
    const c = colStats[k];
    c.missingRate = rowCount ? +(c.missing / rowCount).toFixed(4) : 0;
    const topArr = Object.entries(c.top).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([v, n]) => ({ value: v, count: n }));
    c.topList = topArr;
    delete c.top;
  }

  const sampleSize = Math.max(args.sample, Math.min(500, Math.ceil(rowCount * args.rate) || 0));
  const summary = {
    source: src,
    format: meta ? meta.format : null,
    encoding: meta ? meta.encoding : null,
    encodingConfidence: meta ? meta.encodingConfidence : null,
    decodeErrors: meta ? meta.decodeErrors : null,
    repaired: meta ? meta.repaired : null,
    garbled: meta ? meta.garbled : null,
    garbledSamples: meta ? meta.garbledSamples : [],
    sheet: meta ? meta.sheet : null,
    sheets: meta ? meta.sheets : [],
    headers: meta ? meta.headers : [],
    note: meta ? meta.note : '',
    rowCount,
    sampleRate: args.rate,
    sampleSize,
    columnStats: colStats,
    samples: {
      head,
      random: reservoir.slice(0, args.sample),
      boundary: boundary.map((b) => ({ _row: b._row, missing: b.missing, values: b.values })),
    },
  };
  const outPath = args.out ? path.resolve(args.out) : require('../base/runtime-context').tempPath('_summary.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(summary, null, 2), 'utf8');
  console.log(JSON.stringify({
    ok: true, out: outPath, format: summary.format, encoding: summary.encoding,
    garbled: summary.garbled, rowCount, columns: Object.keys(colStats).length,
    head: head.length, random: reservoir.length, boundary: boundary.length,
  }, null, 2));
}

main().catch((e) => { console.error('摘要生成失败: ' + e.message); process.exit(1); });
