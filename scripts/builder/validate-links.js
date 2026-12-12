/* eslint-disable */
/**
 * 智能建站-菜单链接校验
 * 校验菜单每个子项链接可达：专辑/商品/页面/博客真实存在，固定链接类型合法，自定义 URL 非空
 * 用法：node scripts/builder/validate-links.js [--data=temp/site-builder/site-data.json]
 * 退出码：0 全部通过；1 存在断链
 */
const path = require('path');
const fs = require('fs');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const api = require('../base/api-client');

function walk(items, out) {
  for (const it of items || []) {
    out.push(it);
    if (it.child && it.child.length) walk(it.child, out);
  }
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  const getArg = (n) => { const a = args.find((x) => x.startsWith('--' + n + '=')); return a ? a.split('=').slice(1).join('=') : null; };
  const dataFile = getArg('data') || require('../base/runtime-context').tempPath('site-builder', 'site-data.json');
  if (!fs.existsSync(dataFile)) { console.error('未找到 ' + dataFile + '，请先运行 collect-site-data.js'); process.exit(1); }
  const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  const collections = new Set((data.collections || []).map((c) => c.id));
  const products = new Set((data.products || []).map((p) => p.id));
  const pages = new Set((data.pages || []).map((p) => p.id));
  const blogCollections = new Set((data.blog_collections || []).map((c) => c.id));
  const blogArticles = new Set((data.blog_articles || []).map((a) => a.id));
  // v6.46: real handle maps for dynamic url types (2=collection, 4=blog_collection, 6=page)
  const handleMap = { 2: new Map(), 4: new Map(), 6: new Map() };
  try {
    const cr = await api.request('GET', '/api/skill/product-collection/list?pageNum=1&pageSize=100');
    for (const c of ((cr.data && (cr.data.list || cr.data.records)) || [])) if (c.id && c.handle) handleMap[2].set(Number(c.id), c.handle);
  } catch (_) {}
  try {
    const pr = await api.request('POST', '/api/skill/page/list', { pageNum: 1, pageSize: 100 });
    for (const p of ((pr.data && (pr.data.list || pr.data.records)) || [])) if (p.id && p.handle) handleMap[6].set(Number(p.id), p.handle);
  } catch (_) {}
  try {
    const br = await api.request('POST', '/api/skill/blog-collection/list', { pageNum: 1, pageSize: 100 });
    for (const b of ((br.data && (br.data.list || br.data.records)) || [])) if (b.id && b.handle) handleMap[4].set(Number(b.id), b.handle);
  } catch (_) {}
  const fixedTypes = new Set([1, 7, 9, 10, 11, 12]);

  const broken = [];
  // 字段契约：site-data.json 必须含博客数据（collect-site-data.js 采集），否则博客菜单项会误报
  const hasBlogData = Array.isArray(data.blog_collections) && Array.isArray(data.blog_articles);
  if (!hasBlogData) {
    const items = [];
    for (const m of data.menus || []) items.push(...walk(m.items || m.item, []));
    if (items.some((it) => Number(it.url_type) === 4 || Number(it.url_type) === 5)) {
      broken.push({ menu: 'site-data.json', name: 'collect', reason: '缺少博客数据（blog_collections/blog_articles），请先重跑 collect-site-data.js' });
    }
  }
  let total = 0;
  for (const menu of data.menus || []) {
    const items = walk(menu.items || menu.item, []);
    for (const it of items) {
      total += 1;
      const t = Number(it.url_type);
      if (fixedTypes.has(t)) continue;
      if (t === 2 && !collections.has(Number(it.object_id))) broken.push({ menu: menu.name, name: it.name, reason: '专辑不存在 id=' + it.object_id });
      else if (t === 3 && !products.has(Number(it.object_id))) broken.push({ menu: menu.name, name: it.name, reason: '商品不存在 id=' + it.object_id });
      else if (t === 6 && !pages.has(Number(it.object_id))) broken.push({ menu: menu.name, name: it.name, reason: '页面不存在 id=' + it.object_id });
      else if (t === 4 && !blogCollections.has(Number(it.object_id))) broken.push({ menu: menu.name, name: it.name, reason: '博客专辑不存在 id=' + it.object_id });
      else if (t === 5 && !blogArticles.has(Number(it.object_id))) broken.push({ menu: menu.name, name: it.name, reason: '博客文章不存在 id=' + it.object_id });
      else if (t === 8 && !String(it.url_value || '').trim()) broken.push({ menu: menu.name, name: it.name, reason: '自定义 URL 为空' });
    }
  }
  // v6.46: dynamic url_value must be the entity's real handle (lowercase slug), not id or title
  for (const menu of data.menus || []) {
    const items = walk(menu.items || menu.item, []);
    for (const it of items) {
      const t = Number(it.url_type);
      if (t === 2 || t === 4 || t === 6) {
        const prefix = t === 2 ? '/collections/' : t === 4 ? '/blogs/' : '/pages/';
        const h = handleMap[t] && handleMap[t].get(Number(it.object_id));
        if (h && String(it.url_value || '') !== prefix + h) broken.push({ menu: menu.name, name: it.name, reason: 'url_value=' + it.url_value + ' should be ' + prefix + h + ' (real handle)' });
      }
    }
  }
  const result = { total, broken, ok: broken.length === 0 };
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.ok ? 0 : 1);
}

main().catch((e) => { console.error('ERROR: ' + e.message); process.exit(1); });
