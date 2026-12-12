/* eslint-disable */
/**
 * 菜单选择器绑定检查（rules #90，v6.17.1）
 *
 * 绑定规范（以用户示例 JSON 与实测渲染为准）：
 *   - Header sections/header-group.json 的 main_menu 与 Footer footer-group.json 的 type=menu 子卡片结构相同：
 *     section_item_param.id = 菜单树 s_id（Header=1、Footer 系统=2、自定义=3…）
 *     section_item_param.editId = 菜单 DB id（Footer=774/775；Header 允许空）
 *     section_item_data 留空（渲染端按 id 解析）
 *   - Footer 至少 2 个菜单块、子菜单标题与子项语义相关、两树子项不重复
 *
 * 用法：
 *   node scripts/theme/check-menu-binding.js <theme_id>
 *
 * 退出码：0=通过 | 1=参数错误 | 2=存在绑定问题
 */
'use strict';
const tf = require('./theme-file');
const api = require('../base/api-client');
const fs = require('fs');
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');

async function main() {
  const themeId = (process.argv[2] || '').trim();
  if (!/^\d+$/.test(themeId)) {
    console.error('用法: node scripts/theme/check-menu-binding.js <theme_id>');
    process.exit(1);
  }
  const listR = await api.request('GET', '/api/skill/menu/list');
  const menus = listR.data || [];
  const problems = [];

  // Header main_menu
  const hg = JSON.parse(await tf.read(Number(themeId), 'sections', 'header-group.json'));
  const header = Object.values(hg.sections || {}).find((x) => x.type === 'header');
  const mm = header && header.settings && header.settings.main_menu;
  if (!mm || !mm.section_item_param) {
    problems.push('header: 未找到 main_menu 选择器');
  } else {
    const p = mm.section_item_param;
    const headerMenu = menus.find((m) => Number(m.s_id) === 1);
    if (!headerMenu) problems.push('header: 未找到系统头部菜单（s_id=1）');
    else {
      if (String(p.id) !== String(headerMenu.s_id)) problems.push('header main_menu.id=' + p.id + ' 应等于菜单树 s_id=' + headerMenu.s_id);
      if (p.editId !== '' && p.editId !== undefined && Number(p.editId) !== headerMenu.id) problems.push('header main_menu.editId=' + p.editId + ' 应等于菜单 DB id=' + headerMenu.id + ' 或留空');
    }
  }

  // v6.59: B2B 顶部菜单 Products 分组结构断言（rules #107）
  let shopType = 0;
  try {
    const sdPath = require('../base/runtime-context').tempPath('site-builder', 'site-data.json');
    if (fs.existsSync(sdPath)) shopType = Number(((JSON.parse(fs.readFileSync(sdPath, 'utf8')).shop) || {}).shopType || 0);
  } catch (_) {}
  if (!shopType) {
    try { const init = await api.request('GET', '/api/skill/base/init'); shopType = Number((init.data || {}).shop_type || 0); } catch (_) {}
  }
  const headerMenu2 = menus.find((m) => Number(m.s_id) === 1);
  if (shopType === 20 && headerMenu2) {
    const info = await api.request('GET', '/api/skill/menu/info?menu_id=' + headerMenu2.id);
    const tree = ((info.data && info.data.menu_tree_items) || []);
    const topLevel = tree.filter((i) => Number(i.parent_id || i.parentId || 0) === 0);
    const sb = f => require('../base/runtime-context').tempPath('site-builder', f);
    let plan, rootLabel;
    try {
      const planArg = process.argv.slice(3).find(value => value.startsWith('--plan='));
      const planPath = planArg ? planArg.slice('--plan='.length) : (fs.existsSync(sb('menu-hierarchy-plan.json')) ? sb('menu-hierarchy-plan.json') : sb('framework-plan.json'));
      plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
      rootLabel = require('./menu-hierarchy-evidence').normalizePlan(plan).label;
    } catch (error) {
      problems.push('B2B confirmed catalog plan failed (rules #107): ' + error.message);
    }
    const rootMatches = topLevel.filter((i) => String(i.name || '').trim() === rootLabel);
    const products = rootMatches.length === 1 ? rootMatches[0] : null;
    const topCollections = topLevel.filter((i) => Number(i.url_type) === 2 && i !== products);
    if (topCollections.length) problems.push('B2B 顶部一级菜单不应直接挂商品专辑（url_type=2），应放入 Products 分组下（rules #107）: ' + topCollections.map((i) => i.name).join(', '));
    if (!products) problems.push('B2B 顶部菜单缺少 Products 分组项（rules #107）');
    else {
      const badChild = (products.child || []).filter((c) => Number(c.url_type) !== 2);
      if (badChild.length) problems.push('B2B Products 分组下只允许商品专辑（url_type=2）子项，禁止自定义页面/博客等（rules #107）: ' + badChild.map((c) => c.name || '').join(', '));
      try {
        const categories = JSON.parse(fs.readFileSync(sb('categories.json'), 'utf8')).categories || [];
        const collectionIds = categories.flatMap(category => category.collectionIds || []);
        if (!collectionIds.length) throw Error('Missing real collection ID evidence.');
        const evidence = await require('./menu-hierarchy-evidence').readHierarchyEvidence({ plan, actualProducts: products, collectionIds, request: (...args) => api.request(...args) });
        if (!evidence.ok) throw Error(evidence.problems.join('; '));
        console.log('B2B Products confirmed hierarchy verified: ' + evidence.requiredReachableCollectionIds.length + ' unique collection targets; parent unions match.');
      } catch (error) {
        problems.push('B2B Products hierarchy evidence failed (rules #107): ' + error.message);
      }
    }
  }

  // v6.63: Contact 必须使用系统 /contacts 页（rules #110）
  const headerMenuAny = menus.find((m) => Number(m.s_id) === 1);
  if (headerMenuAny) {
    const hinfo = await api.request('GET', '/api/skill/menu/info?menu_id=' + headerMenuAny.id);
    const htree = ((hinfo.data && hinfo.data.menu_tree_items) || []);
    const contactItems = [];
    (function walk(arr) {
      for (const it of arr || []) {
        if (/^contact/i.test(String(it.name || '').trim())) contactItems.push(it);
        walk(it.child);
      }
    })(htree);
    for (const it of contactItems) {
      if (Number(it.url_type) !== 9 || !String(it.url_value || '').startsWith('/contacts')) {
        problems.push('Contact 必须使用系统 /contacts 页（url_type=9），禁止挂自定义页面等（rules #110）: ' + it.name + ' (type=' + it.url_type + ', url=' + it.url_value + ')');
      }
    }
  }

  // Footer type=menu blocks
  const fg = JSON.parse(await tf.read(Number(themeId), 'sections', 'footer-group.json'));
  const footer = fg.sections && Object.values(fg.sections).find((s) => s.type === 'footer');
  const menuBlocks = [];
  if (footer && footer.blocks) {
    for (const [bid, b] of Object.entries(footer.blocks)) {
      if (b.type === 'menu' && b.settings && b.settings.menu && b.settings.menu.section_item_param) {
        menuBlocks.push({ bid, param: b.settings.menu.section_item_param, title: ((b.settings.title || {}).text || '') });
      }
    }
  }
  // v6.62: 菜单块必须进入 block_order 才会渲染（rules #109）
  const footerOrder = (footer && footer.block_order) || [];
  const menuInOrder = menuBlocks.filter((b) => footerOrder.includes(b.bid));
  if (menuInOrder.length < 2) problems.push('footer: block_order 中菜单块应 ≥2 个（当前 ' + menuInOrder.length + ' 个，含 ' + menuBlocks.map((b) => b.bid).join(', ') + '）');
  for (const b of menuBlocks) {
    if (!footerOrder.includes(b.bid)) problems.push('footer ' + b.bid + ': 菜单块未加入 block_order（不会渲染，rules #109）');
  }
  if (menuBlocks.length < 2) problems.push('footer: 菜单类型子卡片应 ≥2 个（当前 ' + menuBlocks.length + ' 个）');
  const boundMenus = [];
  for (const b of menuBlocks) {
    const menu = menus.find((m) => String(m.s_id) === String(b.param.id));
    if (!menu) {
      problems.push('footer ' + b.bid + ': section_item_param.id=' + b.param.id + ' 未匹配到菜单树 s_id（应填 s_id：2=系统尾部、3=自定义树…）');
      continue;
    }
    if (Number(b.param.editId) !== menu.id) problems.push('footer ' + b.bid + ' (' + b.title + '): editId=' + b.param.editId + ' 应等于菜单 DB id=' + menu.id);
    if (String(b.param.id) !== String(menu.s_id)) problems.push('footer ' + b.bid + ': id=' + b.param.id + ' 应等于 s_id=' + menu.s_id);
    const info = await api.request('GET', '/api/skill/menu/info?menu_id=' + menu.id);
    const items = ((info.data && info.data.menu_tree_items) || []).map((i) => i.name);
    boundMenus.push({ bid: b.bid, title: b.title, menuId: menu.id, sId: menu.s_id, items });
    if (!b.title) problems.push('footer ' + b.bid + ': 子菜单标题为空（应与子项语义相关）');
  }
  // 两树子项不重复
  if (boundMenus.length >= 2) {
    const seen = {};
    for (const m of boundMenus) {
      for (const n of m.items) {
        if (seen[n] && seen[n] !== m.bid) problems.push('footer: 子项重复 "' + n + '"（' + seen[n] + ' 与 ' + m.bid + '）');
        seen[n] = seen[n] || m.bid;
      }
    }
  }

  if (problems.length) {
    console.log('❌ 菜单选择器绑定检查失败:\n  ' + problems.join('\n  '));
    console.log('修复: Footer 用 `node scripts/builder/apply-footer-menus.js <theme_id>`；Header main_menu 修正为 id=1/editId=空（或菜单 DB id）。');
    process.exit(2);
  }
  console.log('✅ 菜单选择器绑定检查通过（header/footer id=s_id、editId=菜单 DB id，footer 双菜单无重复）');
  process.exit(0);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
