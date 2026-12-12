#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — verify-import.js（导入后核对：店铺商品 vs 期望数据）
 *
 * 用法:
 *   node scripts/product-file-import/verify-import.js
 *        [--created=temp/_created_products.json]   # import-file 记录的创建商品（含 _id/product_id）
 *        [--expect=temp/testdata/_expect.json]     # 期望数据: {"products":[{_id,title,expectImport,price,skuPrefix,variants,images}]}
 *        [--out=temp/_verify_report.json]
 *
 * 核对维度: title / 变体数 / 首变体价格 / SKU 前缀 / 图片数；并断言不应导入的商品未入库。
 */

const fs = require('fs');
const path = require('path');

const SKILL_DIR = path.resolve(__dirname, '..', '..');
const api = require(path.join(SKILL_DIR, 'scripts/base/api-client'));

function parseArgs(argv) {
  const args = { created: null, expect: null, out: null, scope: null };
  for (const a of argv) {
    if (a.startsWith('--created=')) args.created = a.slice('--created='.length);
    else if (a.startsWith('--expect=')) args.expect = a.slice('--expect='.length);
    else if (a.startsWith('--out=')) args.out = a.slice('--out='.length);
    else if (a.startsWith('--scope=')) args.scope = a.slice('--scope='.length);
  }
  return args;
}

function loadJSON(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return fallback; }
}

async function fetchAllProducts() {
  const list = [];
  let page = 1;
  let totalPage = 1;
  do {
    const r = await api.get('/api/skill/product/list?pageNum=' + page + '&pageSize=100');
    if (r.code !== 200 || !r.data) throw new Error('商品列表获取失败: ' + (r.message || JSON.stringify(r).slice(0, 200)));
    list.push(...(r.data.list || []));
    totalPage = r.data.totalPage || 1;
    page++;
  } while (page <= totalPage && page <= 100);
  return list;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const createdPath = args.created ? path.resolve(args.created) : require('../base/runtime-context').tempPath('_created_products.json');
  const expectPath = args.expect ? path.resolve(args.expect) : require('../base/runtime-context').tempPath('testdata', '_expect.json');
  const outPath = args.out ? path.resolve(args.out) : require('../base/runtime-context').tempPath('_verify_report.json');

  let created = loadJSON(createdPath, { products: [] }).products || [];
  if (args.scope) { const set = new Set(args.scope.split(',').map((x) => x.trim()).filter(Boolean)); created = created.filter((c) => set.has(String(c._id))); }
  const expect = loadJSON(expectPath, { products: [] }).products || [];
  const products = await fetchAllProducts();
  const byId = new Map(products.map((p) => [p.id, p]));

  const results = [];
  let okCount = 0;
  for (const ex of expect) {
    const entry = { _id: ex._id, title: ex.title, expectImport: ex.expectImport !== false };
    if (!entry.expectImport) {
      const found = created.find((c) => c._id === ex._id);
      entry.status = found ? 'FAIL-不应导入但已创建' : 'ok-未导入';
      if (!found) okCount++;
      results.push(entry);
      continue;
    }
    const cr = created.find((c) => c._id === ex._id);
    if (!cr || !cr.product_id) {
      entry.status = 'FAIL-应导入但未创建';
      results.push(entry);
      continue;
    }
    const p = byId.get(cr.product_id);
    if (!p) {
      entry.status = 'FAIL-创建记录存在但店铺查不到';
      entry.product_id = cr.product_id;
      results.push(entry);
      continue;
    }
    const diffs = [];
    const expTitle = String(ex.title || '').slice(0, 190); // 店铺标题上限（实测 190）
    if (ex.title && String(p.title) !== expTitle) diffs.push('title');
    const vcount = (p.variants || []).length;
    if (ex.variants !== undefined && vcount !== ex.variants) diffs.push('variants(' + vcount + '!=' + ex.variants + ')');
    const v0 = (p.variants || [])[0];
    if (ex.price !== undefined && v0 && Math.abs(parseFloat(v0.price) - parseFloat(ex.price)) > 0.001) diffs.push('price(' + v0.price + '!=' + ex.price + ')');
    if (ex.skuPrefix !== undefined && v0 && !String(v0.sku || '').startsWith(ex.skuPrefix)) diffs.push('skuPrefix');
    const icount = (p.images || []).length;
    if (ex.images !== undefined && icount !== ex.images) diffs.push('images(' + icount + '!=' + ex.images + ')');
    entry.status = diffs.length ? 'MISMATCH-' + diffs.join(',') : 'ok';
    entry.product_id = cr.product_id;
    entry.variants = vcount;
    entry.price = v0 ? v0.price : null;
    entry.sku = v0 ? v0.sku : null;
    entry.images = icount;
    if (!diffs.length) okCount++;
    results.push(entry);
  }

  const createdUnexpected = created.filter((c) => !expect.some((e) => e._id === c._id));
  const report = {
    generatedAt: new Date().toISOString(),
    total: results.length,
    ok: okCount,
    fail: results.length - okCount,
    createdCount: created.length,
    unexpectedCreated: createdUnexpected,
    results,
  };
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({
    ok: okCount === results.length, okCount,
    total: results.length, ok: okCount, fail: results.length - okCount,
    unexpectedCreated: createdUnexpected.length,
    report: outPath,
  }, null, 2));
}

main().catch((e) => { console.error('核对失败: ' + e.message); process.exit(1); });