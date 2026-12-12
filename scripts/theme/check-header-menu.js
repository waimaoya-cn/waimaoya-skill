#!/usr/bin/env node
/**
 * 顶部菜单错位检查与页眉设计护栏（rules #79 的确定性检查）
 *
 * 规则：
 *   - logo-center 系（logo-center-menu-left / both-center / logo-center__2l）一级菜单上限 5
 *   - logo-left 系（logo-left-menu-center / logo-left__2l）一级菜单上限 6
 *   - 错位/超限整改顺序（rules #79）：实际宽度复测 → 语义缩短/分组/调整折叠断点；禁止因数量切成两行一级菜单
 *
 * 用法：
 *   node scripts/theme/check-header-menu.js <theme_id>          # 检查（不修改）
 *   node scripts/theme/check-header-menu.js <theme_id> --fix    # 按规则自动改写 header-group.json 并回读验证
 *
 * 退出码：0=通过/已修复 | 1=参数错误 | 2=存在问题（未修复）
 */
'use strict';

const api = require('../base/api-client');
const fileCache = require('../base/file-cache');

const CENTER_LIMIT = 5;
const LEFT_LIMIT = 6;
const VALID_DESIGNS = [
  'logo-center-menu-left',
  'both-center',
  'logo-left-menu-center',
  'logo-center__2l',
  'logo-left__2l',
];

function limitOf(headerDesign) {
  if (!headerDesign) return null;
  return headerDesign.indexOf('logo-center') === 0 ? CENTER_LIMIT : LEFT_LIMIT;
}

function recommendDesign(_menuCount, headerDesign) {
  if (!headerDesign || !VALID_DESIGNS.includes(headerDesign)) return {design:'logo-left-menu-center',reason:'Invalid header design; restore supported layout, then measure actual menu text widths'};
  return null; // Counts alone cannot predict fit; never recommend wrapping to two rows.
}

async function loadHeaderGroup(themeId) {
  const r = await api.post('/api/skill/theme-liquid/get-file-content', {
    theme_id: themeId, dir_name: 'sections', file_name: 'header-group.json',
  });
  if (r.code !== 200 || !r.data || !r.data.file_content) {
    throw new Error('无法读取 header-group.json: ' + (r.message || r.code));
  }
  const c = r.data.file_content;
  const raw = typeof c === 'string' ? c : c.content;
  return JSON.parse(raw);
}

async function loadHeaderMenuCount() {
  const r = await api.request('GET', '/api/skill/menu/list');
  if (r.code !== 200) throw new Error('menu/list 失败: ' + (r.message || r.code));
  const trees = r.data || [];
  const header = trees.find(t => String(t.s_id) === '1');
  if (!header) return 0;
  const items = header.item || [];
  return items.filter(it => Number(it.level || 0) === 1 || Number(it.parent_id || 0) === 0).length;
}

function findHeaderDesign(group) {
  const secs = group.sections || {};
  for (const v of Object.values(secs)) {
    if (v && v.type === 'header' && v.settings && v.settings.header_design) {
      return v.settings.header_design;
    }
  }
  // 兜底：任意含 header_design 的 section
  for (const v of Object.values(secs)) {
    if (v && v.settings && v.settings.header_design) return v.settings.header_design;
  }
  return null;
}

async function saveHeaderDesign(themeId, group, design) {
  const secs = group.sections || {};
  let target = null;
  for (const v of Object.values(secs)) {
    if (v && v.type === 'header') { target = v; break; }
  }
  if (!target) {
    for (const v of Object.values(secs)) {
      if (v && v.settings && typeof v.settings === 'object') { target = v; break; }
    }
  }
  if (!target) throw new Error('header-group.json 中未找到 header section');
  target.settings = target.settings || {};
  target.settings.header_design = design;
  const save = await api.post('/api/skill/theme-liquid/save-file-content', {
    theme_id: themeId, dir_name: 'sections', file_name: 'header-group.json',
    file_content: JSON.stringify(group),
  });
  if (save.code !== 200) throw new Error('保存 header-group.json 失败: ' + (save.message || save.code));
  // 回读验证
  const fresh = await fileCache.getFresh(themeId, 'sections', 'header-group.json', { force: true });
  const c = fresh && (fresh.content || (fresh.data && fresh.data.file_content && fresh.data.file_content.content));
  if (!c) throw new Error('回读 header-group.json 失败');
  const parsed = JSON.parse(typeof c === 'string' ? c : JSON.stringify(c));
  const back = findHeaderDesign(parsed);
  if (back !== design) throw new Error(`回读验证失败：期望 header_design=${design}，实际=${back}`);
  return back;
}

async function checkHeaderMenu(themeId, opts = {}) {
  const fix = !!opts.fix;
  const group = await loadHeaderGroup(themeId);
  const menuCount = await loadHeaderMenuCount();
  let headerDesign = findHeaderDesign(group);
  let limit = limitOf(headerDesign);
  let issues = [];
  const rec = recommendDesign(menuCount, headerDesign);

  if (rec) {
    issues.push({ level: 'error', msg: rec.reason + '（rules #79）' });
    if (fix) {
      await saveHeaderDesign(themeId, group, rec.design);
      issues = issues.filter(i => i.level !== 'error');
      issues.push({ level: 'ok', msg: `已自动修改 header_design=${rec.design} 并回读验证` });
      headerDesign = rec.design;
      limit = limitOf(rec.design);
    }
  } else if (menuCount > limit) {
    issues.push({ level: 'warning', msg: `菜单 ${menuCount} 个超过建议值，需测量文字宽度与实际渲染： ${headerDesign} 上限 ${limit}（rules #79）` });
  } else {
    issues.push({ level: 'ok', msg: `页眉设计 ${headerDesign}（上限 ${limit}），一级菜单 ${menuCount} 个，未超限` });
  }

  return {
    layoutVerified: false, note: 'Counts are advisory; check-rendered-layout and three-device interaction QA are required',
    ok: !issues.some(i => i.level === 'error'),
    headerDesign,
    menuCount,
    limit,
    recommended: rec ? rec.design : null,
    issues,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = args[0];
  const fix = args.includes('--fix');
  if (!themeId) {
    console.log('用法: node scripts/theme/check-header-menu.js <theme_id> [--fix]');
    process.exit(1);
  }
  try {
    const r = await checkHeaderMenu(themeId, { fix });
    r.issues.forEach(i => console.log(`[${i.level}] ${i.msg}`));
    console.log(`菜单一级项: ${r.menuCount} | header_design: ${r.headerDesign || '(缺失)'} | 上限: ${r.limit === null ? '未知' : r.limit}`);
    process.exit(r.ok ? 0 : 2);
  } catch (e) {
    console.error('检查失败: ' + (e.message || e));
    process.exit(2);
  }
}

if (require.main === module) {
  main();
}

module.exports = { checkHeaderMenu, loadHeaderGroup, loadHeaderMenuCount, findHeaderDesign, recommendDesign };
