/* eslint-disable */
/**
 * 模版装修-专辑商品数量补齐（v5.3：不足则补，不跳过）
 * 规则（relevance 排序，禁止硬凑不相关商品）:
 *   ① 标题关键词匹配主题（men/women/quartz/mechanical/minimalist/luxury/sport/gift/watch…）
 *   ② 手表相关基础分（watch/timepiece/strap/band/accessory）
 *   仍不足 min → degraded 标注（调用方降级：换绑达标专辑或保留+提示待补充真实商品）
 * 用法: node scripts/theme/ensure-collection-products.js --collection=<id> [--min=6]
 */
const path = require('path');
const api = require('../base/api-client');

function getArg(args, name, def) { const a = args.find((x) => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }

async function fetchAll(listPath, pageSize) {
  const out = [];
  let page = 1, total = null;
  while (true) {
    const r = await api.request('GET', listPath + '?pageNum=' + page + '&pageSize=' + pageSize);
    if (r.code !== 200) break;
    const d = r.data || {};
    const list = d.list || d.data || [];
    out.push(...list);
    total = d.total != null ? d.total : out.length;
    if (out.length >= total || list.length === 0) break;
    page += 1;
  }
  return out;
}

function relevanceScore(title, theme) {
  const t = String(title || '').toLowerCase();
  const words = String(theme || '').toLowerCase().split(/[\s,'&()\/-]+/).filter(Boolean);
  let s = 0;
  for (const w of words) if (w.length >= 2 && t.includes(w)) s += 3;
  if (/(watch|timepiece|strap|band|accessor|clock)/.test(t)) s += 2;
  return s;
}

async function ensureCollectionCount(collectionId, min) {
  min = min || 6;
  const info = await api.request('GET', '/api/skill/product-collection/info?id=' + collectionId);
  const d = info.data || {};
  const theme = d.title || d.name || '';
  let cur = [];
  const products = d.products || d.product_list || d.productIds || d.product_ids || (d.collection && (d.collection.products || d.collection.product_ids));
  if (Array.isArray(products)) cur = products;
  const curIds = new Set(cur.map((p) => Number((p && (p.id || p.product_id)) || p)));
  if (curIds.size >= min) return { ok: true, collectionId, count: curIds.size, added: 0, degraded: false, theme };
  const all = await fetchAll('/api/skill/product/list', 100);
  const pool = all
    .filter((p) => !curIds.has(Number(p.id)))
    .map((p) => ({ id: Number(p.id), title: p.title || '', score: relevanceScore(p.title, theme) }))
    .sort((a, b) => b.score - a.score);
  const added = [];
  for (const p of pool) {
    if (curIds.size >= min) break;
    if (p.score <= 0) break; // 相关性耗尽，不硬凑
    added.push(p.id);
    curIds.add(p.id);
  }
  if (added.length) {
    const r = await api.post('/api/skill/product-collection/update-collect-product?collection_id=' + collectionId, { collection_id: collectionId, add_product_ids: added });
    if (r.code !== 200) throw new Error('update-collect-product: ' + r.message);
  }
  const count = curIds.size;
  const degraded = count < min;
  console.log('📦 专辑 ' + collectionId + ' (' + theme + '): ' + count + ' 商品' + (added.length ? '（新增 ' + added.length + '）' : '') + (degraded ? ' ⚠️ 相关商品不足(' + min + ')，待补充真实商品' : ' ✅ 达标'));
  return { ok: true, collectionId, count, added: added.length, degraded, theme };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const collectionId = parseInt(getArg(args, 'collection', ''), 10);
  const min = parseInt(getArg(args, 'min', '6'), 10) || 6;
  if (!collectionId) { console.error('用法: node scripts/theme/ensure-collection-products.js --collection=<id> [--min=6]'); process.exit(1); }
  ensureCollectionCount(collectionId, min).then((r) => { console.log(JSON.stringify(r)); process.exit(r.degraded ? 3 : 0); }).catch((e) => { console.error('ERROR: ' + e.message); process.exit(1); });
}
module.exports = { ensureCollectionCount, relevanceScore };
