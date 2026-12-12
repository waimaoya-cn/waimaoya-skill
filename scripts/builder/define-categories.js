/* eslint-disable */
/**
 * 智能建站-商品大类划分（rules #91/#95，v6.35；v6.54 专辑等级模型驱动）
 *
 * 优先读取 temp/site-builder/collection-levels.json（商品专辑等级模型，AI 生成）：
 *   - level 1（含 level 0 的 summary）的专辑 = 一级大类根；
 *   - 每个大类根收集其全部子孙（level 2/3，按 parentId 递归）并入同一大类；
 *   - key = 专辑 handle；首类 template_type=collection，其余 collection.<key>；
 *   - 布局文件数 = 一级大类数（大类与其二/三级子孙共用同一布局）。
 *   - shopType=10（B2C）时 level 1 大类数量强制 ≤5（超限并入商品重叠最大的相邻大类并记 notes）；
 *     shopType=20（B2B）不设 5 上限（菜单规则：Home → Products 分组承载全部一级大类）。
 * 模型缺失时回退旧逻辑：用 menu/info 取头部一级菜单 url_type=2 的专辑作为大类根（存量行为不变）。
 *
 * 产物：temp/site-builder/categories.json
 *   { categories:[{ key, title, template_type, collectionIds, productIds }],
 *     productCategoryMap:{ productId→key }, notes[] }
 * 用法：node scripts/builder/define-categories.js [--override=key:handle1,handle2] [--allow-no-research=1]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const SB = require('../base/runtime-context').tempPath('site-builder');

function norm(s) { return String(s || '').toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
function getArg(args, name, def) { const a = args.find((x) => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }

async function main() {
  const args = process.argv.slice(2);
  // v6.37.2（rules #97）：研究先行门禁——未完成参考站研究禁止定义大类（--allow-no-research=1 逃生并记录 plan.md）
  if (getArg(args, 'allow-no-research', '0') !== '1') {
    const { researchReady } = require('./check-research-ready');
    const rr = researchReady({});
    if (!rr.ok) {
      console.error('研究先行门禁未通过（rules #97）：请先完成参考站研究（generate-keywords → 域名发现/site-probe → collect-site-images --cases）再定义大类；或 --allow-no-research=1 显式跳过并在 plan.md 记录原因。');
      console.error(JSON.stringify(rr, null, 2));
      process.exit(2);
    }
  }
  const sdFile = path.join(SB, 'site-data.json');

  const sd = JSON.parse(fs.readFileSync(sdFile, 'utf8'));
  const shopType = Number((sd.shop && sd.shop.shopType) || sd.shopType || 0);
  const colls = sd.collections || [];
  const byId = new Map(colls.map((c) => [Number(c.id), c]));
  const byHandle = new Map(colls.map((c) => [String(c.handle), c]));

  // 商品-专辑关系
  const prodColl = new Map();
  for (const p of sd.products || []) prodColl.set(Number(p.id), (p.collectionIds || []).map(Number));
  const collProds = new Map();
  for (const [pid, cids] of prodColl) for (const cid of cids) {
    if (!collProds.has(cid)) collProds.set(cid, []);
    collProds.get(cid).push(Number(pid));
  }

  const categories = [];
  const notes = [];
  const assignedColl = new Set();
  const levelsFile = path.join(SB, 'collection-levels.json');

  if (fs.existsSync(levelsFile)) {
    // ===== v6.54：专辑等级模型驱动（B2C/B2B 通用，菜单仅作绑定） =====
    const model = JSON.parse(fs.readFileSync(levelsFile, 'utf8'));
    const levels = model.collections || [];
    const levelById = new Map(levels.map((l) => [Number(l.id), l]));
    const roots = levels.filter((l) => l.level === 1 || (l.level === 0 && l.kind === 'summary'));
    roots.sort((a, b) => (a.level !== b.level ? a.level - b.level : Number(a.id) - Number(b.id)));
    const collectDesc = (rootId) => {
      const out = [];
      const stack = [rootId];
      while (stack.length) {
        const pid = stack.pop();
        for (const l of levels) {
          if (Number(l.parentId) === pid && Number(l.id) !== Number(rootId)) {
            out.push(Number(l.id));
            stack.push(Number(l.id));
          }
        }
      }
      return out;
    };
    for (const root of roots) {
      const key = String(root.handle || root.categoryKey || ('cat-' + root.id));
      const ids = [Number(root.id), ...collectDesc(Number(root.id))];
      categories.push({ key, title: root.title || (byId.get(Number(root.id)) || {}).title || key, template_type: 'collection', collectionIds: [...new Set(ids)] });
      for (const c of ids) assignedColl.add(c);
    }
    notes.push('大类由专辑等级模型（collection-levels.json）驱动，共 ' + categories.length + ' 个一级大类');
    // B2C 硬上限 ≤5：超限并入商品重叠最大的前 5 个相邻大类
    if (shopType === 10 && categories.length > 5) {
      while (categories.length > 5) {
        const extra = categories.pop();
        let best = null, bestOverlap = 0;
        const extraProds = new Set();
        for (const cid of extra.collectionIds) for (const pid of (collProds.get(Number(cid)) || [])) extraProds.add(pid);
        for (const cat of categories) {
          let overlap = 0;
          for (const cid of cat.collectionIds) for (const pid of (collProds.get(Number(cid)) || [])) if (extraProds.has(pid)) overlap++;
          if (overlap > bestOverlap) { bestOverlap = overlap; best = cat; }
        }
        if (best) {
          best.collectionIds = [...new Set([...best.collectionIds, ...extra.collectionIds])];
          notes.push('B2C 上限 5：' + extra.title + ' 并入 ' + best.title + '（overlap=' + bestOverlap + '）');
        } else {
          categories.unshift(extra);
          notes.push('B2C 上限 5：' + extra.title + ' 无重叠，保留为第 5 类');
          break;
        }
      }
    }
  } else {
    // ===== 回退：旧菜单逻辑（存量行为不变） =====
    const menuList = (await api.get('/api/skill/menu/list')).data || [];
    const header = menuList.find((m) => Number(m.s_id) === 1) || menuList.find((m) => /header/i.test(m.name));
    if (!header) { console.error('未找到头部菜单'); process.exit(1); }
    const info = (await api.get('/api/skill/menu/info?menu_id=' + header.id)).data || {};
    const tree = info.menu_tree_items || [];

    function collectChildren(items, acc) {
      for (const it of items || []) {
        if (Number(it.url_type) === 2 && Number(it.object_id)) acc.add(Number(it.object_id));
        collectChildren(it.child || [], acc);
      }
      return acc;
    }

    for (const it of tree) {
      if (Number(it.url_type) !== 2 || !Number(it.object_id)) continue;
      const rootId = Number(it.object_id);
      const children = collectChildren(it.child || [], new Set());
      children.add(rootId);
      const key = norm(it.name) || ('cat-' + rootId);
      categories.push({ key, title: it.name, template_type: 'collection', collectionIds: [...children] });
      for (const c of children) assignedColl.add(c);
    }
    notes.push('模型缺失，回退头部菜单逻辑定义大类');
  }

  // 未归属专辑：按商品重叠归属最近大类
  const unassigned = colls.filter((c) => !assignedColl.has(Number(c.id)));
  for (const c of unassigned) {
    const cid = Number(c.id);
    const prods = collProds.get(cid) || [];
    let best = null, bestOverlap = 0;
    for (const cat of categories) {
      let overlap = 0;
      for (const cc of cat.collectionIds) {
        const cp = collProds.get(Number(cc)) || [];
        overlap += prods.filter((p) => cp.includes(p)).length;
      }
      if (overlap > bestOverlap) { bestOverlap = overlap; best = cat; }
    }
    if (!best || bestOverlap === 0) {
      const k = 'other-' + norm(c.handle || c.title);
      categories.push({ key: k, title: c.title, template_type: 'collection', collectionIds: [cid] });
      notes.push(c.title + ' 无重叠，独立归类 ' + k);
    } else {
      best.collectionIds.push(cid);
      notes.push(c.title + ' 按商品重叠归属 ' + best.key + '（overlap=' + bestOverlap + '）');
    }
    assignedColl.add(cid);
  }

  // override 覆盖：--override=key:handle1,handle2
  const ov = getArg(args, 'override', '');
  if (ov) {
    const [k, handles] = ov.split(':');
    const ids = String(handles || '').split(',').map((h) => { const c = byHandle.get(h.trim()) || byId.get(Number(h.trim())); return c ? Number(c.id) : NaN; }).filter((x) => !isNaN(x));
    const cat = categories.find((c) => c.key === k);
    if (cat && ids.length) { cat.collectionIds = [...new Set([...cat.collectionIds, ...ids])]; for (const o of categories) if (o !== cat) o.collectionIds = o.collectionIds.filter((x) => !ids.includes(x)); const ei = categories.findIndex((x) => x !== cat && x.collectionIds.length === 0); if (ei >= 0) categories.splice(ei, 1); notes.push('override: ' + k + ' += ' + ids.join(',')); }
  }

  // 去重 collectionIds
  for (const cat of categories) cat.collectionIds = [...new Set(cat.collectionIds)];
  // v6.37：每大类商品集 = 该大类专辑商品并集（collection 成员关系），供大类商品集/汇总商品属性表/打 tag 使用
  for (const cat of categories) {
    const ids = new Set();
    for (const cid of cat.collectionIds) for (const pid of (collProds.get(Number(cid)) || [])) ids.add(Number(pid));
    cat.productIds = [...ids];
  }
  // v6.36：每个大类一个专属 collection.<key>.json（首类直接用 collection.json）：
  // template_type = collection（首类）/ collection.<key>（其余），由 sync-collection-templates.js 创建并同步、
  // apply-collection-filters.js 写入本大类过滤、专辑 update 的 template_type 绑定对应布局。
  categories.forEach((cat, i) => { cat.template_type = i === 0 ? 'collection' : 'collection.' + cat.key; });

  // 商品 → 大类（primary）
  const productCategoryMap = {};
  for (const [pid, cids] of prodColl) {
    let bestCat = null, bestCount = 0;
    for (const cat of categories) {
      const cnt = cids.filter((c) => cat.collectionIds.includes(Number(c))).length;
      if (cnt > bestCount) { bestCount = cnt; bestCat = cat; }
    }
    if (bestCat) productCategoryMap[String(pid)] = bestCat.key;
  }

  const out = { generatedAt: new Date().toISOString(), categories, productCategoryMap, notes };
  fs.writeFileSync(path.join(SB, 'categories.json'), JSON.stringify(out, null, 2), 'utf8');
  console.log(JSON.stringify({
    shopType,
    categories: categories.map((c) => ({ key: c.key, template_type: c.template_type, collections: c.collectionIds })),
    productAssigned: Object.keys(productCategoryMap).length,
    notes: notes.slice(0, 10),
  }, null, 2));
}
main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
