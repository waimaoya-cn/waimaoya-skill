/* eslint-disable */
/**
 * 专辑侧栏属性过滤重建（rules #91，v6.18，444/555.txt；v6.19 集成/稳定性加固；v6.20 color 规则）
 *
 * 按全专辑商品并集 tag 覆盖统计，重建 templates/collection.json 中
 * main-collection-product-grid.blocks 的「按标签筛选」filter 子卡片：
 *   - collection.json 为全专辑共享模板（固定 2 section），filter 必须按
 *     所有活跃专辑商品并集统计一次写入，禁止逐专辑覆盖（会互相覆盖）
 *   - 0 商品值的值删除、每属性值 ≤15（按商品数排序）、单值属性不显示
 *   - design_filtergroup：颜色属性（Color）的 color 判定（用户铁律 v6.20）：
 *       颜色子项无法解析为 hex 的数量 ≥2 → 用 default；≤1 → 用 color 且放 block_order 首位
 *       用 color 前：补齐 settings_data.json product_colors → 发布主题 → 抓专辑页 HTML
 *       验证 hex 注入；未注入 → 回退 default（主题片段作用域不可达 product_colors 时兜底）
 *   - filtergroup = [{title, id(tagId), lang_params}]，id 必须是商品实际挂的 tag id
 *
 * v6.19 加固：
 *   - --collections 缺省时按「活跃专辑」发现（v6.12 不相关数据不参与）：
 *     菜单(url_type=2) → site-data 相关标记(isRelevant) → framework-plan → 全量兜底(带警告)；
 *     不再硬编码专辑 id，也不再直接全量拉取（会混入旧站不相关专辑）
 *   - 保留模板中非 filter 类型的既有块（banner_promotion/custom-code 等），只替换 filter 块
 *   - 顺序守卫：master.values 缺 tagId 时报错提示先运行 apply-product-attributes.js
 *   - 专辑商品列表并发获取（Promise.all）
 *
 * v6.20：
 *   - color 判定 + product_colors 注入 + theme/publish-theme + HTML 验证（未注入回退 default）
 *
 * 用法：node scripts/builder/apply-collection-filters.js <theme_id> [--collections=448,...] [--publish=1|0] [--verify-html=1|0]
 * 退出码：0=成功 | 1=参数错误 | 2=失败
 */
'use strict';
const { restoreRuntimeValues, RUNTIME_VALUES } = require('../base/runtime-protocol');

const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');
const tf = require('../theme/theme-file');
const { getCurrentConfig } = require('../base/site-config');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}
function hasFlag(args, name) { return args.includes('--' + name); }
function rand() {
  return Math.random().toString(36).slice(2, 10);
}

// 内置颜色名 → hex（用户 product_colors 配置优先，此处为兜底/扩展）
const BUILTIN_COLORS = {
  'red': '#ff0000', 'yellow': '#ffff00', 'black': '#000000', 'blue': '#0000ff',
  'green': '#00ff00', 'purple': '#800080', 'silver': '#c0c0c0', 'white': '#ffffff',
  'brown': '#7b3f00', 'light-brown': '#feb035', 'dark-turquoise': '#23cddc',
  'orange': '#fe9001', 'tan': '#eacea7', 'violet': '#ee82ee', 'pink': '#ffc0cb',
  'grey': '#808080', 'gray': '#808080',
  'coyote brown': '#81613c', 'ranger green': '#4a5d43', 'od green': '#4b5320', 'multicam': '#8b7d6b',
  'brass': '#b5a642', 'coral': '#ff7f50', 'natural': '#d2b48c', 'aluminium': '#a8a9ad',
'chrome': '#c0c0c0', 'weathered': '#8b8b7a', 'seaweed': '#5b8c5a', 'putty grey': '#b3a99a', 'olive green': '#708238', 'weathered brass': '#b5a642',
  'aluminum': '#a8a9ad', 'copper': '#b87333', 'bronze': '#cd7f32', 'gold': '#ffd700',
  'silver-grey': '#c0c0c0', 'ivory': '#fffff0', 'cream': '#fffdd0', 'beige': '#f5f5dc',
  'taupe': '#8b8589', 'pewter': '#8ba8b7', 'fuchsia': '#ff00ff', 'magenta': '#ff00ff',
  'saffron': '#f4c430', 'peacock': '#33a1c9', 'alabaster': '#faf0e6', 'antique rose': '#ff91a4',
  'rose': '#ff91a4', 'scarlet': '#ff2400', 'crimson': '#dc143c', 'verdant': '#3cb371',
  'emerald': '#50c878', 'jade': '#00a86b', 'ocean': '#1e90ff', 'cobalt': '#0047ab',
  'navy': '#000080', 'navy blue': '#000080', 'royal blue': '#4169e1', 'sky': '#87ceeb',
  'teal': '#008080', 'turquoise': '#40e0d0', 'aqua': '#00ffff', 'mint': '#98ff98',
  'charcoal': '#36454f', 'graphite': '#41424c', 'slate': '#708090', 'gunmetal': '#2a3439',
  'rust': '#b7410e', 'terracotta': '#e2725b', 'cinnamon': '#d2691e', 'mahogany': '#c04000',
  'walnut': '#5c4033', 'oak': '#806517', 'maple': '#c46210', 'cherry': '#de3163',
  'maroon': '#800000', 'burgundy': '#900020', 'wine': '#722f37', 'bordeaux': '#5c0120',
  'ruby': '#e0115f', 'garnet': '#733635', 'amber': '#ffbf00', 'honey': '#ffc30b',
  'lemon': '#fff700', 'citron': '#dfa00e', 'mustard': '#ffdb58', 'apricot': '#fbceb1',
  'peach': '#ffdab9', 'salmon': '#fa8072', 'coral pink': '#f88379', 'blush': '#de5d83',
  'lavender': '#e6e6fa', 'lilac': '#c8a2c8', 'orchid': '#da70d6', 'plum': '#8e4585',
  'mauve': '#e0b0ff', 'periwinkle': '#ccccff', 'indigo': '#4b0082', 'midnight': '#191970',
  'sapphire': '#0f52ba', 'azure': '#007fff', 'cerulean': '#007ba7', 'marine': '#032b52',
  'yukka': '#8b9a46', 'papaya': '#ffa07a', 'leopard': '#d4a017', 'jet': '#343434',
  'hot pink': '#ff69b4', 'hibiscus': '#b4377d', 'grey green': '#8a9a5b', 'berries': '#b0171f',
  'moonstone': '#3aa8c1', 'brasso': '#b5a642', 'pale pink': '#fadadd', 'porto': '#f6e3ce',
  'multicoloured': '#c0c0c0', 'multi-coloured': '#c0c0c0',
  'nero': '#000000', 'triple white': '#ffffff', 'sandstone': '#c2b280', 'bone': '#e3dac9', 'mineral': '#9ea7ad', 'cognac': '#9a463d', 'onyx': '#353839', 'root': '#4e3b31', 'pinecone': '#6b4f3a', 'yacht': '#0a2342', 'space': '#41424c', 'pebble': '#c9c0bb', 'moonlight': '#e8e6e0', 'mocha': '#967259', 'castagna': '#5b3a29', 'iceberg': '#bfe3f5', 'wind': '#e8e8e8', 'horizon': '#d4a373', 'latte': '#c9a97c', 'tobacco': '#6b4a2b', 'cacao': '#6b4a3a', 'ash gray': '#b2beb5', 'white light gum': '#f4f4f4', 'dune': '#d9c7a7', 'basalt': '#5a5a5a', 'avio': '#5f7fa6', 'sail': '#e9e4d5', 'avorio': '#ede6d6',
  'taupe grey': '#8b8589',
  'tan brown': '#d2a679',
  'oxblood brown': '#4a0e0e',
  'camel brown': '#a16a3a',
  'light blue': '#add8e6',
  'blush': '#ffe4e1',
  'sakura pink': '#ffb7c5',
  'haze blue': '#b8c4d9',
  'burgundy': '#800020',
  'arctic': '#d6e4ef',
  'tanzanite': '#2f4f7f',
  'steel': '#71797e',
  'flame': '#e25822',
  'shell': '#fff5ee',
  'flint': '#6f6c64',
  'rosewater': '#f5c6c6',
  'turtle dove': '#ded7c4',
  'mykonos': '#0079ad',
  'amethyst': '#9966cc',
  'flamingo': '#fc8eac',
  'flame cerise': '#da2c43',
  'canary': '#ffff99',
  'geranium': '#da3d58',
  'acai': '#6f4e7c',
  'wine': '#722f37',
  'dandelion': '#f0e130',
  'chocolate': '#7b3f00',
  'richbrown': '#8b4513',
  'gullgray': '#9a9a9a',
  'kp brown': '#7b3f00',
  'wine red': '#722f37',
  'midnight': '#191970',
  'peony': '#ed7a9b',
  'magenta': '#ff00ff',
  'mint': '#98ff98',
  'cyprus': '#003e52',
  'aluminium': '#a8a9ad',
  'mirror metallic': '#c9c9c9',
  'pesto': '#6c7c59',
  'sanguine': '#bc3f4a',
  'mystique': '#9b59b6',
  'russian diopside': '#54a05e',
  'night sky': '#2c3e50',
  'bubble': '#e8f4f8'
};

function normalizeColorName(name) {
  return String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

// 从 product_colors 配置文本解析 name:hex
function parseProductColors(text) {
  const map = {};
  if (!text) return map;
  for (const line of String(text).split(/\r?\n|,/)) {
    const m = line.match(/^\s*([^:]+)\s*:\s*(#[0-9a-fA-F]{3,8}|rgb[a]?\([^)]*\))\s*$/);
    if (m) map[normalizeColorName(m[1])] = m[2];
  }
  return map;
}

function resolveHex(name, productColorsMap) {
  const key = normalizeColorName(name);
  if (productColorsMap[key]) return productColorsMap[key];
  if (BUILTIN_COLORS[key]) return BUILTIN_COLORS[key];
  return null;
}

async function fetchAllCollections() {
  const out = [];
  let p = 1;
  while (true) {
    const r = await api.request('GET', '/api/skill/product-collection/list?pageNum=' + p + '&pageSize=100');
    const d = r.data || {};
    const list = d.list || [];
    out.push(...list);
    if (!d.total || out.length >= d.total || list.length === 0) break;
    p++;
  }
  return out.map((c) => Number(c.id || c.collection_id)).filter(Boolean);
}

async function fetchAllProducts() {
  const out = [];
  let p = 1;
  while (true) {
    const r = await api.request('GET', '/api/skill/product/list?pageNum=' + p + '&pageSize=100');
    const d = r.data || {};
    const list = d.list || [];
    out.push(...list);
    if (!d.total || out.length >= d.total || list.length === 0) break;
    p++;
  }
  return out;
}
async function fetchAllTags() {
  const out = {};
  let p = 1;
  while (true) {
    const r = await api.request('GET', '/api/skill/product-tag/list?pageNum=' + p + '&pageSize=200');
    const d = r.data || {};
    const list = d.list || [];
    for (const t of list) if (t && t.id) out[Number(t.id)] = t.title;
    if (!d.total || p * 200 >= d.total || !list.length) break;
    p++;
  }
  return out;
}

// 活跃专辑发现（v6.12：不相关数据不参与建站任何环节）
function discoverActiveCollections() {
  const sb = (f) => require('../base/runtime-context').tempPath('site-builder', f);
  const sources = [
    ['menu-payload.json', () => {
      const menus = JSON.parse(fs.readFileSync(sb('menu-payload.json'), 'utf8'));
      const ids = [];
      const walk = (items) => { for (const it of items || []) { if (it.url_type === 2 && it.object_id) ids.push(Number(it.object_id)); if (it.child && it.child.length) walk(it.child); } };
      for (const m of menus) walk(m.menu_items || []);
      return [...new Set(ids)].filter(Boolean);
    }],
    ['site-data.json', () => {
      const sd = JSON.parse(fs.readFileSync(sb('site-data.json'), 'utf8'));
      const arr = Array.isArray(sd.collections) ? sd.collections : (sd.productCollections || []);
      const rel = (arr || []).filter((c) => c.isRelevant === true || (c.ignoreReason !== undefined && c.ignoreReason === '')).map((c) => Number(c.id));
      return rel.length ? [...new Set(rel)].filter(Boolean) : (arr || []).map((c) => Number(c.id)).filter(Boolean);
    }],
    ['framework-plan.json', () => {
      const fp = JSON.parse(fs.readFileSync(sb('framework-plan.json'), 'utf8'));
      const colls = fp.collections || fp.collectionPlan || (fp.sections && fp.sections.collections);
      return (Array.isArray(colls) ? colls : []).map((c) => Number(c.id || c.collection_id || c)).filter(Boolean);
    }],
  ];
  for (const [file, fn] of sources) {
    try {
      if (!fs.existsSync(sb(file))) continue;
      const ids = fn();
      if (ids.length) { console.log('活跃专辑来源:', file, ids.join(',')); return ids; }
    } catch (_) {}
  }
  return [];
}

async function fetchCollectionHandles(ids) {
  const handles = {};
  let p = 1;
  while (true) {
    const r = await api.request('GET', '/api/skill/product-collection/list?pageNum=' + p + '&pageSize=100');
    const d = r.data || {};
    const list = d.list || [];
    for (const c of list) if (ids.includes(Number(c.id))) handles[Number(c.id)] = c.handle || c.url || '';
    if (!d.total || list.length === 0) break;
    p++;
  }
  return handles;
}

const { fetchHtml } = require('../theme/fetch-preview-html');

// v6.36：确保分类模板文件存在（不存在时用 add-template-file 复制生成）
async function ensureTplFile(themeId, tplFile) {
  if (tplFile === 'collection.json') return;
  try { await tf.read(Number(themeId), 'templates', tplFile); return; } catch (_) {}
  const tt0 = tplFile.replace(/\.json$/, '');
  const targetName = tt0.replace(/^collection\./, '');
  await tf.addTemplateFile(Number(themeId), 'collection', targetName);
  console.log('已通过 add-template-file 创建模板文件 ' + tplFile + '（源 collection.json）');
}

async function publishTheme(themeId) {
  const r = await api.request('POST', '/api/skill/theme/publish-theme', { theme_id: Number(themeId) });
  if (r.code !== 200) throw new Error('publish-theme 失败: ' + r.message);
  return r;
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = (args.find((a) => !a.startsWith('--')) || '').trim();
  if (!/^\d+$/.test(themeId)) { console.error('用法: node scripts/builder/apply-collection-filters.js <theme_id> [--collections=448,...]'); process.exit(1); }
  const doPublish = getArg(args, 'publish', '1') !== '0';
  const doVerifyHtml = getArg(args, 'verify-html', '1') !== '0';
  const category = getArg(args, 'category', '');
  let cat = null;
  try { const cj = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'categories.json'), 'utf8')); cat = category ? (cj.categories || []).find((c) => c.key === category) || null : null; } catch (_) {}
  const tplType = cat ? (cat.template_type || 'collection') : 'collection';
  const tplFile = (tplType.endsWith('.json') ? tplType : tplType + '.json'); // v6.35: 文件名需带 .json（template_type 值不带）
  let collIds = (getArg(args, 'collections', '') || '').split(',').map((s) => parseInt(s, 10)).filter(Boolean);
  if (collIds.length === 0) {
    collIds = discoverActiveCollections();
    if (collIds.length === 0) {
      collIds = await fetchAllCollections();
      console.log('⚠️ 未找到菜单/方案活跃专辑，已按全量专辑兜底（可能混入不相关专辑，建议显式传 --collections=<活跃专辑id>）:', collIds.join(','));
    }
  }
  if (collIds.length === 0) { console.error('未发现任何专辑'); process.exit(1); }
  if (cat) collIds = cat.collectionIds; // v6.35：大类专辑

  const masterFile = require('../base/runtime-context').tempPath('site-builder', category ? 'attribute-master.' + category + '.json' : 'attribute-master.json');
  let master = null;
  let fallbackMode = null;
  if (fs.existsSync(masterFile)) {
    try {
      master = JSON.parse(fs.readFileSync(masterFile, 'utf8'));
      const usable = (master.attributes || []).some((a) => (a.values || []).some((v) => v.tagId));
      if (!usable) { fallbackMode = 'master-no-tagId'; master = null; }
    } catch (_) { fallbackMode = 'master-parse-fail'; master = null; }
  } else {
    fallbackMode = 'master-missing';
  }
  if (!master) {
    // v6.39: fallback - use existing product tags when this category master is missing/unusable
    console.log('WARN ' + fallbackMode + ', fallback mode (apply-collection-filters v6.39)');
    const products = await fetchAllProducts();
    const tagTitleMap = await fetchAllTags();
    const byPid = new Map(products.map((p) => [Number(p.id), p]));
    const unionPidsLocal = [];
    const seenLocal = new Set();
    for (const cid of collIds) {
      let cp = 1;
      while (true) {
        const rr = await api.request('GET', '/api/skill/product-collection/get-collect-product-list?collection_id=' + cid + '&pageNum=' + cp + '&pageSize=200');
        const items = (rr.data && rr.data.list) || [];
        for (const it of items) { const pid = Number(it.product_id || it.id); if (pid && !seenLocal.has(pid)) { seenLocal.add(pid); unionPidsLocal.push(pid); } }
        if (!items.length || (rr.data && rr.data.total && cp * 200 >= rr.data.total)) break;
        cp++;
      }
    }
    // v6.39: build groups from tag-plan + merged master (value -> real tagId), grouped by attribute
    let tpRows = null;
    let mergedMaster = null;
    try {
      const tp = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'tag-plan.json'), 'utf8'));
      if (Array.isArray(tp.products)) tpRows = tp.products;
    } catch (_) {}
    try { mergedMaster = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'attribute-master.merged.json'), 'utf8')); } catch (_) {}
    const valTagId = new Map();
    if (mergedMaster) for (const a of mergedMaster.attributes) for (const v of a.values) if (v.tagId) valTagId.set(String(v.value).toLowerCase(), Number(v.tagId));
    const pidSet = new Set(unionPidsLocal);
    const attrCounts = {};
    const attrTitles = {};
    for (const row of (tpRows || [])) {
      if (!pidSet.has(Number(row.productId))) continue;
      for (const t of (row.tags || [])) {
        const attrName = t.attrName || 'Tag';
        const k = String(t.value || '').toLowerCase();
        attrCounts[attrName] = attrCounts[attrName] || {};
        attrCounts[attrName][k] = (attrCounts[attrName][k] || 0) + 1;
        attrTitles[attrName] = attrTitles[attrName] || {};
        attrTitles[attrName][k] = t.tagTitle || t.value;
      }
    }
    const attributes = [];
    for (const [attrName, cm] of Object.entries(attrCounts)) {
      const values = Object.entries(cm)
        .map(([k, count]) => ({ value: attrTitles[attrName][k], count, tagTitle: attrTitles[attrName][k], tagId: valTagId.get(k), itemId: '', id: valTagId.get(k) }))
        .filter((v) => v.value && v.tagId && v.count >= 2)
        .sort((a, b) => b.count - a.count)
        .slice(0, 15);
      if (values.length > 1) attributes.push({ name: attrName, values });
    }
    master = { generatedAt: new Date().toISOString(), attributes, assignments: [], fallback: true };
    if (!attributes.length) {
      console.log('WARN no usable tags, writing empty filter block and enabling default price/vendor/availability filters');
      try {
        const fa = await api.request('GET', '/api/skill/product-collection/get-all-filter-attr');
        const all = Array.isArray(fa.data) ? fa.data : ((fa.data && (fa.data.list || fa.data.records)) || []);
        const avail = all.map((x) => x.key || x.code).filter((k) => ['price', 'vendor', 'availability'].includes(k));
        const cur = await api.request('GET', '/api/skill/product-collection/get-current-filter-attr');
        const curCfg = Array.isArray(cur.data) ? cur.data : ((cur.data && (cur.data.list || cur.data.records)) || []);
        const merged = curCfg.filter((c) => !avail.includes(c.key || c.code));
        for (const k of avail) merged.push({ key: k });
        await api.request('POST', '/api/skill/product-collection/set-current-filter-attr', { filter_attr: merged });
      } catch (e) { console.log('WARN default filters enable failed: ' + e.message); }
    }
    try {
      const planFile = require('../base/runtime-context').tempPath('site-builder', 'plan.md');
      fs.appendFileSync(planFile, '\n- filterMode=fallback (' + fallbackMode + ', category=' + (category || 'all') + ', tag groups=' + values.length + ')\n', 'utf8');
    } catch (_) {}
  }
  const assignMap = new Map((master.assignments || []).map((a) => [Number(a.productId), a]));

  // 顺序守卫：filtergroup 依赖 tagId（apply-product-attributes.js 回填）
  const missingTag = [];
  for (const attr of master.attributes) for (const v of attr.values) if (!v.tagId) missingTag.push(attr.name + ':' + v.value);
  if (missingTag.length) {
    console.error('attribute-master.json 缺少 tagId（' + missingTag.slice(0, 10).join(', ') + '）——请先运行 node scripts/builder/apply-product-attributes.js <theme_id> 回填后重试');
    process.exit(2);
  }

  // v6.26: detect shop languages + load translations for filter lang_params
  let i18nBase = 'en';
  let i18nLangs = [];
  const i18nMap = { attributes: {}, values: {} };
  try {
    const langsR = await api.request('POST', '/api/skill/base/get-shop-languages');
    const langsD = langsR.data || {};
    i18nBase = langsD.shop_base_language_code || 'en';
    i18nLangs = (langsD.shop_language_list || []).map((l) => l.code).filter((c) => c && c !== i18nBase);
    if (i18nLangs.length) {
      const tf = require('../base/runtime-context').tempPath('site-builder', 'attribute-translations.json');
      if (fs.existsSync(tf)) {
        try {
          const tr = JSON.parse(fs.readFileSync(tf, 'utf8'));
          i18nMap.attributes = tr.attributes || {};
          i18nMap.values = tr.values || {};
        } catch (_) {}
      }
    }
  } catch (_) {}
  const i18nAttr = (name) => { const m = i18nMap.attributes[name] || {}; const o = {}; for (const c of i18nLangs) if (m[c]) o[c] = m[c]; return o; };
  const i18nVal = (name) => { const m = i18nMap.values[name] || {}; const o = {}; if (m[i18nBase]) o[i18nBase] = m[i18nBase]; else o[i18nBase] = name; for (const c of i18nLangs) if (m[c]) o[c] = m[c]; return o; };

  const collection = JSON.parse(await tf.read(Number(themeId), 'templates', 'collection.json'));
  const main = collection.sections.main;
  // v6.54: filter blocks present -> enable sidebar filter master switch (B2B solar sample defaults false; B2C samples default true, idempotent)
  if (main && main.settings) main.settings.show_filter = true;

  // 并发拉取各专辑商品，并集去重（共享模板只允许一套 filter）
  const unionPids = [];
  const seen = new Set();
  await Promise.all(collIds.map(async (cid) => {
    let cpage = 1;
    while (true) {
      const r = await api.request('GET', '/api/skill/product-collection/get-collect-product-list?collection_id=' + cid + '&pageNum=' + cpage + '&pageSize=200');
      const items = (r.data && r.data.list) || [];
      for (const it of items) {
        const pid = Number(it.product_id || it.id);
        if (pid && !seen.has(pid)) { seen.add(pid); unionPids.push(pid); }
      }
      if (!items.length || (r.data && r.data.total && cpage * 200 >= r.data.total)) break;
      cpage++;
    }
  }));

  // v6.20：product_colors 现状与补充（颜色属性用 color 时）
  const settingsRaw = await tf.read(Number(themeId), 'config', 'settings_data.json');
  const settings = JSON.parse(settingsRaw);
  const curSettings = settings.current || {};
  const productColorsMap = parseProductColors(curSettings.product_colors);
  const colorAttr = master.attributes.find((a) => /^color$/i.test(String(a.name).trim())) || master.attributes.find((a) => /color|colour/i.test(String(a.name)));
  const colorAttrName = colorAttr ? colorAttr.name : null;
  let colorUnresolved = 0;
  let colorDesign = 'default';
  let colorHexToAdd = {};
  let valuesInUse = [];
  if (colorAttr) {
    const counts = {};
    for (const pid of unionPids) {
      const asg = assignMap.get(pid);
      const v = colorAttrName && asg && asg.attributes && asg.attributes[colorAttrName];
      if (v !== undefined && v !== null) { const arr = Array.isArray(v) ? v : [v]; for (const x of arr) counts[x] = (counts[x] || 0) + 1; }
    }
    for (const mv of colorAttr.values) if (counts[mv.value] > 0) valuesInUse.push(mv.value);
    const unresolvedList = [];
    for (const val of valuesInUse) {
      const hex = resolveHex(val, productColorsMap);
      if (!hex) { unresolvedList.push(val); colorUnresolved++; }
      else if (!productColorsMap[normalizeColorName(val)]) colorHexToAdd[val] = hex; // ??????????????
    }
    colorDesign = colorUnresolved >= 2 ? 'default' : 'color';
    console.log((colorAttrName || 'Color') + ' color 判定: unresolved=' + colorUnresolved + ' (' + unresolvedList.join(',') + ') design=' + colorDesign);
  }

  // 用 color 前：补齐 product_colors → 保存全局配置 → 发布 → 抓 HTML 验证 hex 注入
  let htmlHexInjected = null;
  if (colorDesign === 'color' && doPublish) {
    const lines = Object.entries({ ...Object.fromEntries(Object.entries(productColorsMap).map(([k, v]) => [k, v])), ...colorHexToAdd })
      .map(([k, v]) => k + ': ' + v + ',').join('\r\n');
    curSettings.product_colors = lines;
    settings.current = curSettings;
    await tf.write(Number(themeId), 'config', 'settings_data.json', JSON.stringify(settings));
    console.log('已补齐 product_colors（' + Object.keys(colorHexToAdd).length + ' 个颜色）；collection.json 写入 color design 后统一发布验证（v6.34）');
  }

  // v6.34：filter 块构建函数（color 验证失败时以 default 重建）
  let filterIds = [];
  const buildBlocks = (designOverride) => {
  // 保留既有非 filter 块，仅重建 filter 块
  const blocks = {};
  const order = [];
  filterIds = [];
  for (const k of (main.block_order || [])) {
    const b = main.blocks && main.blocks[k];
    if (b && b.type !== 'filter') { blocks[k] = b; order.push(k); }
  }
  // v6.20 fix: filter counts from tag-plan (actual tags) when present
  // v6.37：优先使用合并 tag-plan（tag-plan.json，基于汇总商品属性表统一打 tag），按本大类商品集过滤；回退本大类 tag-plan
  let tagPlanFile = require('../base/runtime-context').tempPath('site-builder', 'tag-plan.json');
  let planByPid = null;
  if (fs.existsSync(tagPlanFile)) {
    try {
      const tp = JSON.parse(fs.readFileSync(tagPlanFile, 'utf8'));
      if (Array.isArray(tp.products) && tp.products.length) {
        const catSet = cat ? new Set((cat.productIds || []).map(Number)) : null;
        planByPid = new Map(tp.products.filter((r) => !catSet || catSet.has(Number(r.productId))).map((r) => [Number(r.productId), r]));
      }
    } catch (_) {}
  }
  if (!planByPid) {
    const cplan = require('../base/runtime-context').tempPath('site-builder', category ? 'tag-plan.' + category + '.json' : 'tag-plan.json');
    tagPlanFile = cplan;
    if (fs.existsSync(cplan)) {
      try {
        const tp = JSON.parse(fs.readFileSync(cplan, 'utf8'));
        if (Array.isArray(tp.products) && tp.products.length) planByPid = new Map(tp.products.map((r) => [Number(r.productId), r]));
      } catch (_) {}
    }
  }
  for (const attr of master.attributes) {
    const counts = {};
    for (const pid of unionPids) {
      if (planByPid) {
        const row = planByPid.get(pid);
        const tags = (row && row.tags) || [];
        for (const t of tags) if (t.attrName === attr.name) counts[t.value] = (counts[t.value] || 0) + 1;
      } else {
        const asg = assignMap.get(pid);
        const v = asg && asg.attributes && asg.attributes[attr.name];
        if (v !== undefined && v !== null) { const arr = Array.isArray(v) ? v : [v]; for (const x of arr) counts[x] = (counts[x] || 0) + 1; }
      }
    }
    const values = attr.values
      .filter((mv) => counts[mv.value] > 0)
      .map((mv) => ({ title: mv.value, id: mv.tagId, count: counts[mv.value], lang_params: [] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);
    if (values.length <= 1) continue; // 单值/无值属性不显示
    const bid = 'filter_' + rand();
    const design = colorAttrName && attr.name === colorAttrName ? (designOverride || colorDesign) : 'default';
    blocks[bid] = {
      name: { text: '按标签筛选', lang_params: { en: 'Filter by tags', tw: '按標籤篩選' } },
      type: 'filter',
      settings: {
        design_filtergroup: design,
        title: { text: attr.name, lang_params: i18nAttr(attr.name) },
        filtergroup: values.map((v) => ({ title: v.title, id: v.id, lang_params: i18nVal(v.title) })),
        show_label: false,
        use_accordion: true,
        open_filtergroup: true,
      },
    };
    filterIds.push({ bid, attr: attr.name, design, count: values.length });
    order.push(bid);
  }
  // v6.20：颜色属性用 color 时放 block_order 首位
  const fc = colorAttrName ? filterIds.find((f) => f.attr === colorAttrName) : null;
  if (fc && fc.design === 'color' && order.length > 1) {
    const idx = order.indexOf(fc.bid);
    if (idx > 0) { order.splice(idx, 1); order.unshift(fc.bid); }
  }
  // v6.39: fallback with no usable tags - still write an empty filter block so the sidebar card exists
  if (filterIds.length === 0 && master && master.fallback) {
    const bid = 'filter_' + rand();
    blocks[bid] = {
      name: { text: '按标签筛选', lang_params: { en: 'Filter by tags', tw: '按標籤篩選' } },
      type: 'filter',
      settings: {
        design_filtergroup: 'default',
        title: { text: 'Tag', lang_params: { cn: '标签' } },
        filtergroup: [],
        show_label: false,
        use_accordion: true,
        open_filtergroup: true,
      },
    };
    order.push(bid);
    filterIds.push({ bid, attr: 'Tag', design: 'default', count: 0 });
  }
  main.blocks = blocks;
  main.block_order = order;
  };

  // 首次写入：含 color design（若适用）；v6.36：目标模板文件不存在时先用 add-template-file 创建
  await ensureTplFile(themeId, tplFile);
  buildBlocks(colorDesign);
  await tf.write(Number(themeId), 'templates', tplFile, JSON.stringify(collection));

  // v6.34：Color 色块 → 发布 + 验证 hex（先写入 color design 再验证，修复'验证先于写入导致假回退'）
  if (colorDesign === 'color') {
    if (doPublish) {
      await publishTheme(themeId);
      try { await api.request('GET', '/api/skill/base/reflush-shop-cache'); } catch (_) {}
      console.log('??????Color ???????? hex ??...');
    } else {
      console.log('?????--publish=0?????? hex ???...');
    }
    if (doVerifyHtml) {
      const handles = await fetchCollectionHandles(collIds);
      const handle = collIds.map((cid) => handles[cid]).find((h) => h) || '';
      if (!handle) {
        // 没有目标页面不能判定通过，也不能据此改写已保存的配色。
        throw new Error('未取到专辑 handle，HTML 预览验收未完成，请补齐后重测。');
      } else {
        const preview = require('../theme/preview-url');
        // HTML 辅助检查也必须领取凭证并验证响应 key，避免把旧 CDN 页面当作最新结果。
        const captured = await preview.inspectPreview(themeId, null, '/collections/' + encodeURIComponent(handle), async pageUrl => {
          const response = await fetchHtml(pageUrl, 20000);
          // 超时、截断或抓取失败不进入业务配色回退，避免把网络故障误当作模版不支持。
          if (!response.ok) throw new Error('专辑 HTML 抓取失败，预览验收未完成。');
          return { status: response.headers[RUNTIME_VALUES.previewStatusHeader], nonce: response.headers[RUNTIME_VALUES.previewKeyHeader], response };
        });
        const res = captured.result.response;
        {
          const samples = valuesInUse.map((v) => resolveHex(v, productColorsMap)).filter(Boolean).slice(0, 8);
          htmlHexInjected = samples.some((h) => res.html.toLowerCase().includes(h.toLowerCase()));
          console.log('HTML 验证: 页面预览通过' + ' hex 注入=' + htmlHexInjected + '（抽查 ' + samples.join(',') + '）');
        }
      }
    } else {
      htmlHexInjected = true;
    }
    if (!htmlHexInjected) {
      colorDesign = 'default';
      console.log('hex 未注入 → ' + (colorAttrName || 'Color') + ' 回退 default 并重建');
      buildBlocks('default');
      await tf.write(Number(themeId), 'templates', tplFile, JSON.stringify(collection));
    }
  } else {
    htmlHexInjected = null;
  }
  const chk = JSON.parse(await tf.read(Number(themeId), 'templates', tplFile));
  const filterCount = (chk.sections.main.block_order || []).filter((k) => chk.sections.main.blocks[k] && chk.sections.main.blocks[k].type === 'filter').length;
  const ok = filterCount > 0;
  console.log(JSON.stringify({ ok, filterBlocks: filterCount, color: { design: colorDesign, unresolved: colorUnresolved, hexInjected: htmlHexInjected, addedHex: colorHexToAdd }, preservedBlocks: Object.keys(main.blocks || {}).length - filterCount, report: filterIds }, null, 2));
  process.exit(ok ? 0 : 2);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
