#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — cleanup-test-products.js（测试商品清理）
 *
 * 用法:
 *   node scripts/product-file-import/cleanup-test-products.js
 *        [--created=temp/_created_products.json]   # import-file 记录的本次运行创建商品
 *        [--keep=temp/_progress.json]              # 保留 = progress 中 success 的 productId
 *        [--extra-ids=10681,10682,10683]           # 额外清理的历史测试商品
 *        [--allow]                                 # 记录删除授权（check-delete-permit --allow）
 *        [--dry-run]                               # 只列出待删除，不调用删除 API
 *
 * 目的: 保证「最终店铺商品与导入表格一致」——删除 pilot/调试产生的测试商品。
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SKILL_DIR = path.resolve(__dirname, '..', '..');
const api = require(path.join(SKILL_DIR, 'scripts/base/api-client'));

function parseArgs(argv) {
  const args = { created: null, keep: null, extraIds: [], allow: false, dryRun: false };
  for (const a of argv) {
    if (a === '--allow') args.allow = true;
    else if (a === '--dry-run') args.dryRun = true;
    else if (a.startsWith('--created=')) args.created = a.slice('--created='.length);
    else if (a.startsWith('--keep=')) args.keep = a.slice('--keep='.length);
    else if (a.startsWith('--extra-ids=')) args.extraIds = a.slice('--extra-ids='.length).split(',').map((x) => parseInt(x, 10)).filter(Boolean);
  }
  return args;
}

function loadJSON(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return fallback; }
}

function runPermitScript(allow) {
  const node = process.execPath;
  const script = path.join(SKILL_DIR, 'scripts', 'product', 'check-delete-permit.js');
  const args = allow ? ['--allow'] : [];
  try {
    const out = execFileSync(node, [script].concat(args), { encoding: 'utf8', windowsHide: true });
    return JSON.parse(out.trim());
  } catch (e) {
    return { allowed: false, error: String(e.message).slice(0, 200) };
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const createdPath = args.created ? path.resolve(args.created) : require('../base/runtime-context').tempPath('_created_products.json');
  const keepPath = args.keep ? path.resolve(args.keep) : require('../base/runtime-context').tempPath('_progress.json');

  const created = loadJSON(createdPath, { products: [] }).products || [];
  const progress = loadJSON(keepPath, { products: {} });
  const keepIds = new Set();
  for (const id of Object.keys(progress.products || {})) {
    if (progress.products[id] && progress.products[id].status === 'success' && progress.products[id].productId) {
      keepIds.add(progress.products[id].productId);
    }
  }

  const deleteSet = new Set(args.extraIds);
  for (const cp of created) {
    if (cp.product_id && !keepIds.has(cp.product_id)) deleteSet.add(cp.product_id);
  }
  const ids = Array.from(deleteSet);
  if (ids.length === 0) {
    console.log(JSON.stringify({ ok: true, message: '没有需要清理的测试商品' }, null, 2));
    process.exit(0);
  }

  if (args.dryRun) {
    console.log(JSON.stringify({ ok: true, dryRun: true, toDelete: ids }, null, 2));
    process.exit(0);
  }

  // 删除许可（会话首次需确认；--allow 记录授权）
  const permit = runPermitScript(args.allow);
  if (!permit.allowed) {
    console.log(JSON.stringify({
      ok: false, needConfirm: true,
      message: '删除未授权。请确认删除以下测试商品后重跑：node scripts/product-file-import/cleanup-test-products.js --allow --extra-ids=' + args.extraIds.join(','),
      toDelete: ids,
    }, null, 2));
    process.exit(2);
  }

  const r = await api.post('/api/skill/product/delete', { ids });
  if (r.code === 200) {
    console.log(JSON.stringify({ ok: true, deleted: ids.length, ids }, null, 2));
  } else {
    console.log(JSON.stringify({ ok: false, code: r.code, message: r.message }, null, 2));
    process.exit(1);
  }
}

main().catch((e) => { console.error('清理失败: ' + e.message); process.exit(1); });