/* eslint-disable */
/**
 * 条件成立时自动开启「专辑规格主图」插件（rules #91 v6.22，collvariantimage）
 *
 * 条件（两项同时成立才执行）：
 *   ① attribute-master.json 存在"颜色类"属性：
 *      属性名含 color/colour，或属性值可经内置色表解析为 hex（复用 apply-collection-filters 的色表口径）
 *   ② templates/collection.json 存在 design_filtergroup === 'color' 的「按标签筛选」filter 块
 *
 * 成立 → addons-collvariantimage/set { status:1, url_image_status:1, variant_image_status:1 }
 *       → addons-collvariantimage/get 回读断言三项均为 1（失败 exit 2）
 * 不成立 → 打印跳过原因，exit 0（不误报失败）
 * 插件未安装 → 跳过并记录（同 prodattr 处理方式）
 *
 * 用法：node scripts/builder/enable-collvariantimage.js <theme_id> [--dry-run] [--retries=3]
 * 退出码：0=成功（含跳过） | 1=参数错误 | 2=失败
 */
'use strict';
const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');
const tf = require('../theme/theme-file');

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

// 颜色解析色表（与 apply-collection-filters.js BUILTIN_COLORS 同口径）
const BUILTIN_COLORS = {
  'red': '#ff0000', 'yellow': '#ffff00', 'black': '#000000', 'blue': '#0000ff',
  'green': '#00ff00', 'purple': '#800080', 'silver': '#c0c0c0', 'white': '#ffffff',
  'brown': '#7b3f00', 'light-brown': '#feb035', 'dark-turquoise': '#23cddc',
  'orange': '#fe9001', 'tan': '#eacea7', 'violet': '#ee82ee', 'pink': '#ffc0cb',
  'grey': '#808080', 'gray': '#808080',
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
};

function hasColorAttribute(master) {
  for (const attr of (master.attributes || [])) {
    const name = String(attr.name || '').toLowerCase();
    if (name.includes('color') || name.includes('colour')) return attr.name;
    const resolvable = (attr.values || []).some((v) => BUILTIN_COLORS[String(v.value || '').toLowerCase().trim()]);
    if (resolvable) return attr.name;
  }
  return null;
}

function hasColorFilter(collection) {
  const main = collection.sections && collection.sections.main;
  const blocks = (main && main.blocks) || {};
  const order = (main && main.block_order) || [];
  for (const k of order) {
    const b = blocks[k];
    if (b && b.type === 'filter' && b.settings && b.settings.design_filtergroup === 'color') return k;
  }
  return null;
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = (args.find((a) => !a.startsWith('--')) || '').trim();
  if (!/^\d+$/.test(themeId)) { console.error('用法: node scripts/builder/enable-collvariantimage.js <theme_id> [--dry-run]'); process.exit(1); }
  const dryRun = hasFlag(args, 'dry-run');
  const retries = parseInt(getArg(args, 'retries', '3'), 10) || 0;

  // 0) 插件存在性检查
  const init = await callApi('GET', '/api/skill/base/init', null, retries);
  if (!((init.data && init.data.addons) || []).includes('collvariantimage')) {
    console.log(JSON.stringify({ ok: true, skipped: 'collvariantimage 插件未安装，跳过' }, null, 2));
    process.exit(0);
  }

  // 1) 条件①：任一大类/汇总属性总表含颜色属性
  const masterFiles = [];
  const mergedF = require('../base/runtime-context').tempPath('site-builder', 'attribute-master.merged.json');
  if (fs.existsSync(mergedF)) masterFiles.push(mergedF);
  try {
    const cj = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'categories.json'), 'utf8'));
    for (const cat of cj.categories || []) {
      const mf = require('../base/runtime-context').tempPath('site-builder', 'attribute-master.' + cat.key + '.json');
      if (fs.existsSync(mf)) masterFiles.push(mf);
    }
  } catch (_) {}
  if (!masterFiles.length) { const mf = require('../base/runtime-context').tempPath('site-builder', 'attribute-master.json'); if (fs.existsSync(mf)) masterFiles.push(mf); }
  let colorAttr = null;
  for (const mf of masterFiles) { const m = JSON.parse(fs.readFileSync(mf, 'utf8')); const c = hasColorAttribute(m); if (c) { colorAttr = c; break; } }

  // 2) 条件②：任一 collection 布局存在 color filter
  const layouts = ['collection.json'];
  try {
    const cj = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'categories.json'), 'utf8'));
    for (const cat of cj.categories || []) {
      const tt = (cat.template_type || 'collection').replace(/\.json$/, '');
      if (tt !== 'collection') layouts.push(tt + '.json');
    }
  } catch (_) {}
  let colorBlock = null;
  for (const lf of layouts) {
    try { const c = JSON.parse(await tf.read(Number(themeId), 'templates', lf)); const b = hasColorFilter(c); if (b) { colorBlock = b + '@' + lf; break; } } catch (_) {}
  }

  const reasons = [];
  if (!colorAttr) reasons.push('所有属性总表（各大类/汇总）均无颜色类属性');
  if (!colorBlock) reasons.push('所有 collection 布局均无 design_filtergroup=color 的 filter 块');
  if (reasons.length) {
    console.log(JSON.stringify({ ok: true, skipped: '条件不成立', reasons, colorAttr, colorBlock }, null, 2));
    process.exit(0);
  }

  const payload = { status: 1, url_image_status: 1, variant_image_status: 1 };
  if (dryRun) {
    console.log(JSON.stringify({
      dryRun: true,
      conditions: { colorAttr, colorBlock },
      wouldSet: payload,
      note: 'dry-run 未调用 set；确认后去掉 --dry-run 执行',
    }, null, 2));
    process.exit(0);
  }

  const setR = await callApi('POST', '/api/skill/addons-collvariantimage/set', payload, retries);
  if (setR.code !== 200) { console.error('collvariantimage set 失败: ' + setR.message); process.exit(2); }

  // 3) 回读验证
  const getR = await callApi('GET', '/api/skill/addons-collvariantimage/get', null, retries);
  const g = getR.data || {};
  const ok = Number(g.status) === 1 && Number(g.url_image_status) === 1 && Number(g.variant_image_status) === 1;
  console.log(JSON.stringify({ ok, set: payload, readback: { status: g.status, url_image_status: g.url_image_status, variant_image_status: g.variant_image_status }, conditions: { colorAttr, colorBlock } }, null, 2));
  process.exit(ok ? 0 : 2);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
