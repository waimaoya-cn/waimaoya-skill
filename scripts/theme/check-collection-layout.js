/* eslint-disable */
/**
 * 智能建站-专辑布局统一 + template_type 绑定校验（rules #85/#95/#101，v6.38）
 * 校验：
 *  1) 全部 collection 布局文件（templates/collection.json + category-template-files.json 中全部派生文件）：
 *     - main-collection-product-grid：无 banner_promotion 子块；settings.sidebar='fixed'；settings.grid_columns='4'
 *     - main-collection-page-header：settings.image_position='top'；settings.layout='inside'
 *  2) 乱码扫描：全文所有字符串值中 '\uFFFD'、连续 '??'、'词 ? 词'、CJK 相邻 '?'
 *     （排除 URL 查询串如 ?v= 与整值 URL）
 *  3) template_type 绑定：categories.json 各大类全部 collectionIds 回读 product-collection/info 断言
 *     template_type = 实际布局文件名去 .json
 * 用法：node scripts/theme/check-collection-layout.js <theme_id>
 * 退出码：0=通过 | 1=参数错误 | 2=存在违规
 */
'use strict';
const fs = require('fs');
const path = require('path');
const tf = require('./theme-file');
const api = require('../base/api-client');
const { validateDescription } = require('../collection/description-rule');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function isUrlLike(s) {
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(s) || s.startsWith('//') || s.includes('?v=');
}

// v6.41：解析全局深色配色方案（方案1，与 sync-collection-templates.js 同规则）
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
function scanStrings(obj, file, pathStr, hits) {
  if (obj === null || obj === undefined) return;
  if (typeof obj === 'string') {
    const s = obj;
    if (s.includes('\uFFFD')) hits.push(file + pathStr + ' = ' + JSON.stringify(s) + ' [U+FFFD]');
    if (s.includes('?') && !isUrlLike(s)) {
      if (/\?\?+/.test(s)) hits.push(file + pathStr + ' = ' + JSON.stringify(s) + ' [连续问号]');
      else if (/[A-Za-z0-9] \? [A-Za-z0-9]/.test(s)) hits.push(file + pathStr + ' = ' + JSON.stringify(s) + ' [词 ? 词]');
      else if (/[\u4e00-\u9fff]\?|\?[\u4e00-\u9fff]/.test(s)) hits.push(file + pathStr + ' = ' + JSON.stringify(s) + ' [CJK 相邻问号]');
    }
    return;
  }
  if (typeof obj !== 'object') return;
  for (const [k, v] of Object.entries(obj)) scanStrings(v, file, pathStr + '.' + k, hits);
}

async function main() {
  const themeId = (process.argv[2] || '').trim();
  if (!/^\d+$/.test(themeId)) { console.error('用法: node scripts/theme/check-collection-layout.js <theme_id>'); process.exit(1); }
  const problems = [];
  const filterOmissions = [];
  const filterEvidenceCache = new Map();
  const files = [['templates', 'collection.json']];
  const sb = (f) => require('../base/runtime-context').tempPath('site-builder', f);
  let rec = {};
  try { rec = JSON.parse(fs.readFileSync(sb('category-template-files.json'), 'utf8')); } catch (_) {}
  for (const v of Object.values(rec)) if (typeof v === 'string' && v.endsWith('.json')) files.push(['templates', v]);
  let colorSchemeKeys = [];
  let expectedScheme = '';
  try {
    const sd = JSON.parse(await tf.read(Number(themeId), 'config', 'settings_data.json'));
    const cs = (sd.current && sd.current.color_schemes) || sd.color_schemes || {};
    colorSchemeKeys = Object.keys(cs);
    expectedScheme = (sd.current && sd.current.default_color_scheme) || Object.keys(cs || {})[0] || ''; // v6.48 随从全局主体配色方案
  } catch (_) {}

  // v6.39: load real product tag ids (product-tag/list paged) for filtergroup id validation
  let tagIdSet = new Set();
  try {
    let tp = 1;
    while (true) {
      const tr = await api.get('/api/skill/product-tag/list?pageNum=' + tp + '&pageSize=200');
      const td = tr.data || {};
      const list = td.list || [];
      for (const t of list) if (t && t.id) tagIdSet.add(Number(t.id));
      if (!td.total || tp * 200 >= td.total || !list.length) break;
      tp++;
    }
  } catch (_) {}

  for (const [dir, file] of files) {
    let obj;
    try {
      obj = JSON.parse(await tf.read(Number(themeId), dir, file));
    } catch (e) {
      problems.push({ file, problem: '读取/解析失败: ' + e.message });
      continue;
    }
    const hits = [];
    scanStrings(obj, file, '', hits);
    for (const h of hits) problems.push({ file, problem: h });
    for (const [sk, sec] of Object.entries(obj.sections || {})) {
      if (sec.type === 'main-collection-product-grid') {
        const st = sec.settings || {};
        const banner = Object.values(sec.blocks || {}).filter((b) => b && b.type === 'banner_promotion');
        if (banner.length) problems.push({ file, section: sk, problem: '存在 banner_promotion 子块: ' + banner.length + ' 个' });
        if (st.sidebar !== 'fixed') problems.push({ file, section: sk, problem: 'sidebar=' + st.sidebar + '（应为 fixed）' });
        if (String(st.grid_columns) !== '4') problems.push({ file, section: sk, problem: 'grid_columns=' + st.grid_columns + '（应为 4）' });
        // v6.39: hard gate - product list card must contain a filter child block (tag filter)
        const filterBlocks = Object.values(sec.blocks || {}).filter((b) => b && b.type === 'filter');
        if (!filterBlocks.length) {
          try {
            const categories = JSON.parse(fs.readFileSync(sb('categories.json'), 'utf8')).categories || [];
            const scopes = categories.filter(cat => (cat.template_type === 'collection' ? 'collection.json' : (rec[cat.key] || cat.template_type + '.json')) === file);
            if (scopes.length !== 1) throw new Error('Missing/ambiguous category evidence for this template');
            const master = JSON.parse(fs.readFileSync(sb('attribute-master.merged.json'), 'utf8'));
            const tagPlan = JSON.parse(fs.readFileSync(sb('tag-plan.json'), 'utf8'));
            const evidence = await require('./collection-filter-evidence').readScopeEvidence({ scope: scopes[0], master, tagPlan, request: (...args) => api.request(...args), cache: filterEvidenceCache });
            if (!evidence.ok || !evidence.mayOmitAttributeFilters) throw new Error((evidence.problems || [evidence.reason]).join('; '));
            filterOmissions.push({ file, section: sk, scope: evidence.scope, productCount: evidence.productCount, checkedAt: evidence.checkedAt, evidenceSource: evidence.evidenceSource, reason: evidence.reason, permissionEffect: 'none' });
          } catch (error) {
            problems.push({ file, section: sk, problem: 'MISSING filter block; no verified zero-multivalue evidence: ' + error.message });
          }
        } else {
          for (const fb of filterBlocks) {
            const fs2 = fb.settings || {};
            if (!fs2.design_filtergroup || !fs2.title || !fs2.title.text) problems.push({ file, section: sk, problem: 'filter block incomplete (missing design_filtergroup/title.text)' });
            if (!Array.isArray(fs2.filtergroup) || fs2.filtergroup.length === 0) problems.push({ file, section: sk, problem: 'filter block filtergroup is empty (run apply-collection-filters.js to rebuild)' });
            else {
              for (const fg of fs2.filtergroup) {
                if (!fg || typeof fg !== 'object' || !fg.title || fg.id === undefined || fg.id === null || fg.id === '' || !fg.lang_params || typeof fg.lang_params !== 'object') {
                  problems.push({ file, section: sk, problem: 'filtergroup item missing title/id/lang_params: ' + JSON.stringify(fg) });
                } else if (tagIdSet.size && !tagIdSet.has(Number(fg.id))) {
                  problems.push({ file, section: sk, problem: 'filtergroup id=' + fg.id + ' is not a real product tag id (run apply-product-attributes.js first)' });
                }
              }
            }
          }
        }
      } else if (sec.type === 'main-collection-page-header') {
        const st = sec.settings || {};
        if (st.image_position !== 'top') problems.push({ file, section: sk, problem: 'image_position=' + st.image_position + '（应为 top）' });
        if (st.layout !== 'inside') problems.push({ file, section: sk, problem: 'layout=' + st.layout + '（应为 inside）' });
        // v6.41：方案1 color_scheme 必须等于全局深色方案（禁写不存在的 key）
        if (expectedScheme) {
          if (st.color_scheme !== expectedScheme) problems.push({ file, section: sk, problem: 'color_scheme=' + st.color_scheme + '（应为全局主体配色方案 (default_color_scheme) ' + expectedScheme + '）' });
        } else if (st.color_scheme && colorSchemeKeys.length && !colorSchemeKeys.includes(st.color_scheme)) {
          problems.push({ file, section: sk, problem: 'color_scheme=' + st.color_scheme + ' 不在全局 color_schemes 列表（' + colorSchemeKeys.join(',') + '）' });
        }
      }
    }
  }

  const bindings = [];
  try {
    const cj = JSON.parse(fs.readFileSync(sb('categories.json'), 'utf8'));
    for (const cat of cj.categories || []) {
      const expected = cat.template_type === 'collection'
        ? 'collection'
        : (rec[cat.key] || (cat.template_type || 'collection') + '.json').replace(/\.json$/, '');
      for (const cid of cat.collectionIds || []) {
        try {
          const r = await api.get('/api/skill/product-collection/info?id=' + cid);
          const got = r.data && r.data.template_type;
          const dv = validateDescription((r.data && r.data.body_html) || '');
          if (!dv.ok) problems.push({ collectionId: cid, problem: '专辑描述违规（rules #114）: ' + dv.problems.join('; ') });
          bindings.push({ id: Number(cid), expected, got });
          if (String(got) !== String(expected)) problems.push({ collectionId: cid, problem: 'template_type=' + got + '（应为 ' + expected + '）' });
        } catch (e) {
          problems.push({ collectionId: cid, problem: 'info 读取失败: ' + e.message });
        }
      }
    }
  } catch (e) {
    problems.push({ problem: 'categories.json 读取失败（跳过绑定校验）: ' + e.message });
  }

  console.log(JSON.stringify({ themeId, files: files.map(([, f]) => f), bindings, filterOmissions, problems }, null, 2));
  if (problems.length) {
    console.error('FAIL: ' + problems.length + ' 处违规');
    process.exit(2);
  }
  console.log('OK: 专辑布局统一 + template_type 绑定全部通过');
  process.exit(0);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
