/* eslint-disable */
/**
 * 实体查重工具（创建前置查重，防 handle 随机后缀 / 重复创建）
 * 创建 page / collection / blog_collection 前先查重：
 *   - findByHandle：按 handle 精确匹配（优先）
 *   - findByTitle：按 title 精确匹配（兜底）
 * 已存在 → 返回 { exists:true, id, item }，应走 update 而非重复 create（避免 handle 冲突自动追加随机后缀）。
 * 用法：
 *   const el = require('./entity-lookup');
 *   const r = await el.findByHandle('page', 'faqs');
 */
const path = require('path');
const api = require(path.join(__dirname, '..', 'base', 'api-client'));

const LIST_PATHS = {
  page: '/api/skill/page/list',
  collection: '/api/skill/product-collection/list',
  blog_collection: '/api/skill/blog-collection/list',
  blog_article: '/api/skill/blog-article/list',
};

async function fetchAll(listPath, pageSize) {
  const out = [];
  let page = 1;
  let total = null;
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

async function findByHandle(type, handle) {
  const p = LIST_PATHS[type];
  if (!p) throw new Error('unknown type: ' + type);
  const items = await fetchAll(p, 100);
  const it = items.find((x) => String(x.handle || '') === String(handle || ''));
  return it ? { exists: true, id: it.id, item: it } : { exists: false, id: null, item: null };
}

async function findByTitle(type, title) {
  const p = LIST_PATHS[type];
  if (!p) throw new Error('unknown type: ' + type);
  const items = await fetchAll(p, 100);
  const it = items.find((x) => String(x.title || '').trim().toLowerCase() === String(title || '').trim().toLowerCase());
  return it ? { exists: true, id: it.id, item: it } : { exists: false, id: null, item: null };
}

module.exports = { findByHandle, findByTitle, LIST_PATHS };

// CLI：node entity-lookup.js <page|collection|blog_collection|blog_article> <handle>
if (require.main === module) {
  const [, , type, handle] = process.argv;
  if (!type || !handle) { console.error('用法: node entity-lookup.js <page|collection|blog_collection|blog_article> <handle>'); process.exit(1); }
  findByHandle(type, handle).then((r) => { console.log(JSON.stringify(r)); process.exit(r.exists ? 0 : 2); }).catch((e) => { console.error('ERROR: ' + e.message); process.exit(1); });
}
