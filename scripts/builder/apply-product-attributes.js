/* eslint-disable */
/**
 * 商品附加属性 + 标签应用（rules #91，v6.18，444/555.txt；v6.19 稳定性/效率加固；v6.20 tag-plan 驱动）
 *
 * 流程：
 *   1) prodattr 插件不存在 → 跳过（记录）
 *   2) addons-prodattr/get → set（status=1，保留 show_type）
    else { willCreateAttrs.push(attr.name); if (!dryRun) { const body = { name: attr.name }; if (translateLangs.length && translateFile) { const al = translateMap.attributes[attr.name] || {}; const langs = {}; for (const c of translateLangs) if (al[c]) langs[c] = al[c]; if (Object.keys(langs).length) body.languages = langs; } const cr = await callApi('POST', '/api/skill/addons-prodattr/attr-create', body, retries); attr.attrId = cr.data.id; } }
 *   4) 确保属性值 tag 存在（product-tag/list 全量分页复用，缺则 product-tag/create），得到 tagId
 *   5) 遍历商品 product-info → 全量更新（product/update）：
 *        - 存在 tag-plan.json 时：tags 按 plan 全量（不合并旧 tag，旧 tag 已清空），
 *          productattr_info 按 plan.productattr 全量（非 plan 属性保留）
 *        - 无 tag-plan.json 时（回退）：tags = 旧 tag + 属性 tag 去重，productattr_info = master 整体替换
 *   6) 回读抽样校验；映射写回 attribute-master.json
 *
 * v6.19 加固：
 *   - 更新前快照备份：temp/site-builder/backup/attr-products/<id>.json（仅首次写入，保留原始态）
 *   - --dry-run：只读计算，不写任何 API（属性/值/tag/商品），输出将创建与将更新清单
 *   - --concurrency=N（默认 4，对齐架构 api-batch 并发约束）并发更新商品
 *   - 商品列表按 total 分页（原硬编码 8 页×20 会漏 >160 商品）
 *   - API 调用统一重试（默认 3 次，500ms 退避；--retries=N 覆盖）
 *   - productattr_info 按 master 值整体替换（修复"存在即跳过"导致的旧值残留）
 *   - 无赋值商品时视为跳过成功（exit 0），不误报失败
 *
 * v6.20：
 *   - 优先读取 temp/site-builder/tag-plan.json（build-tag-plan.js 产物），按 plan 设置 tags 与 productattr_info
 *   - tags 不再与旧 tag 合并（商品 tag 已按铁律清空重打）
 *
 * 用法：node scripts/builder/apply-product-attributes.js [<theme_id> | --scope=data] [--limit=N] [--concurrency=N] [--dry-run] [--retries=N]
 * 退出码：0=成功（含跳过） | 1=参数错误 | 2=失败
 */
'use strict';
const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');
const { mergeTags, comparableAssignments } = require('./resource-patch');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}
function hasFlag(args, name) { return args.includes('--' + name); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchProducts(retries) {
  const out = [];
  let p = 1;
  while (true) {
    const r = await callApi('GET', '/api/skill/product/list?pageNum=' + p + '&pageSize=100', null, retries);
    const d = r.data || {};
    const list = d.list || [];
    out.push(...list);
    if (!d.total || out.length >= d.total || list.length === 0) break;
    p++;
  }
  return out;
}

async function getAllAttrs(retries) {
  const r = await callApi('GET', '/api/skill/addons-prodattr/get-attr-all-and-items', null, retries);
  return ((r.data && r.data.data) || []);
}

async function callApi(method, url, body, retries) {
  // A timeout after a write is uncertain, not permission to send it again.
  if (String(method).toUpperCase() !== 'GET') retries = 0;
  let lastErr = null;
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await api.request(method, url, body);
      if (r && r.code === 200) return r;
      lastErr = new Error((r && r.message) || ('HTTP ' + (r && r.status)));
    } catch (e) { lastErr = e; }
    if (i < retries) await sleep(500 * (i + 1));
  }
  throw lastErr;
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let idx = 0;
  const workers = [];
  for (let i = 0; i < Math.min(limit, items.length); i++) {
    workers.push((async () => {
      while (idx < items.length) {
        const cur = idx++;
        results[cur] = await fn(items[cur]);
      }
    })());
  }
  await Promise.all(workers);
  return results;
}


// v6.35：读取大类商品集合（productCategoryMap → 该大类商品 id 集合）
function loadCategorySet(category) {
  const cj = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'categories.json'), 'utf8'));
  return new Set(Object.entries(cj.productCategoryMap || {}).filter(([, v]) => v === category).map(([k]) => Number(k)));
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = (args.find((a) => !a.startsWith('--')) || '').trim();
  const dataOnly = args.includes('--scope=data');
  if (!dataOnly && !/^\d+$/.test(themeId)) { console.error('用法: node scripts/builder/apply-product-attributes.js [<theme_id> | --scope=data] [--dry-run] [--concurrency=N]'); process.exit(1); }
  const limit = parseInt(getArg(args, 'limit', '0'), 10) || 0;
  const concurrency = parseInt(getArg(args, 'concurrency', '4'), 10) || 4;
  const retries = parseInt(getArg(args, 'retries', '3'), 10) || 0;
  // v6.31：--prune-orphan-attrs=1 时删除不属于当前 master 的附加属性组（属性被丢弃/改名后清理残留）
  const pruneOrphanAttrs = getArg(args, 'prune-orphan-attrs', '0') === '1';
  const dryRun = hasFlag(args, 'dry-run');
  const keepOldTags = true; // Preserve merchant tags by default, with or without tag-plan.
  if (pruneOrphanAttrs) throw Error('Broad orphan pruning is not a build step. Review ownership and use a separately authorized targeted cleanup.');

  const category = getArg(args, 'category', '');
  // v6.37：无 --category 且 categories.json 存在 → 使用汇总商品属性表（attribute-master.merged.json）统一打 tag/建附加属性
  let mergedMode = false;
  const catFile = require('../base/runtime-context').tempPath('site-builder', 'categories.json');
  if (!category && getArg(args, 'no-merge', '0') !== '1' && fs.existsSync(catFile)) {
    try { const cj = JSON.parse(fs.readFileSync(catFile, 'utf8')); if ((cj.categories || []).length) mergedMode = true; } catch (_) {}
  }
  const masterFile = require('../base/runtime-context').tempPath('site-builder', category ? 'attribute-master.' + category + '.json' : (mergedMode ? 'attribute-master.merged.json' : 'attribute-master.json'));
  if (!fs.existsSync(masterFile)) { console.error('缺少 attribute-master.json（先运行 build-attribute-master.js / merge-attribute-masters.js）'); process.exit(1); }
  const master = JSON.parse(fs.readFileSync(masterFile, 'utf8'));

  // v6.20：tag-plan.json 存在则优先（tags/productattr 全按 plan）
  const tagPlanFile = require('../base/runtime-context').tempPath('site-builder', category ? 'tag-plan.' + category + '.json' : 'tag-plan.json');
  let tagPlan = null;
  if (fs.existsSync(tagPlanFile)) {
    try {
      const tp = JSON.parse(fs.readFileSync(tagPlanFile, 'utf8'));
      if (Array.isArray(tp.products) && tp.products.length) tagPlan = tp;
    } catch (_) {}
  }
  const planMap = tagPlan ? new Map((tagPlan.products || []).map((r) => [Number(r.productId), r])) : null;
  const usingPlan = !!planMap;

  // v6.26: detect shop languages (actual API) and load attribute translations
  let translateLangs = [];
  let translateFile = null;
  const translateMap = { attributes: {}, values: {} };
  try {
    const langsR = await callApi('POST', '/api/skill/base/get-shop-languages', null, retries);
    const langsD = langsR.data || {};
    const baseLang = langsD.shop_base_language_code || 'en';
    const allLangs = (langsD.shop_language_list || []).map((l) => l.code).filter(Boolean);
    translateLangs = allLangs.filter((c) => c !== baseLang);
    if (translateLangs.length > 0) {
      const tf = getArg(args, 'translate-file', '') || require('../base/runtime-context').tempPath('site-builder', 'attribute-translations.json');
      if (fs.existsSync(tf)) {
        try {
          const tr = JSON.parse(fs.readFileSync(tf, 'utf8'));
          translateMap.attributes = tr.attributes || {};
          translateMap.values = tr.values || {};
          translateFile = tf;
        } catch (_) {}
      }
      if (!translateFile) {
        const missing = (master.attributes || []).flatMap((a) => [a.name, ...a.values.map((v) => v.value)]);
        console.log('WARN: shop has translate langs ' + translateLangs.join('/') + ' but attribute-translations.json missing - generate translations first, skipping i18n backfill');
        console.log('    to-translate: ' + [...new Set(missing)].join(', '));
      } else {
        console.log('i18n: base=' + baseLang + ' translate=' + translateLangs.join(',') + ' file=' + translateFile);
      }
    } else {
      console.log('shop has no multi-language (only ' + baseLang + '), skip attribute i18n');
    }
  } catch (e) {
    console.log('i18n detect failed (skip): ' + (e.message || e));
  }

  // 1) 插件检查
  const init = await callApi('GET', '/api/skill/base/init', null, retries);
  if (!((init.data && init.data.addons) || []).includes('prodattr')) { console.log('prodattr 插件不存在，跳过商品附加属性处理'); process.exit(0); }

  // 2) 开启插件
  const cfg = await callApi('GET', '/api/skill/addons-prodattr/get', null, retries);
  const showType = cfg.data && cfg.data.show_type != null ? cfg.data.show_type : 2;
  if (!dryRun) {
    const setR = await callApi('POST', '/api/skill/addons-prodattr/set', { status: 1, show_type: showType }, retries);
    if (setR.code !== 200) { console.error('prodattr set 失败: ' + setR.message); process.exit(2); }
  }

  // 3) 建立属性/值（幂等）
  const attrList = await getAllAttrs(retries);
  const attrByName = new Map(attrList.map((a) => [String(a.name).toLowerCase(), a]));
  const willCreateAttrs = [];
  const willCreateItems = [];
  for (const attr of master.attributes) {
    const ex = attrByName.get(String(attr.name).toLowerCase());
    if (ex) { attr.attrId = ex.id; if (!dryRun && translateLangs.length && translateFile) { const al = translateMap.attributes[attr.name] || {}; const langs = {}; for (const c of translateLangs) if (al[c]) langs[c] = al[c]; if (Object.keys(langs).length) { try { await callApi('POST', '/api/skill/addons-prodattr/attr-update', { id: ex.id, name: attr.name, languages: langs }, retries); } catch (e) { console.log('WARN attr-update i18n fail ' + attr.name + ': ' + (e.message || e)); } } } }
    else { willCreateAttrs.push(attr.name); if (!dryRun) { const cr = await callApi('POST', '/api/skill/addons-prodattr/attr-create', { name: attr.name }, retries); attr.attrId = cr.data.id; } }
  }
  for (const attr of master.attributes) {
    const existing = (attrByName.get(String(attr.name).toLowerCase()) || {}).items || [];
    const itemByName = new Map(existing.map((i) => [String(i.name).toLowerCase(), i.id]));
    const newItems = [];
    for (const v of attr.values) {
      const id = itemByName.get(String(v.value).toLowerCase());
      if (id) { v.itemId = id; if (!dryRun && translateLangs.length && translateFile) { const exItem = existing.find((x) => Number(x.id) === Number(id)); const have = (exItem && exItem.languages) || {}; const vl = translateMap.values[v.value] || {}; // v6.30.4: 语言缺失或已有值与翻译文件不一致（乱码/漂移）时都覆盖更新，修复历史乱码
        const need = translateLangs.filter((c) => vl[c] && String(have[c] || '') !== String(vl[c])); if (need.length) { const langs = {}; for (const c of need) langs[c] = vl[c]; try { await callApi('POST', '/api/skill/addons-prodattr/items-save', { id: id, attr_id: attr.attrId, name: v.value, languages: langs }, retries); } catch (e) { console.log('WARN item i18n fail ' + attr.name + ':' + v.value + ' - ' + (e.message || e)); } } } }
else { const it = { attr_id: attr.attrId, name: v.value }; if (translateLangs.length && translateFile) { const vl = translateMap.values[v.value] || {}; const langs = {}; for (const c of translateLangs) if (vl[c]) langs[c] = vl[c]; if (Object.keys(langs).length) it.languages = langs; } newItems.push(it); }
    }
    if (newItems.length) {
      for (const ni of newItems) willCreateItems.push(attr.name + ':' + ni.name);
      if (!dryRun) { const sv = await callApi('POST', '/api/skill/addons-prodattr/items-save-all', { items: newItems }, retries); if (sv.code !== 200) throw new Error('items-save-all ' + attr.name + ': ' + sv.message); }
    }
  }
  // 回读 itemId（dry-run 也回读已有值，缺的标记待创建）
  if (!dryRun || willCreateAttrs.length === 0) {
    const attrList2 = await getAllAttrs(retries);
    const attrById = new Map(attrList2.map((a) => [a.id, a]));
    for (const attr of master.attributes) {
      const a = attrById.get(attr.attrId);
      const itemByName = new Map(((a && a.items) || []).map((i) => [String(i.name).toLowerCase(), i.id]));
      for (const v of attr.values) v.itemId = itemByName.get(String(v.value).toLowerCase());
    }
  }

  // 4) tag 确保存在（全量分页复用）
  const tagList = [];
  {
    let tp = 1;
    let total = null;
    while (true) {
      const tagR = await callApi('GET', '/api/skill/product-tag/list?pageNum=' + tp + '&pageSize=200', null, retries);
      const d = tagR.data || {};
      const page = (d.list || d.data || []);
      if (!total) total = d.total;
      tagList.push(...(Array.isArray(page) ? page : []));
      if (!total || tagList.length >= total || !Array.isArray(page) || page.length === 0) break;
      tp++;
    }
  }
  const tagByName = new Map(tagList.map((t) => [String(t.title).toLowerCase(), t.id]));
  const willCreateTags = [];
  for (const attr of master.attributes) {
    for (const v of attr.values) {
      const t = String(v.tagTitle).trim(); // v6.34: 首字母大写（不再强制小写）
      const _tagKey = String(t).toLowerCase(); // 平台 tag 标题大小写不敏感，复用已存在（v6.34）
      if (tagByName.has(_tagKey)) { v.tagId = tagByName.get(_tagKey); continue; }
      willCreateTags.push(t);
      if (!dryRun) {
        const cr = await callApi('POST', '/api/skill/product-tag/create', { title: t }, retries);
        const id = cr.data && (cr.data.id || (cr.data.data && cr.data.data.id));
        if (!id) throw new Error('tag-create ' + t + ': 未返回 id');
        v.tagId = id; tagByName.set(_tagKey, id);
      }
    }
  }
  if (!dryRun) fs.writeFileSync(masterFile, JSON.stringify(master, null, 2), 'utf8');
  // v6.37：合并模式回填各大类 master 的 itemId/tagId，并把「本大类商品实际携带的合并表值」（含规格扩展值）同步进大类总表，保证侧栏过滤可见
  if (!dryRun && mergedMode) {
    const cj2 = JSON.parse(fs.readFileSync(catFile, 'utf8'));
    const catTagSets = new Map();
    for (const cat of cj2.categories || []) {
      const set = new Set();
      const pids = new Set((cat.productIds || []).map(Number));
      for (const [pid, row] of (planMap || [])) {
        if (!pids.has(pid)) continue;
        for (const t of (row.tags || [])) set.add(t.attrName + '::' + t.value);
      }
      catTagSets.set(cat.key, set);
    }
    for (const cat of cj2.categories || []) {
      const cmf = require('../base/runtime-context').tempPath('site-builder', 'attribute-master.' + cat.key + '.json');
      if (!fs.existsSync(cmf)) continue;
      const cm = JSON.parse(fs.readFileSync(cmf, 'utf8'));
      const tagSet = catTagSets.get(cat.key) || new Set();
      let added = 0;
      for (const a of cm.attributes || []) {
        const ma = master.attributes.find((x) => x.name === a.name);
        if (!ma) continue;
        const valIdx = new Map(a.values.map((v) => [v.value, v]));
        for (const mv of ma.values) {
          const v = valIdx.get(mv.value);
          if (v) {
            if (mv.tagId) v.tagId = mv.tagId;
            if (mv.itemId) v.itemId = mv.itemId;
            if (mv.tagTitle) v.tagTitle = mv.tagTitle;
            continue;
          }
          if (!tagSet.has(a.name + '::' + mv.value)) continue;
          a.values.push({ value: mv.value, count: 0, tagTitle: mv.tagTitle || mv.value, itemId: mv.itemId || '', tagId: mv.tagId || '' });
          added++;
        }
      }
      fs.writeFileSync(cmf, JSON.stringify(cm, null, 2), 'utf8');
      if (added) console.log('v6.37 backfill: ' + cat.key + ' 同步合并表值 ' + added + ' 个');
    }
  }

  // 5) 商品更新
  const products = await fetchProducts(retries);
  const assignMap = new Map((master.assignments || []).map((a) => [Number(a.productId), a]));
  const catSet = category ? loadCategorySet(category) : null;
  const work = products.filter((p) => assignMap.has(p.id) && (!catSet || catSet.has(Number(p.id))));
  const missingProducts = [...assignMap.keys()].filter((pid) => !products.some((p) => Number(p.id) === Number(pid)));
  if (missingProducts.length) console.log("?? assignment ??????????????????: " + missingProducts.join(","));
  if (work.length === 0) { console.log(JSON.stringify({ ok: true, skipped: '无赋值商品', masterFile, tagPlan: usingPlan ? tagPlanFile : null }, null, 2)); process.exit(0); }
  const backupDir = require('../base/runtime-context').tempPath('site-builder', 'backup', 'attr-products');

  const processOne = async (p) => {
    try {
      const infoR = await callApi('GET', '/api/skill/product/info?id=' + p.id, null, retries);
      const info = infoR.data || {};
      if (!dryRun) {
        const bp = path.join(backupDir, String(p.id) + '.json');
        if (!fs.existsSync(bp)) { fs.mkdirSync(backupDir, { recursive: true }); fs.writeFileSync(bp, JSON.stringify(info, null, 2), 'utf8'); }
      }
      const product = Object.assign({}, info);
      for (const k of ['variants', 'options', 'images', 'videos', 'collectionIds', 'tagIds', 'mergeimages', 'productattr_info']) delete product[k];
      const body = { product, variants: Array.isArray(info.variants) ? info.variants : [] };
      if (Array.isArray(info.images)) body.images = info.images;
      if (Array.isArray(info.videos)) body.videos = info.videos;
      if (Array.isArray(info.options)) body.options = info.options;
      if (Array.isArray(info.collectionIds)) body.collection_ids = info.collectionIds;
      if (Array.isArray(info.mergeimages)) body.merge_images = info.mergeimages;

      const planRow = usingPlan ? planMap.get(p.id) : null;
      let merged = [];
      let pa = [];
      if (planRow) {
        // v6.20：tags 按 plan 全量（旧 tag 已清空，不合并）
        const added = [];
        const seenT = new Set();
        for (const t of (planRow.tags || [])) {
          const key = String(t.tagTitle || '').toLowerCase();
          if (!key || seenT.has(key)) continue;
          const mv = master.attributes.flatMap((a) => a.values).find((x) => String(x.tagTitle || '').toLowerCase() === key);
          if (mv && mv.tagId) { seenT.add(key); added.push({ id: mv.tagId, title: mv.tagTitle }); }
        }
        const existing = (info.tagIds || []).map(t => t.tag || t).filter(t => t.id);
        merged = mergeTags(existing, added);
        // productattr_info：按 plan.productattr 全量（非 plan 属性保留）
        pa = (Array.isArray(info.productattr_info) ? info.productattr_info : []).filter((x) => (pruneOrphanAttrs ? master.attributes.some((a) => Number(a.attrId) === Number(x.attr_id)) : !master.attributes.some((a) => Number(a.attrId) === Number(x.attr_id))));
        const pattr = planRow.productattr || {};
        for (const attr of master.attributes) {
          const v = pattr[attr.name];
          if (v === undefined || v === null) continue;
          const arr = Array.isArray(v) ? v : [v];
          const itemIds = arr.map((val) => { const mv = attr.values.find((x) => x.value === val); return mv && mv.itemId; }).filter(Boolean);
          if (itemIds.length) pa.push({ id: '', attr_id: attr.attrId, item_ids: itemIds });
        }
      } else {
        // 回退（无 tag-plan）：旧 tag + 属性 tag 去重；productattr_info master 整体替换
        const existingTags = keepOldTags ? ((info.tagIds || []).map((t) => { const tag = t.tag || {}; return { id: tag.id, title: tag.title }; })).filter((x) => x.id) : [];
        const added = [];
        const asg = assignMap.get(p.id);
        for (const attr of master.attributes) {
          const v = asg.attributes && asg.attributes[attr.name];
          if (v === undefined || v === null) continue;
          const arr = Array.isArray(v) ? v : [v];
          for (const val of arr) { const mv = attr.values.find((x) => x.value === val); if (mv && mv.tagId) added.push({ id: mv.tagId, title: mv.tagTitle }); }
        }
        const seenT = new Set();
        for (const t of existingTags.concat(added)) { const key = String(t.title).toLowerCase(); if (!seenT.has(key)) { seenT.add(key); merged.push(t); } }
        pa = (Array.isArray(info.productattr_info) ? info.productattr_info : []).filter((x) => (pruneOrphanAttrs ? master.attributes.some((a) => Number(a.attrId) === Number(x.attr_id)) : !master.attributes.some((a) => Number(a.attrId) === Number(x.attr_id))));
        for (const attr of master.attributes) {
          const v = asg.attributes && asg.attributes[attr.name];
          if (v === undefined || v === null) continue;
          const arr = Array.isArray(v) ? v : [v];
          const itemIds = arr.map((val) => { const mv = attr.values.find((x) => x.value === val); return mv && mv.itemId; }).filter(Boolean);
          if (itemIds.length) pa.push({ id: '', attr_id: attr.attrId, item_ids: itemIds });
        }
      }
      body.tags = merged;
      body.productattr_info = pa;
      const currentTags = (info.tagIds || []).map(t => t.tag || t).filter(t => t.id);
      const tagIds = values => values.map(t => Number(t.id)).sort((a,b) => a-b);
      const same = JSON.stringify(tagIds(currentTags)) === JSON.stringify(tagIds(merged)) &&
        JSON.stringify(comparableAssignments(info.productattr_info)) === JSON.stringify(comparableAssignments(pa));
      if (!dryRun && !same) {
        // Re-read just before an overwriting update. A merchant edit requires a new patch.
        const live = (await callApi('GET', '/api/skill/product/info?id=' + p.id, null, retries)).data || {};
        if (JSON.stringify(live) !== JSON.stringify(info)) throw Error('Product changed concurrently; recalculate from fresh info before retrying id=' + p.id);
        await callApi('POST', '/api/skill/product/update', body, 0);
        const actual = (await callApi('GET', '/api/skill/product/info?id=' + p.id, null, retries)).data || {};
        const actualTags = (actual.tagIds || []).map(t => t.tag || t).filter(t => t.id);
        if (JSON.stringify(tagIds(actualTags)) !== JSON.stringify(tagIds(merged)) ||
            JSON.stringify(comparableAssignments(actual.productattr_info)) !== JSON.stringify(comparableAssignments(pa))) throw Error('Product attribute/tag readback differs: ' + p.id);
      }
      return { id: p.id, ok: true, unchanged: same, tags: merged.length, attrGroups: pa.length, plan: !!planRow };
    } catch (e) {
      return { id: p.id, ok: false, error: String(e.message || e) };
    }
  };

  const results = await mapLimit(work.slice(0, limit || work.length), concurrency, processOne);
  if (!dryRun) {
    const sample = results.filter((r) => r.ok).slice(0, 3).map((r) => r.id);
    const rb = [];
    for (const id of sample) {
      const d = (await callApi('GET', '/api/skill/product/info?id=' + id, null, retries)).data || {};
      const hasTag = master.attributes.some((a) => a.values.some((v) => v.tagId && (d.tagIds || []).some((t) => (t.tag && t.tag.id) === v.tagId)));
      const hasAttr = master.attributes.some((a) => a.attrId && (d.productattr_info || []).some((x) => Number(x.attr_id) === Number(a.attrId)));
      rb.push({ id, hasTag, hasAttr });
    }
    const ok = results.every((r) => r.ok);
    console.log(JSON.stringify({ ok, updated: results.filter(r => r.ok && !r.unchanged).length, unchanged: results.filter(r => r.unchanged).length, failed: results.filter((r) => !r.ok).length, failedList: results.filter((r) => !r.ok).map((r) => ({ id: r.id, error: r.error })), attrCount: master.attributes.length, tagPlan: usingPlan ? tagPlanFile : null, readback: rb, masterFile }, null, 2));
    process.exit(ok ? 0 : 2);
  } else {
    const failed = results.filter((r) => !r.ok);
    console.log(JSON.stringify({
      dryRun: true,
      tagPlan: usingPlan ? tagPlanFile : null,
      wouldCreateAttrs: willCreateAttrs,
      wouldCreateItems: willCreateItems,
      wouldCreateTags: willCreateTags,
      wouldUpdateProducts: results.length,
      wouldSkipProducts: products.length - work.length,
      preflightErrors: failed,
      note: 'dry-run 未写任何 API；确认后去掉 --dry-run 执行',
    }, null, 2));
    process.exit(failed.length ? 2 : 0);
  }
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
