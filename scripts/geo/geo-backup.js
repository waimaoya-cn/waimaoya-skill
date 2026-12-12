#!/usr/bin/env node
/**
 * 商品数据快照 / 回滚（GEO 工作流商品优化专用）
 * 注意：商品 handle 改动时**不创建任何 URL 重定向**（用户规则），旧 URL 直接失效；
 *       因此快照/回滚只处理商品 5 字段 + handle，不涉及 redirect。
 * --snapshot --data=<product-ids.json> --out=<backup.json> [--concurrency=5]
 *   快照每商品 { id, handle, title, body_html, meta_title, meta_keywords, meta_description, snapshotAt }
 * --rollback --data=<backup.json>
 *   按快照恢复字段（仅恢复快照中存在的字段）
 * 用法: node scripts/geo/geo-backup.js --snapshot --data=ids.json --out=backup.json
 *      node scripts/geo/geo-backup.js --rollback --data=backup.json
 */
'use strict';
const path = require('path');
const fs = require('fs');
const api = require(path.join(__dirname, '..', '..', 'scripts', 'base', 'api-client'));

const FIELDS = ['handle', 'title', 'body_html', 'meta_title', 'meta_keywords', 'meta_description'];

function getArg(args, name, def) { const a = args.find(x => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }
function hasFlag(args, name) { return args.includes('--' + name); }

async function worker(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function run() { while (idx < items.length) { const i = idx++; results[i] = await fn(items[i], i); } }
  const ws = [];
  for (let w = 0; w < Math.min(concurrency, items.length || 1); w++) ws.push(run());
  await Promise.all(ws);
  return results;
}

async function snapshot(ids, outPath, concurrency) {
  const rows = await worker(ids, concurrency, async (id) => {
    try {
      const r = await api.request('GET', '/api/skill/product/info?id=' + id);
      if (r.code !== 200) return { id, error: 'info failed: ' + (r.message || r.code) };
      const d = r.data || {};
      const row = { id, snapshotAt: new Date().toISOString() };
      for (const f of FIELDS) if (d[f] !== undefined) row[f] = d[f];
      return row;
    } catch (e) { return { id, error: (e.message || String(e)).slice(0, 120) }; }
  });
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify({ at: new Date().toISOString(), rows }, null, 2), 'utf8');
  const errs = rows.filter(r => r.error);
  console.log('快照完成: ' + rows.length + ' 条，失败 ' + errs.length);
  console.log('快照文件: ' + outPath);
  return errs.length ? 2 : 0;
}

async function rollback(rows) {
  const results = await worker(rows, 5, async (row) => {
    try {
      const r = await api.request('GET', '/api/skill/product/info?id=' + row.id);
      if (r.code !== 200) return { id: row.id, error: 'info failed' };
      const info = r.data || {};
      const product = Object.assign({}, info);
      for (const k of ['variants', 'images', 'videos', 'options', 'merge_images', 'glasses', 'collection_ids', 'tags', 'label_ids', 'productattr_info']) delete product[k];
      let changed = false;
      for (const f of FIELDS) {
        if (row[f] !== undefined) { product[f] = row[f]; changed = true; }
      }
      if (!changed) return { id: row.id, skipped: true };
      const body = { product, variants: Array.isArray(info.variants) ? info.variants : [] };
      for (const k of ['images', 'videos', 'options', 'merge_images', 'glasses', 'collection_ids', 'tags', 'label_ids', 'productattr_info']) if (info[k] !== undefined) body[k] = info[k];
      const up = await api.post('/api/skill/product/update', body);
      if (up.code !== 200) return { id: row.id, error: 'update failed: ' + (up.message || up.code) };
      return { id: row.id, restored: true };
    } catch (e) { return { id: row.id, error: (e.message || String(e)).slice(0, 120) }; }
  });
  const failed = results.filter(r => r.error);
  console.log('回滚完成: 成功 ' + results.filter(r => r.restored || r.skipped).length + '，失败 ' + failed.length);
  failed.slice(0, 30).forEach(f => console.log('  ❌ ' + f.id + ': ' + f.error));
  return failed.length ? 2 : 0;
}

async function main() {
  const args = process.argv.slice(2);
  const concurrency = parseInt(getArg(args, 'concurrency', '5'), 10) || 5;
  if (hasFlag(args, 'snapshot')) {
    const dataPath = getArg(args, 'data', '');
    const outPath = getArg(args, 'out', '');
    if (!dataPath || !fs.existsSync(dataPath) || !outPath) { console.error('--snapshot 需要 --data=<ids.json> 与 --out=<backup.json>'); process.exit(1); }
    const ids = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    process.exit(await snapshot(Array.isArray(ids) ? ids : ids.ids, outPath, concurrency));
  }
  if (hasFlag(args, 'rollback')) {
    const dataPath = getArg(args, 'data', '');
    if (!dataPath || !fs.existsSync(dataPath)) { console.error('--rollback 需要 --data=<backup.json>'); process.exit(1); }
    const backup = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    process.exit(await rollback(backup.rows || backup));
  }
  console.error('用法: geo-backup.js --snapshot|--rollback ...');
  process.exit(1);
}

main().catch(e => { console.error(e); process.exit(1); });
