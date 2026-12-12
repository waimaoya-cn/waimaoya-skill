#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — split-products.js（商品切分：多行聚合 + 空值继承）
 *
 * 用法:
 *   node scripts/product-file-import/split-products.js temp/_parsed.ndjson --key=<关联字段列名>
 *        [--out=temp/_grouped.ndjson] [--report=temp/_split_report.json]
 *
 * 规则:
 *   - 按关联字段（商品ID/Handle/编码等）聚合多行为一个商品
 *   - 关联字段为空的行继承上一个非空值（首行商品信息 + 后续变体/图片行）
 *   - 无法确定关联字段时全部标记待审查（由 AI 确认切分键）
 */
const fs = require('fs');
require('../base/runtime-context'); // 会话化 temp/... CLI 参数
const path = require('path');
const readline = require('readline');

function parseArgs(argv) {
  const args = { key: null, out: null, report: null };
  const pos = [];
  for (const a of argv) {
    if (a.startsWith('--key=')) args.key = a.slice('--key='.length);
    else if (a.startsWith('--out=')) args.out = a.slice('--out='.length);
    else if (a.startsWith('--report=')) args.report = a.slice('--report='.length);
    else pos.push(a);
  }
  args.file = pos[0];
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file || !args.key) {
    console.error('用法: node scripts/product-file-import/split-products.js temp/_parsed.ndjson --key=<关联字段列名> [--out=...] [--report=...]');
    process.exit(1);
  }
  const groups = new Map();
  const order = [];
  let lastKey = '';
  let rows = 0;
  let inherited = 0;
  const rl = readline.createInterface({ input: fs.createReadStream(path.resolve(args.file), { encoding: 'utf8' }), crlfDelay: Infinity });
  await new Promise((res, rej) => {
    rl.on('line', (l) => {
      if (!l.trim()) return;
      let j; try { j = JSON.parse(l); } catch (_) { return; }
      if (j.type !== 'row' || !j.values) return;
      rows++;
      const v = j.values;
      let key = String(v[args.key] || '').trim();
      if (!key) key = lastKey; else { lastKey = key; if (key !== lastKey) {} }
      if (!key) return; // 首行无关联值且无继承 → 丢弃（待审查，报告中计数）
      if (!groups.has(key)) { groups.set(key, []); order.push(key); }
      else inherited++;
      groups.get(key).push(v);
    });
    rl.on('close', res); rl.on('error', rej);
  });

  const out = args.out ? path.resolve(args.out) : path.join(path.dirname(path.resolve(args.file)), '_grouped.ndjson');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const ws = fs.createWriteStream(out, { encoding: 'utf8' });
  let gi = 0;
  for (const key of order) {
    gi++;
    ws.write(JSON.stringify({ type: 'group', _id: 'g' + gi, key, rows: groups.get(key) }) + '\n');
  }
  await new Promise((res) => ws.end(res));
  const report = { key: args.key, groups: order.length, rows, inheritedRows: inherited, out };
  const reportPath = args.report ? path.resolve(args.report) : path.join(path.dirname(out), '_split_report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify(report, null, 2));
}

main().catch((e) => { console.error('切分失败: ' + e.message); process.exit(1); });
