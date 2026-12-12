/* eslint-disable */
/**
 * 智能建站-专辑模板规范化 + 同步 + template_type 绑定（rules #85/#95/#101，v6.38）
 * 每个大类一个 collection 模板文件（首类 collection.json，其余 collection.<key>.json）。
 * 铁律：
 *  1) 规范化（rules #85）：base collection.json 的 main-collection-product-grid 必须
 *     无 banner_promotion 子块、settings.sidebar='fixed'（画布外边栏）、settings.grid_columns='4'；
 *     main-collection-page-header 必须 settings.image_position='top' + settings.layout='inside'
 *     （保守方案，避免白底图文字不可读）。
 *  2) 同步（rules #95）：后续对 templates/collection.json 的任何修改，必须同步到所有
 *     collection.<key>.json——本脚本以规范化后的 base 为源，将非 filter 部分覆盖到每个大类模板，
 *     并保留各模板自己的 filter 块（每大类专属侧栏过滤）。
 *  3) 绑定（rules #95/#101）：对每个大类的全部专辑（collectionIds）调用
 *     product-collection/update 保存 template_type（值=实际模板文件名去 .json，含 -cat 冲突后缀），
 *     并回读 info 断言一致——修复"只生成布局文件、专辑未保存 template_type"的文档-脚本落差。
 *  4) 一级大类仅指顶部菜单挂载商品专辑（url_type=2）的一级菜单；挂载自定义页面等忽略
 *     （define-categories.js 已按此划分，本脚本仅绑定 categories.json 中的专辑）。
 * v6.36：目标文件不存在时使用 add-template-file 接口复制生成（无需装修后台手动新建）。
 * 用法：node scripts/builder/sync-collection-templates.js <theme_id>
 */
'use strict';
const fs = require('fs');
const path = require('path');
const tf = require('../theme/theme-file');
const api = require('../base/api-client');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function deepCopy(o) { return JSON.parse(JSON.stringify(o)); }

// 去掉全部 filter 块（保留非 filter 块与顺序）
function stripFilterBlocks(tpl) {
  for (const sec of Object.values(tpl.sections || {})) {
    const blocks = sec.blocks || {};
    const order = sec.block_order || [];
    const keepOrder = order.filter((k) => blocks[k] && blocks[k].type !== 'filter');
    const newBlocks = {};
    for (const k of keepOrder) newBlocks[k] = blocks[k];
    sec.blocks = newBlocks;
    sec.block_order = keepOrder;
  }
  return tpl;
}

// 以 base（collection.json）为源，保留当前模板（cur）自己的 filter 块
function mergeBaseWithOwnFilters(base, cur) {
  const merged = deepCopy(base);
  for (const [sk, sec] of Object.entries(merged.sections || {})) {
    const blocks = sec.blocks || {};
    const order = sec.block_order || [];
    const keepOrder = order.filter((k) => blocks[k] && blocks[k].type !== 'filter');
    const newBlocks = {};
    for (const k of keepOrder) newBlocks[k] = blocks[k];
    const curSec = cur.sections && cur.sections[sk];
    if (curSec && curSec.blocks) {
      for (const [bk, b] of Object.entries(curSec.blocks)) {
        if (b.type === 'filter') { newBlocks[bk] = deepCopy(b); keepOrder.push(bk); }
      }
    }
    sec.blocks = newBlocks;
    sec.block_order = keepOrder;
  }
  return merged;
}

// v6.38：规范化 base（rules #85/#101）——移除促销广告、侧栏固定、每行 4 列、横幅保守配置
// v6.41：解析全局深色配色方案（方案1）——dark 键名 → 深色命名 → 深色背景 → default 兜底
function hexLuminance(hex) {
  const m = String(hex || '').match(/^#?([0-9a-fA-F]{6})$/);
  if (!m) return 255;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}
function resolveDarkScheme(schemes) {
  const keys = Object.keys(schemes || {});
  if (keys.includes('dark')) return 'dark';
  const darkName = keys.find((k) => /dark|night|black|charcoal|navy|graphite|midnight/i.test(k));
  if (darkName) return darkName;
  const darkBg = keys.find((k) => {
    const bg = schemes[k] && schemes[k].settings && schemes[k].settings.background;
    return typeof bg === 'string' && hexLuminance(bg) < 128;
  });
  if (darkBg) return darkBg;
  if (keys.includes('default')) return 'default';
  return keys[0] || '';
}
// v6.47: 配色1 = color_schemes 列表第一个方案（用户指示，禁纯黑 dark）
function resolveScheme1(schemes) {
  const keys = Object.keys(schemes || {});
  return keys[0] || '';
}
function normalizeBase(tpl, colorSchemes, defaultColorScheme) {
  const report = { removedBannerPromotion: [], sidebarFixed: [], gridColumns4: [], headerConservative: [] };
  for (const [sk, sec] of Object.entries(tpl.sections || {})) {
    if (sec.type === 'main-collection-product-grid') {
      const blocks = sec.blocks || {};
      const order = sec.block_order || [];
      const removed = order.filter((k) => blocks[k] && blocks[k].type === 'banner_promotion');
      const keepOrder = order.filter((k) => !(blocks[k] && blocks[k].type === 'banner_promotion'));
      const newBlocks = {};
      for (const k of keepOrder) newBlocks[k] = blocks[k];
      sec.blocks = newBlocks;
      sec.block_order = keepOrder;
      if (removed.length) report.removedBannerPromotion.push({ section: sk, blocks: removed });
      const st = sec.settings || (sec.settings = {});
      if (st.sidebar !== 'fixed') { st.sidebar = 'fixed'; report.sidebarFixed.push(sk); }
      if (String(st.grid_columns) !== '4') { st.grid_columns = '4'; report.gridColumns4.push(sk); }
    } else if (sec.type === 'main-collection-page-header') {
      const st = sec.settings || (sec.settings = {});
      if (st.image_position !== 'top') { st.image_position = 'top'; report.headerConservative.push(sk + '.image_position'); }
      if (st.layout !== 'inside') { st.layout = 'inside'; report.headerConservative.push(sk + '.layout'); }
      // v6.41：方案1 color_scheme——从主题全局 color_schemes 列表取深色方案（禁写不存在的 key）
      const scheme = defaultColorScheme || resolveScheme1(colorSchemes); // v6.48 随从全局主体配色方案
      if (scheme && st.color_scheme !== scheme) { st.color_scheme = scheme; report.headerConservative.push(sk + '.color_scheme'); }
    }
  }
  return { tpl, report };
}

// v6.38：绑定 template_type 到专辑并回读校验（rules #95/#101）
async function bindCollectionTemplateType(collId, templateType) {
  // v6.38.1: product-collection/update is a full-replace API - echo ALL writable fields from info
  // and only change template_type; otherwise body_html/meta/images get cleared (incident 2026-08-14).
  const infoR = await api.get('/api/skill/product-collection/info?id=' + collId);
  if (infoR.code !== 200 || !infoR.data) throw new Error('collection info failed: id=' + collId + ' ' + (infoR.message || ''));
  const d = infoR.data;
  const body = {
    id: Number(d.id),
    type: Number(d.type),
    title: d.title || '',
    handle: d.handle || '',
    body_html: d.body_html || '',
    meta_is_edit: d.meta_is_edit !== undefined ? Number(d.meta_is_edit) : 2,
    meta_title: d.meta_title || '',
    meta_keywords: d.meta_keywords || '',
    meta_description: d.meta_description || '',
    image: d.image || '',
    width: d.width || 0,
    height: d.height || 0,
    ratio: d.ratio !== undefined && d.ratio !== null && String(d.ratio) !== '' ? String(d.ratio) : '',
    image_h5: d.image_h5 || '',
    width_h5: d.width_h5 || 0,
    height_h5: d.height_h5 || 0,
    ratio_h5: d.ratio_h5 !== undefined && d.ratio_h5 !== null && String(d.ratio_h5) !== '' ? String(d.ratio_h5) : '',
    sort_order: d.sort_order || 0,
    automated_type: Number(d.automated_type || 1),
    automated_rules: Array.isArray(d.automated_rules) ? d.automated_rules : [],
    translate_type: d.translate_type !== undefined ? Number(d.translate_type) : 3,
    remote_id: d.remote_id || '',
    custom_url_info: Array.isArray(d.custom_url_info) ? d.custom_url_info : [],
    template_type: templateType,
  };
  const r = await api.post('/api/skill/product-collection/update', body);
  if (r.code !== 200) throw new Error('collection update failed: id=' + collId + ' ' + (r.message || ''));
  const v = await api.get('/api/skill/product-collection/info?id=' + collId);
  const got = v.data && v.data.template_type;
  if (String(got) !== String(templateType)) {
    throw new Error('template_type verify failed: id=' + collId + ' expect=' + templateType + ' got=' + got);
  }
  return { id: Number(collId), template_type: templateType, verified: true };
}

async function fileExists(themeId, file) {
  try { const c = await tf.read(Number(themeId), 'templates', file); return typeof c === 'string' && c.trim().length > 0; } catch (_) { return false; }
}

async function main() {
  const themeId = (process.argv.slice(2).find((a) => !a.startsWith('--')) || '').trim();
  if (!/^\d+$/.test(themeId)) { console.error('用法: node scripts/builder/sync-collection-templates.js <theme_id>'); process.exit(1); }
  const catFile = require('../base/runtime-context').tempPath('site-builder', 'categories.json');
  if (!fs.existsSync(catFile)) { console.error('缺少 categories.json（先运行 define-categories.js）'); process.exit(1); }
  const cj = JSON.parse(fs.readFileSync(catFile, 'utf8'));
  const categories = cj.categories || [];

  // 1) 规范化 base 并写回 collection.json（v6.41：读取全局 color_schemes 供方案1 color_scheme 使用）
  const rawBase = JSON.parse(await tf.read(Number(themeId), 'templates', 'collection.json'));
  const settingsData = JSON.parse(await tf.read(Number(themeId), 'config', 'settings_data.json'));
  const colorSchemes = (settingsData.current && settingsData.current.color_schemes) || settingsData.color_schemes || {};
  const { tpl: base, report: normalizeReport } = normalizeBase(deepCopy(rawBase), colorSchemes, (settingsData.current && settingsData.current.default_color_scheme) || '');
  await tf.write(Number(themeId), 'templates', 'collection.json', JSON.stringify(base));

  const recFile = require('../base/runtime-context').tempPath('site-builder', 'category-template-files.json');
  let rec = {};
  try { rec = JSON.parse(fs.readFileSync(recFile, 'utf8')); } catch (_) {}
  const results = [];
  for (const cat of categories) {
    const tt0 = (cat.template_type || 'collection').replace(/\.json$/, '');
    if (tt0 === 'collection') continue; // 首类即 base（templates/collection.json），已在第 1 步规范化
    // v6.37：模板名冲突安全——已记录的名字直接复用；否则若 collection.<key>.json 已存在（系统占用/他建）则换 -cat 后缀
    let target = rec[cat.key];
    if (!target) {
      const cand = tt0 + '.json';
      if (await fileExists(themeId, cand)) {
        let alt = 'collection.' + cat.key + '-cat.json';
        let n = 2;
        while (await fileExists(themeId, alt)) { alt = 'collection.' + cat.key + '-cat' + n + '.json'; n++; }
        target = alt;
      } else {
        target = cand;
      }
      rec[cat.key] = target;
    }
    const targetName = target.replace(/\.json$/, '').replace(/^collection\./, '');
    let merged;
    const targetExists = await fileExists(themeId, target);
    if (!targetExists) {
      // v6.36：平台提供 add-template-file 接口，直接复制生成 collection.<key>.json（源已是规范化 base）
      await tf.addTemplateFile(Number(themeId), 'collection', targetName);
      merged = stripFilterBlocks(deepCopy(base)); // 新文件源自 base（首类 filter），先清空 filter，由 apply-collection-filters 按本大类重建
      results.push({ target, action: 'created' });
    } else {
      const cur = JSON.parse(await tf.read(Number(themeId), 'templates', target));
      merged = mergeBaseWithOwnFilters(base, cur);
      results.push({ target, action: 'synced' });
    }
    await tf.write(Number(themeId), 'templates', target, JSON.stringify(merged));
  }
  if (!fs.existsSync(path.dirname(recFile))) fs.mkdirSync(path.dirname(recFile), { recursive: true });
  fs.writeFileSync(recFile, JSON.stringify(rec, null, 2), 'utf8');

  // 2) 绑定 template_type：值 = 实际模板文件名去 .json（含 -cat 冲突后缀）；base 大类固定 collection
  const bindings = [];
  const bindErrors = [];
  for (const cat of categories) {
    const expected = cat.template_type === 'collection'
      ? 'collection'
      : (rec[cat.key] || (cat.template_type || 'collection') + '.json').replace(/\.json$/, '');
    for (const cid of cat.collectionIds || []) {
      try {
        bindings.push(await bindCollectionTemplateType(cid, expected));
      } catch (e) {
        bindErrors.push({ id: cid, expected, error: e.message });
      }
    }
  }
  console.log(JSON.stringify({ themeId, normalized: normalizeReport, synced: results, bindings, bindErrors }, null, 2));
  if (bindErrors.length) process.exit(2);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
