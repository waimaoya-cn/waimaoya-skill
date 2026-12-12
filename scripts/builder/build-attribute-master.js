/* eslint-disable */
/**
 * 商品属性总表构建（rules #91，v6.18，444/555.txt；v6.19 加固）
 *
 * 输入 draft（AI 决策产物）：
 *   { attributes: [{ name, values: [] }],
 *     assignments: [{ productId, attributes: { <属性名>: <值> } }] }
 * 机械校验/裁剪：
 *   - 每个属性值 ≤20（超出按覆盖商品数排序删减）
 *   - 属性值覆盖商品数 <2 的值删除
 *   - 属性值 ≤1 的属性删除
 *   - tagTitle = 首字母大写 sentenceCase（v6.34；供商品 tag 与侧栏 filter 使用）
 * 输出：temp/site-builder/attribute-master.json
 *
 * v6.19 加固：
 *   - 告警：assignments 中出现但 draft.attributes 未声明的属性名（拼写错误会静默丢数据）
 *   - 统计：覆盖统计（各属性赋值商品数）与"零属性商品"清单（便于人工补判）
 *
 * 用法：node scripts/builder/build-attribute-master.js --draft=temp/site-builder/attribute-draft.json
 */
'use strict';
const fs = require('fs');
const path = require('path');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const api = require('../base/api-client'); // v6.31: 拉取活跃专辑做重合检测

// v6.31：专辑（菜单）重合检测
const OVERLAP_RATIO = 0.5; // 值集与专辑名匹配率 >=50% → 整个属性丢弃


// v6.34：首字母大写（sentence case）——首字符大写、其余不变（不破坏 T-C/ODM 等缩写）
function sentenceCase(s) {
  const str = String(s == null ? '' : s).trim();
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function normName(s) {
  return String(s || '').toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function tokenEq(a, b) {
  return a === b || (a.length >= 3 && b.startsWith(a)) || (b.length >= 3 && a.startsWith(b));
}

// v6.31 严格重合：值的全部 token 都出现在某个专辑名 token 集中（前缀容差），才视为重合
function collectionValueMatch(value, collNorms) {
  const v = normName(value);
  if (!v) return false;
  const vt = v.split(' ').filter(Boolean);
  if (!vt.length) return false;
  return collNorms.some((c) => {
    const ct = c.split(' ').filter(Boolean);
    return vt.every((vtok) => ct.some((tok) => tokenEq(vtok, tok)));
  });
}

/** v6.71（rules #119）：拉取商品 options 颜色（Colour/Color，排除 Finish/Leather 类规格），返回 Map<productId, values[]> */
async function fetchProductColorOptions() {
  const out = new Map();
  const isColorOpt = (n) => { const x = String(n || '').toLowerCase().trim(); return x === 'colour' || x === 'color' || ((x.includes('color') || x.includes('colour')) && !/finish|buckle|leather|property/.test(x)); };
  let page = 1;
  while (true) {
    const r = await api.request('GET', '/api/skill/product/list?pageNum=' + page + '&pageSize=100');
    if (r.code !== 200) break;
    const list = (r.data && r.data.list) || [];
    for (const prod of list) {
      const vals = [];
      for (const o of (prod.options || [])) {
        if (!isColorOpt(o.name)) continue;
        for (const it of (o.items || [])) {
          const v = String(it || '').trim().replace(/\s+/g, ' ');
          if (v && !vals.includes(v)) vals.push(v);
        }
      }
      if (vals.length) out.set(Number(prod.id), vals);
    }
    const total = r.data && r.data.total;
    if (!total || page * 100 >= total || list.length === 0) break;
    page += 1;
  }
  return out;
}

async function fetchCollectionNorms() {
  const norms = [];
  try {
    const r = await api.request('GET', '/api/skill/product-collection/list?pageSize=50');
    const list = (r.data && (r.data.list || r.data.records)) || [];
    for (const c of list) { const n = normName(c.title); if (n) norms.push(n); }
  } catch (_) {}
  if (!norms.length) {
    try {
      const sd = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'site-data.json'), 'utf8'));
      for (const c of sd.collections || []) { const n = normName(c.title); if (n) norms.push(n); }
    } catch (_) {}
  }
  return norms;
}

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}


// v6.35/37：读取大类商品集合——优先该大类专辑商品并集（category.productIds，collection 成员关系），回退 productCategoryMap
function loadCategorySet(category) {
  const cj = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'categories.json'), 'utf8'));
  const cat = (cj.categories || []).find((c) => c.key === category);
  if (cat && Array.isArray(cat.productIds) && cat.productIds.length) return new Set(cat.productIds.map(Number));
  return new Set(Object.entries(cj.productCategoryMap || {}).filter(([, v]) => v === category).map(([k]) => Number(k)));
}

async function main() {
  const args = process.argv.slice(2);
  const draftFile = getArg(args, 'draft', '');
  if (!draftFile || !fs.existsSync(draftFile)) {
    console.error('用法: node scripts/builder/build-attribute-master.js --draft=attribute-draft.json');
    process.exit(1);
  }
  const draft = JSON.parse(fs.readFileSync(draftFile, 'utf8').replace(/^\uFEFF/, ''));

  // v6.72（rules #120）：价格不入属性总表——机械剔除草稿中价格类属性（价格过滤走系统原生 price filter）
  const PRICE_ATTR_RE = /price|价格|price.?range/i;
  const priceDropped = (draft.attributes || []).filter((a) => PRICE_ATTR_RE.test(String(a.name || ''))).map((a) => a.name);
  if (priceDropped.length) {
    draft.attributes = (draft.attributes || []).filter((a) => !PRICE_ATTR_RE.test(String(a.name || '')));
    for (const a of (draft.assignments || [])) { if (a.attributes) delete a.attributes['Price Range']; delete a.attributes['Price']; }
    console.log('[v6.72] 已剔除价格类属性（rules #120）: ' + priceDropped.join(', ') + '；价格过滤请用系统原生 price filter（product-collection/get-all-filter-attr -> get-current-filter-attr -> set-current-filter-attr）');
  }
  let assignments = draft.assignments || [];
  // v6.35：--category 时只保留该大类商品
  const category = getArg(args, 'category', '');
  if (category) {
    const catSet = loadCategorySet(category);
    assignments = assignments.filter((a) => catSet.has(Number(a.productId)));
    if (!assignments.length) { console.error('大类 ' + category + ' 无商品（检查 categories.json）'); process.exit(1); }
  }
  const byProduct = new Map(assignments.map((a) => [Number(a.productId), a]));

  // v6.71（rules #119）：自动并入商品 options 颜色（Colour/Color），标题词仅兜底——
  // 防止 AI 草稿只看标题漏掉真实颜色数据，导致 Color 属性/色卡链缺失
  try {
    const colorOpts = await fetchProductColorOptions();
    if (colorOpts.size) {
      if (!(draft.attributes || []).some((a) => String(a.name).toLowerCase() === 'color')) {
        draft.attributes = draft.attributes || [];
        draft.attributes.push({ name: 'Color', values: [] });
      }
      let hit = 0;
      for (const [pid, a] of byProduct) {
        const vals = colorOpts.get(pid) || [];
        if (!vals.length) continue;
        a.attributes = a.attributes || {};
        const cur = a.attributes['Color'];
        const merged = new Set((Array.isArray(cur) ? cur : cur ? [cur] : []).map((x) => sentenceCase(x)));
        for (const v of vals) merged.add(sentenceCase(v));
        a.attributes['Color'] = [...merged];
        hit++;
      }
      if (hit) console.log('[v6.71] options 颜色自动并入: 本大类 ' + hit + ' 个商品带色值');
    }
  } catch (e) {
    console.log('[v6.71] options 颜色并入跳过: ' + String(e.message || e).slice(0, 120));
  }

  const declared = new Set((draft.attributes || []).map((a) => String(a.name).toLowerCase()));
  const undeclared = new Set();
  const zeroAttrProducts = [];
  for (const [pid, a] of byProduct) {
    const attrs = a.attributes || {};
    const keys = Object.keys(attrs);
    for (const k of keys) if (!declared.has(String(k).toLowerCase())) undeclared.add(k);
    if (keys.length === 0) zeroAttrProducts.push(pid);
  }

  let master = [];
  for (const attr of draft.attributes || []) {
    const counts = {};
    for (const [pid, a] of byProduct) {
      const v = a.attributes && a.attributes[attr.name];
      if (v !== undefined && v !== null) { const arr = Array.isArray(v) ? v : [v]; for (const x of arr) { const k = sentenceCase(x); counts[k] = (counts[k] || 0) + 1; } }
    }
    const values = Object.entries(counts)
      .map(([value, count]) => ({ value, count, tagTitle: sentenceCase(value) }))
      .filter((x) => x.count >= 2)
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);
    if (values.length <= 1) continue; // 单值/无值属性删除
    master.push({ name: attr.name, values });
  }

  // v6.23: report dropped single-product values (count<2) for auditability
  const droppedValues = [];
  for (const attr of draft.attributes || []) {
    const counts = {};
    for (const [pid, a] of byProduct) {
      const v = a.attributes && a.attributes[attr.name];
      if (v !== undefined && v !== null) { const arr = Array.isArray(v) ? v : [v]; for (const x of arr) counts[x] = (counts[x] || 0) + 1; }
    }
    for (const [value, count] of Object.entries(counts)) if (count < 2) droppedValues.push(attr.name + '::' + value + '(' + count + ')');
  }
  // v6.34：颜色类属性统一命名 Color（杜绝 Finish Color 等变体）
  const colorLike = master.filter((a) => /color|colour/i.test(a.name) && a.name !== 'Color');
  if (colorLike.length) {
    let colorAttr = master.find((a) => a.name === 'Color');
    if (!colorAttr) { colorAttr = { name: 'Color', values: [] }; master.push(colorAttr); }
    for (const ca of colorLike) {
      for (const v of ca.values) if (!colorAttr.values.some((x) => x.value === v.value)) colorAttr.values.push(v);
      master = master.filter((a) => a !== ca);
    }
  }

  // v6.31：与专辑（菜单）高度重合的属性丢弃
  const collNorms = await fetchCollectionNorms();
  const overlapDropped = [];
  if (collNorms.length) {
    const filtered = [];
    for (const attr of master) {
      const values = attr.values.map((v) => String(v.value));
      const matched = values.filter((v) => collectionValueMatch(v, collNorms)).length;
      const ratio = values.length ? matched / values.length : 0;
      if (ratio >= OVERLAP_RATIO) overlapDropped.push({ name: attr.name, ratio: Math.round(ratio * 100) + '%', matched: matched + '/' + values.length });
      else filtered.push(attr);
    }
    master = filtered;
  }

  // v6.31：最少属性硬门禁（默认 4，--min-attributes=1 特殊场景逃生并在 plan.md 标注）
  const minAttrs = parseInt(getArg(args, 'min-attributes', '4'), 10) || 4;
  if (master.length < minAttrs) {
    console.error('属性不足: 机械过滤+重合丢弃后仅 ' + master.length + ' 个属性（要求 >= ' + minAttrs + '）。请 AI 补足正交属性维度（如材质/场景/季节/规格等）或对极端数据用 --min-attributes=1 逃生并在 plan.md 标注原因。');
    console.error('存活属性: ' + JSON.stringify(master.map((a) => a.name)));
    console.error('重合丢弃: ' + JSON.stringify(overlapDropped));
    process.exit(2);
  }

  const out = { generatedAt: new Date().toISOString(), attributes: master, assignments };
  const outFile = require('../base/runtime-context').tempPath('site-builder', category ? 'attribute-master.' + category + '.json' : 'attribute-master.json');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(out, null, 2), 'utf8');
  console.log(JSON.stringify({
    draftAttributes: (draft.attributes || []).length,
    keptAttributes: master.length,
    assignments: assignments.length,
    undeclaredAttributeNames: [...undeclared],
    zeroAttributeProducts: zeroAttrProducts.length,
    zeroAttributeProductIds: zeroAttrProducts.slice(0, 20),
    droppedValueCount: droppedValues.length,
    droppedValueSample: droppedValues.slice(0, 30),
    attributes: master.map((a) => ({ name: a.name, values: a.values.length, top: a.values.slice(0, 3).map((v) => v.value + ':' + v.count) })),
    outFile,
  }, null, 2));
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
