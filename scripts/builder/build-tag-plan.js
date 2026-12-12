/* eslint-disable */
/**
 * 商品 Tag 方案生成（rules #91 v6.20：清空重打 + 权重 + 均匀覆盖；v6.21：规格属性参与）
 *
 * 输入：temp/site-builder/attribute-master.json（含 112 商品 assignments + 属性值表）
 * 输出：temp/site-builder/tag-plan.json
 *   { productId, title, tags: [{attrName, value, tagTitle, weight, spec}],
 *     productattr: { <属性名>: <值或数组> } }
 *
 * 逻辑（用户铁律）：
 *   1) tag 必须来自属性总表（master.values），相关性硬约束：
 *      - assignment 明确值 → weight=100（必选）
 *      - 标题关键词命中（值词表/同义词）→ weight=50-85（可选）
 *      - weight < floor(默认 40) 一律不选；禁止硬凑无关 tag
 *   2) 非规格 tag ≤ maxTags（默认 10，优先 ≤6）：按 (weight 降序, 覆盖升序) 贪心，
 *      覆盖数少的属性值在同权重下优先（均匀软目标）
 *   3) 规格属性（variants options）参与（v6.21）：
 *      - 规格名映射：小写含 finish/color/colour → 颜色类属性（优先精确名 Color）；否则精确/包含匹配现有总表属性名；无映射忽略
 *      - 规格值归一化匹配：先精确 → 再总表值短语包含（词边界）→ 去修饰词后重试；
 *        一个规格值最多命中一个总表值（取最长），多规格值命中同一总表值去重；未命中忽略（不扩展总表）
 *      - 规格 tag 标记 spec=true、weight=100，**不计入 ≤10/≤6 数量限制**（全部追加）
 *      - productattr 合并：映射属性值 = assignment 值 ∪ 规格命中值（去重），多值写 productattr_info.item_ids
 *   4) weight 仅用于内部排序/选择（tag API 无权重字段）
 *
 * 用法：node scripts/builder/build-tag-plan.js [--dry-run] [--max-tags=10] [--floor=40] [--retries=3]
 * 退出码：0=成功（含 dry-run） | 1=参数错误 | 2=失败
 */
'use strict';
const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}
function hasFlag(args, name) { return args.includes('--' + name); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function callApi(method, url, body, retries) {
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

// v6.31: 移除行业硬编码关键词表（灯具站上下文污染）；标题加分由 assignment 权重承担
const KEYWORDS = {};

function keywordScore(attrName, value, title) {
  const t = String(title || '').toLowerCase();
  if (!t) return 0;
  const map = (KEYWORDS[attrName] || {})[value];
  if (!map || map.length === 0) return 0;
  // 精确短语命中 → 高分
  const phrase = String(value).toLowerCase();
  if (t.includes(phrase)) return 85;
  const hits = map.filter((k) => t.includes(k)).length;
  if (hits === 0) return 0;
  return Math.min(50 + hits * 12, 80);
}

// ---------- v6.21 规格处理 ----------

// 规格名 → 属性名映射（随行业扩展，禁止写死行业）
function mapSpecName(name, master) {
  const n = String(name || '').trim().toLowerCase();
  if (!n) return null;
  const attrNames = (master.attributes || []).map((a) => a.name);
  // v6.31：颜色类规格（finish/color/colour）→ 颜色类属性（优先精确名 Color）
  if (/\b(finish|color|colour|colours?)\b/.test(n)) {
    const fc = attrNames.find((x) => String(x).toLowerCase().includes('color') || String(x).toLowerCase().includes('colour'));
    if (fc) return fc;
  }
  // 精确匹配现有属性名
  const exact = attrNames.find((x) => String(x).toLowerCase() === n);
  if (exact) return exact;
  // 包含匹配（如 "Size" 匹配 "Sizes"）
  const contains = attrNames.find((x) => String(x).toLowerCase().includes(n) || n.includes(String(x).toLowerCase()));
  return contains || null;
}

// 规格值修饰词（用于去修饰后重试匹配；顺序敏感，长词在前）

// v6.34：首字母大写（sentence case）——首字符大写、其余不变（不破坏 T-C/ODM 等缩写）
function sentenceCase(s) {
  const str = String(s == null ? '' : s).trim();
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

const SPEC_MODIFIERS = [
  'natural white', 'special edition', 'black red', 'putty grey', 'olive green',
  'galvanised', 'galvanized', 'polished', 'weathered', 'satin', 'antique', 'rusty',
  'matte', 'matt', 'brushed', 'matt black', 'textured',
];

// 颜色等拼写同义词（归一化到 master 值，避免 gray/grey 拆成两个值）
const SPEC_SYNONYMS = [
  // v6.45 ????????Rothy's/Allbirds/Oliver Cabell?????? ? ????? master Color ???????? filter tag ? hex swatch ????
  { re: /\bgra?y/, to: 'grey' },
  { re: /\bnight song|midnight song|sapphire and onyx|cobalt chain|cobalt/, to: 'navy' },
  { re: /\bportobello|wren|chocolate|cinnamon|toffee|caramel|cocoa|hazelnut|chestnut|acorn|pecan|walnut|tobacco|espresso|cortado|mocha|java|dark roast|morel|porcini|butternut|hudson|peppercorn|dark bistro|bistro|wheat|butterscotch|coconut|coco|almond|sienna|cabernet|moonflower|tux|camel|cowboy|tawny|captoe/, to: 'brown' },
  { re: /\bdesert cat|classic cat|little cat|amber cat|sandy cat|kitty cat|toasty cat|spotted cat|sable spot|tortoise|cheetah|leopard|cat/, to: 'beige' },
  { re: /\becru|cream|vanilla|oat|latte|marzipan|buttercream|meringue|parchment|sandstone|sandbar|sand|dune|sesame|bone|shortbread|macadamia|honeybun|conch|pelican|toffee raffia|tan woven|soft sesame|sandy crochet|vanilla wafer|cream puff|cream woven|vanilla basketweave|parchment basketweave|seashell|shore|husk|pebble|sparrow|safari|jasper|picnic|cosmos|lion|tiramisu|frappe/, to: 'beige' },
  { re: /\bivory|chalk|optic|opal|pearl|grand piano|polar|arctic yin yang|ghost/, to: 'white' },
  { re: /\bdove|shadow|slate|charcoal|fog|stone|carbon|anthracite|belmont|atlanta|silver|pewter|smoke/, to: 'grey' },
  { re: /\bblack|onyx|nero|chicago|ink/, to: 'black' },
  { re: /\bblue|atlantic|sky|azure|cobalt|denim|tide pool|harbor|sailor|sea|marine|ocean|blueberry|indigo daisy|lagoon|turbo|zoom|aquamarine|buoy|coastline/, to: 'blue' },
  { re: /\bgreen|olive|sage|mint|emerald|forest|spruce|everglade|teal|clover|sprout|ivy|turf|chartreuse|seaweed|cypress|sour apple|pine/, to: 'green' },
  { re: /\bred|crimson|scarlet|ruby|cherry|raspberry|watermelon|cranberry|cayenne|firecracker|pomegranate|imperial|hot sauce|rouge|siren|grenache|sangria|syrah|russet|cabernet/, to: 'red' },
  { re: /\bpink|rose|blush|tutu|ballerina|bubblegum|flamingo|peony|fuchsia|cupid|soft orchid|dragon fruit|fairy|tulip|poppy|snapdragon|jasmine|love bird/, to: 'pink' },
  { re: /\borange|tangerine|apricot|terracotta|sunkiss|paprika|golden sun|saffron/, to: 'orange' },
  { re: /\byellow|gold|honey|mustard|daffodil|lemonade|sunbeam|sunshine|buttercup|dandelion|metallic prosecco|glitzy gold|light gold|golden silver/, to: 'yellow' },
  { re: /\bpurple|plum|lilac|lavender|grape|mulberry|violet|velvet plum|plum berry|orchid|iris/, to: 'purple' },
  { re: /\bnatural|neutral|nude/, to: 'natural' },
  { re: /\bmulti|stripe|plaid|camo|check|herringbone|chevron|dot|chain|lattice|pattern|woven|mesh|knit|raffia|boucl?|metallic|print|tweed|zig|bloom|sardine|daisy|exotic|decon|daybreak|wave|retro|silly|piano|shimmer|zebra|star studded|tortoise chain|sorbet|tidal|terra|khaki|butterscotch stripe|classic micro|diamond|freestyle|dugout|dusk|rodeo|pop|crochet|luna/, to: 'multi' },
];

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 归一化匹配：返回命中的总表值（master value），未命中返回 null
function matchSpecValue(rawValue, attr, master) {
  const v = String(rawValue || '').trim();
  if (!v) return null;
  const lower = v.toLowerCase();
  // 同义词归一化（精确匹配前）
  for (const s of SPEC_SYNONYMS) {
    if (s.re.test(lower)) {
      const synHit = (attr.values || []).find((x) => String(x.value).toLowerCase() === s.to);
      if (synHit) return synHit.value;
    }
  }
  const values = attr.values.slice().sort((a, b) => String(b.value).length - String(a.value).length); // 最长优先
  // 1) 精确
  const exact = values.find((x) => String(x.value).toLowerCase() === lower);
  if (exact) return exact.value;
  // 2) 总表值短语包含（词边界）
  for (const x of values) {
    const target = String(x.value).toLowerCase();
    if (!target) continue;
    const re = new RegExp('\\b' + escapeRegExp(target).replace(/\\\s+/g, '\\s+') + '\\b', 'i');
    if (re.test(lower)) return x.value;
  }
  // 3) 去修饰词后重试（先精确后包含）
  let core = lower;
  for (const m of SPEC_MODIFIERS) {
    core = core.split(' ' + m).join(' ').split(m + ' ').join(' ').trim();
  }
  core = core.replace(/\s+/g, ' ').trim();
  if (core && core !== lower) {
    const exact2 = values.find((x) => String(x.value).toLowerCase() === core);
    if (exact2) return exact2.value;
    for (const x of values) {
      const target = String(x.value).toLowerCase();
      if (!target) continue;
      const re = new RegExp('\\b' + escapeRegExp(target).replace(/\\\s+/g, '\\s+') + '\\b', 'i');
      if (re.test(core)) return x.value;
    }
  }
  return null;
}

// 提取商品规格命中的规格 tag（spec=true，weight=100）
function collectSpecTags(product, master, specCoverage) {
  const specTags = [];
  const seen = new Set();
  const attrByName = new Map((master.attributes || []).map((a) => [a.name, a]));
  for (const opt of (product.options || [])) {
    const attrName = mapSpecName(opt.name, master);
    if (!attrName) continue;
    const attr = attrByName.get(attrName);
    if (!attr) continue;
    const items = Array.isArray(opt.items) ? opt.items : String(opt.items || '').split(/,|\//).map((s) => s.trim());
    for (const item of items) {
      const hit = matchSpecValue(item, attr, master);
      let mv = null;
      if (hit) {
        mv = attr.values.find((x) => x.value === hit);
      } else {
        const rawKey = attrName + '::' + String(item).trim();
        if ((specCoverage[rawKey] || 0) >= 2) {
          const lowKey = String(item).trim().toLowerCase();
          mv = attr.values.find((x) => String(x.value).toLowerCase() === lowKey);
          if (!mv) {
            mv = { value: String(item).trim(), count: specCoverage[rawKey], tagTitle: sentenceCase(lowKey), tagId: undefined, itemId: undefined };
            attr.values.push(mv);
          }
        }
      }
      if (!mv) continue;
      const key = attrName + '::' + mv.value;
      if (seen.has(key)) continue;
      seen.add(key);
      specTags.push({ attrName, value: mv.value, tagTitle: mv.tagTitle, weight: 100, spec: true });
    }
  }
  return specTags;
}

function planProduct(product, master, assignMap, coverage, floor, specCoverage) {
  const asg = assignMap.get(Number(product.id));
  const assigned = (asg && asg.attributes) || {};
  const title = product.title || product.name || '';
  const candidates = [];
  for (const attr of master.attributes) {
    const av = assigned[attr.name];
    const assignedVals = av === undefined || av === null ? [] : (Array.isArray(av) ? av : [av]);
    for (const mv of attr.values) {
      let weight = 0;
      if (assignedVals.includes(mv.value)) {
        weight = 100;
      } else {
        weight = keywordScore(attr.name, mv.value, title);
      }
      if (weight < floor) continue;
      candidates.push({ attrName: attr.name, value: mv.value, tagTitle: mv.tagTitle, weight, coverCount: coverage[attr.name + '::' + mv.value] || 0 });
    }
  }
  // 同属性同值去重
  const seen = new Set();
  const uniq = [];
  for (const c of candidates) {
    const k = c.attrName + '::' + c.value;
    if (seen.has(k)) continue;
    seen.add(k);
    uniq.push(c);
  }
  // 排序：weight 降序 → 覆盖升序（均匀软目标）
  uniq.sort((a, b) => (b.weight - a.weight) || (a.coverCount - b.coverCount));
  // 非规格选择：weight=100 全保留；其余填至 6；强匹配（≥70）可扩至 maxTags（规格 tag 不计入）
  const strong = uniq.filter((c) => c.weight === 100);
  const rest = uniq.filter((c) => c.weight < 100);
  const selected = strong.slice(0, maxTagsDefault);
  for (const c of rest) {
    if (selected.length >= maxTagsDefault) break;
    if (selected.length >= 6 && c.weight < 70) continue;
    selected.push(c);
  }
  const tags = selected.map((c) => ({ attrName: c.attrName, value: c.value, tagTitle: c.tagTitle, weight: c.weight, spec: false }));

  // v6.21：规格 tag 全部追加（不计入数量限制），与 assignment 命中去重
  const specTags = collectSpecTags(product, master, specCoverage);
  // v6.21??? tag ?? ?8???????????????????
  const specDropped = specTags.length > specMaxTagsDefault ? specTags.length - specMaxTagsDefault : 0;
  const specKept = specTags.slice(0, specMaxTagsDefault);
  const tagKey = new Set(tags.map((t) => t.attrName + '::' + t.value));
  for (const st of specKept) {
    if (tagKey.has(st.attrName + '::' + st.value)) continue;
    tagKey.add(st.attrName + '::' + st.value);
    tags.push(st);
  }

  // productattr：assignment 全量 + 规格命中值合并（去重，多值支持）
  // productattr?assignment ?????? master.values ?????+ ????????????????
  const productattr = {};
  for (const attr of master.attributes) {
    const av = assigned[attr.name];
    if (av === undefined || av === null) continue;
    const arr = Array.isArray(av) ? av : [av];
    const valid = arr.filter((val) => attr.values.some((x) => x.value === val));
    if (valid.length) productattr[attr.name] = valid.length > 1 ? valid : valid[0];
  }
  for (const st of specKept) {
    const cur = productattr[st.attrName];
    const arr = cur === undefined || cur === null ? [] : (Array.isArray(cur) ? cur : [cur]);
    if (!arr.includes(st.value)) arr.push(st.value);
    productattr[st.attrName] = arr;
  }
  return { productId: product.id, title, tags, productattr, specTags: specKept.length, specDropped };
}

let specMaxTagsDefault = 8;
let maxTagsDefault = 10;


// v6.35/37：读取大类商品集合——优先该大类专辑商品并集（category.productIds，collection 成员关系），回退 productCategoryMap
function loadCategorySet(category) {
  const cj = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'categories.json'), 'utf8'));
  const cat = (cj.categories || []).find((c) => c.key === category);
  if (cat && Array.isArray(cat.productIds) && cat.productIds.length) return new Set(cat.productIds.map(Number));
  return new Set(Object.entries(cj.productCategoryMap || {}).filter(([, v]) => v === category).map(([k]) => Number(k)));
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = hasFlag(args, 'dry-run');
  const floor = parseInt(getArg(args, 'floor', '40'), 10) || 40;
  maxTagsDefault = parseInt(getArg(args, 'max-tags', '10'), 10) || 10;
  specMaxTagsDefault = parseInt(getArg(args, 'spec-max-tags', '8'), 10) || 8;
  const retries = parseInt(getArg(args, 'retries', '3'), 10) || 0;
  if (specMaxTagsDefault > 8) { console.error('spec-max-tags ???? 8???????? tag ?????'); process.exit(1); }
  if (maxTagsDefault > 10) { console.error('max-tags 不得超过 10（用户铁律，非规格 tag）'); process.exit(1); }

  const category = getArg(args, 'category', '');
  // v6.37：--master=<file> 可指定汇总商品属性表（attribute-master.merged.json），基于合并总表统一打 tag；
  //        v6.37.1：未指定且存在大类时默认使用汇总商品属性表（避免误用旧的全站总表 attribute-master.json）
  let masterArg = getArg(args, 'master', '');
  if (!masterArg && !category) {
    try {
      const cj0 = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'categories.json'), 'utf8'));
      if ((cj0.categories || []).length && fs.existsSync(require('../base/runtime-context').tempPath('site-builder', 'attribute-master.merged.json'))) masterArg = 'attribute-master.merged.json';
    } catch (_) {}
  }
  const masterFile = require('../base/runtime-context').tempPath('site-builder', masterArg || (category ? 'attribute-master.' + category + '.json' : 'attribute-master.json'));
  if (!fs.existsSync(masterFile)) { console.error('缺少 attribute-master.json（先运行 build-attribute-master.js）'); process.exit(1); }
  const master = JSON.parse(fs.readFileSync(masterFile, 'utf8'));
  // v6.12+: relevance=ignored 商品（如运费占位）跳过 tag 规划
  const ignoredIds = new Set();
  try {
    const sd = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'site-data.json'), 'utf8'));
    for (const p of sd.products || []) if (p.relevance === 'ignored') ignoredIds.add(Number(p.id));
  } catch (_) {}

  if (!master.assignments || master.assignments.length === 0) { console.error('attribute-master.json 无 assignments'); process.exit(1); }

  const catSet = category ? loadCategorySet(category) : null;
  let products = (await fetchProducts(retries)).filter((p) => !ignoredIds.has(Number(p.id)) && !/shipment fee|运费/i.test(String(p.title || ''))).filter((p) => !catSet || catSet.has(Number(p.id))); // v6.12/6.35
  const planPids = new Set((master.assignments || []).map((a) => Number(a.productId)));
  const missing = products.filter((p) => !planPids.has(Number(p.id)));
  // v6.37：汇总商品属性表模式（--master=merged）下未纳入商品（无大类归属/异常商品）跳过不打 tag，仅告警
  const allowMissing = hasFlag(args, 'allow-missing') || /merged\.json$/.test(masterArg);
  if (missing.length) {
    if (allowMissing) {
      console.log('⚠️ 跳过未纳入属性总表的商品（' + missing.map((p) => p.id).join(',') + '）——无大类归属或异常商品，不打 tag');
      products = products.filter((p) => planPids.has(Number(p.id)));
    } else {
      console.error('存在未纳入属性总表的商品（' + missing.map((p) => p.id).join(',') + '），请先补齐 assignment 并重建 master');
      process.exit(2);
    }
  }

  // 全局覆盖基线（基于 assignment 值计数）
  // spec value coverage across products (auto-extend master threshold)
  const specCoverage = {};
  for (const p of products) {
    for (const opt of (p.options || [])) {
      const attrName = mapSpecName(opt.name, master);
      if (!attrName) continue;
      const items = Array.isArray(opt.items) ? opt.items : String(opt.items || '').split(/,|\//).map((s) => s.trim());
      for (const item of items) {
        const k = attrName + '::' + String(item).trim();
        specCoverage[k] = (specCoverage[k] || 0) + 1;
      }
    }
  }
  const coverage = {};
  for (const a of master.assignments || []) {
    for (const attr of master.attributes) {
      const av = a.attributes && a.attributes[attr.name];
      if (av === undefined || av === null) continue;
      const arr = Array.isArray(av) ? av : [av];
      for (const v of arr) {
        const k = attr.name + '::' + v;
        coverage[k] = (coverage[k] || 0) + 1;
      }
    }
  }

  const assignMap = new Map((master.assignments || []).map((a) => [Number(a.productId), a]));
  const plan = [];
  for (const p of products) plan.push(planProduct(p, master, assignMap, coverage, floor, specCoverage));

  // 覆盖统计（按最终方案；规格 tag 计入 filter 覆盖，单独统计 spec）
  const finalCoverage = {};
  const perAttrStats = {};
  let sum = 0, min = Infinity, max = 0, zeroTag = 0;
  let specProducts = 0, specTotal = 0;
  let specMaxPerProduct = 0, specDroppedTotal = 0;
  const specHits = {};
  for (const row of plan) {
    sum += row.tags.length;
    if (row.tags.length < min) min = row.tags.length;
    if (row.tags.length > max) max = row.tags.length;
    if (row.tags.length === 0) zeroTag++;
    if (row.specTags > 0) specProducts++;
    if (row.specTags > specMaxPerProduct) specMaxPerProduct = row.specTags;
    specDroppedTotal += (row.specDropped || 0);
    specTotal += row.specTags;
    for (const t of row.tags) {
      const k = t.attrName + '::' + t.value;
      finalCoverage[k] = (finalCoverage[k] || 0) + 1;
      if (!perAttrStats[t.attrName]) perAttrStats[t.attrName] = {};
      perAttrStats[t.attrName][t.value] = (perAttrStats[t.attrName][t.value] || 0) + 1;
      if (t.spec) {
        if (!specHits[t.attrName]) specHits[t.attrName] = {};
        specHits[t.attrName][t.value] = (specHits[t.attrName][t.value] || 0) + 1;
      }
    }
  }

  // 非规格 tag 数量校验（每商品 ≤10 且优先 ≤6）
  const over10 = plan.filter((r) => r.tags.filter((t) => !t.spec).length > 10).map((r) => r.productId);
  if (over10.length) {
    console.error('存在非规格 tag 超过 10 的商品: ' + over10.join(',')); 
    process.exit(2);
  }

  const out = {
    generatedAt: new Date().toISOString(),
    floor,
    maxTags: maxTagsDefault,
    products: plan,
    coverage: finalCoverage,
    stats: {
      products: plan.length,
      avgTags: plan.length ? +(sum / plan.length).toFixed(2) : 0,
      minTags: plan.length ? min : 0,
      maxTags: max,
      zeroTagProducts: zeroTag,
      specMaxTags: specMaxTagsDefault,
      specProducts,
      specMaxPerProduct,
      specDroppedTotal,
      specTotal,
      specHits,
      perAttr: perAttrStats,
    },
  };

  if (!dryRun) {
    const outFile = require('../base/runtime-context').tempPath('site-builder', category ? 'tag-plan.' + category + '.json' : 'tag-plan.json');
    fs.writeFileSync(masterFile, JSON.stringify(master, null, 2), 'utf8'); // persist auto-extended spec values (tagId/itemId backfilled by apply-product-attributes)
    fs.writeFileSync(outFile, JSON.stringify(out, null, 2), 'utf8');
    console.log(JSON.stringify({ ok: true, outFile, stats: out.stats, coverageSample: Object.entries(finalCoverage).slice(0, 15).map(([k, v]) => k + '=' + v) }, null, 2));
    process.exit(0);
  }

  console.log(JSON.stringify({
    dryRun: true,
    stats: out.stats,
    coverageSample: Object.entries(finalCoverage).slice(0, 30).map(([k, v]) => k + '=' + v),
    perAttrSummary: Object.fromEntries(Object.entries(perAttrStats).map(([a, vals]) => [a, Object.keys(vals).length + ' 值/' + Object.values(vals).reduce((s, x) => s + x, 0) + ' 个商品tag'])),
    note: 'dry-run 未写文件；确认分布后去掉 --dry-run 生成 tag-plan.json',
  }, null, 2));
  process.exit(0);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
