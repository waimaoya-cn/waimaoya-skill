#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — schema-check.js（中间产物结构校验，早期拦截）
 * 用法: node scripts/product-file-import/schema-check.js --mapped=temp/_mapped.ndjson [--rules=temp/_rules.json]
 */
const fs = require('fs');
require('../base/runtime-context'); // 会话化 temp/... CLI 参数
const path = require('path');
const readline = require('readline');
const dir = __dirname;
function parseArgs(argv) { const a = { mapped: null, rules: null }; for (const x of argv) { if (x.startsWith('--mapped=')) a.mapped = x.slice(9); else if (x.startsWith('--rules=')) a.rules = x.slice(8); } return a; }
async function checkMapped(file) {
  const errors = []; let n = 0;
  const rl = readline.createInterface({ input: fs.createReadStream(file, { encoding: 'utf8' }), crlfDelay: Infinity });
  await new Promise((res, rej) => {
    rl.on('line', (l) => {
      if (!l.trim()) return;
      let p; try { p = JSON.parse(l); } catch (_) { errors.push({ line: n + 1, msg: 'JSON 解析失败' }); return; }
      n++;
      if (typeof p.title !== 'string' || !p.title.trim()) errors.push({ id: p._id, msg: '缺少 title（字符串必填）' });
      if (!Array.isArray(p.variants) || p.variants.length === 0) errors.push({ id: p._id, msg: 'variants 必须为非空数组' });
      else p.variants.forEach((v, i) => { if (v.price === undefined || v.price === '') errors.push({ id: p._id, msg: 'variants[' + i + '] 缺少 price' }); });
      if (p.images !== undefined && !Array.isArray(p.images)) errors.push({ id: p._id, msg: 'images 必须为数组' });
      if (p.options !== undefined && Array.isArray(p.options) && p.options.length > 3) errors.push({ id: p._id, msg: 'options 超过 3 个维度' });
    });
    rl.on('close', res); rl.on('error', rej);
  });
  return { n, errors };
}
async function main() {
  const args = parseArgs(process.argv.slice(2));
  const report = {};
  if (args.mapped) report.mapped = await checkMapped(path.resolve(args.mapped));
  if (args.rules) {
    try { const r = JSON.parse(fs.readFileSync(path.resolve(args.rules), 'utf8')); report.rules = { ok: r && typeof r.defaults === 'object', errors: r && typeof r.defaults === 'object' ? [] : [{ msg: 'rules 缺少 defaults 对象' }] }; }
    catch (e) { report.rules = { ok: false, errors: [{ msg: 'rules JSON 解析失败: ' + e.message }] }; }
  }
  const errs = [].concat(report.mapped ? report.mapped.errors : [], report.rules ? report.rules.errors : []);
  console.log(JSON.stringify({ ok: errs.length === 0, errors: errs.slice(0, 20), totalErrors: errs.length }, null, 2));
  process.exit(errs.length ? 2 : 0);
}
main().catch((e) => { console.error('schema-check 失败: ' + e.message); process.exit(1); });
