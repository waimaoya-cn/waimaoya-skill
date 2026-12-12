/* eslint-disable */
/**
 * Footer 双菜单树编排（rules #89/#90，v6.17）
 *
 * 目的：页脚用 2 个「菜单」类型子卡片绑定 2 个 footer 菜单树（Shop / Support），
 * 替换自定义 HTML 临时方案；两树子项不重复、标题与子项语义相关。
 *
 * 渲染机制（实测确认）：footer 菜单块按 section_item_param.id = 菜单树 s_id 解析
 *   - Shop：系统尾部导航 s_id=2（editId=菜单 DB id）
 *   - Support：自定义菜单树 s_id=3（editId=菜单 DB id）
 *   - section_item_data 留空（渲染端按 id 实时解析，勿填数组/字符串）
 *
 * 用法：
 *   node scripts/builder/apply-footer-menus.js <theme_id>
 *
 * 退出码：0=成功 | 1=参数错误 | 2=失败（校验/写入/回读）
 */
'use strict';
const api = require('../base/api-client');
const tf = require('../theme/theme-file');

const nameObj = (zh, en, tw) => ({ text: zh, lang_params: { en, tw } });

async function findMenu(name) {
  const r = await api.request('GET', '/api/skill/menu/list');
  return (r.data || []).find((m) => String(m.name).trim() === name);
}

async function getMenuTree(id) {
  const r = await api.request('GET', '/api/skill/menu/info?menu_id=' + id);
  return (r.data && r.data.menu_tree_items) || [];
}

async function main() {
  const themeId = (process.argv[2] || '').trim();
  if (!/^\d+$/.test(themeId)) {
    console.error('用法: node scripts/builder/apply-footer-menus.js <theme_id>');
    process.exit(1);
  }

  const shop = await findMenu('Footer menu');
  const support = await findMenu('Footer Support');
  if (!shop || !support) { console.error('缺少 Footer menu / Footer Support 菜单树'); process.exit(2); }
  const shopItems = await getMenuTree(shop.id);
  const supportItems = await getMenuTree(support.id);

  // 校验：不重复、标题相关、类型正确
  const errors = [];
  const shopNames = shopItems.map((i) => i.name);
  const supportNames = supportItems.map((i) => i.name);
  const dup = shopNames.filter((n) => supportNames.includes(n));
  if (dup.length) errors.push('Shop/Support 菜单子项重复: ' + dup.join(', '));
  const shopBad = shopItems.filter((i) => ![1, 2, 4].includes(Number(i.url_type)));
  if (shopBad.length) errors.push('Shop 菜单含非 专辑/博客/首页 项: ' + shopBad.map((i) => i.name).join(', '));
  const supportBad = supportItems.filter((i) => Number(i.url_type) !== 6);
  if (supportBad.length) errors.push('Support 菜单含非页面项: ' + supportBad.map((i) => i.name).join(', '));
  if (errors.length) { console.error('❌ ' + errors.join('\n   ')); process.exit(2); }

  // 更新 footer-group.json：两个 type=menu 子卡片，按 s_id + editId 绑定
  const fg = JSON.parse(await tf.read(Number(themeId), 'sections', 'footer-group.json'));
  const footer = fg.sections['footer-8AEwQXdYo2'];
  footer.blocks.menu_hSdqmR = {
    name: nameObj('菜单', 'Menu', '菜單'),
    type: 'menu',
    settings: {
      title: { text: 'Shop', lang_params: [] },
      menu: {
        section_item_type: 'menu',
        section_item_param: { id: String(shop.s_id), editId: shop.id, title: shop.name, handle: '' },
        section_item_data: '',
      },
      width: '33%',
    },
  };
  footer.blocks.menu_6MSxYT = {
    name: nameObj('菜单', 'Menu', '菜單'),
    type: 'menu',
    settings: {
      title: { text: 'Support', lang_params: [] },
      menu: {
        section_item_type: 'menu',
        section_item_param: { id: String(support.s_id), editId: support.id, title: support.name, handle: '' },
        section_item_data: '',
      },
      width: '33%',
    },
  };
  // v6.62: 菜单块必须进入 block_order 才会渲染（rules #109）
  footer.block_order = footer.block_order || [];
  for (const bid of ['menu_hSdqmR', 'menu_6MSxYT']) {
    if (!footer.block_order.includes(bid)) footer.block_order.push(bid);
  }
  await tf.write(Number(themeId), 'sections', 'footer-group.json', JSON.stringify(fg));

  const chk = JSON.parse(await tf.read(Number(themeId), 'sections', 'footer-group.json'));
  const b1 = chk.sections['footer-8AEwQXdYo2'].blocks.menu_hSdqmR.settings.menu.section_item_param;
  const b2 = chk.sections['footer-8AEwQXdYo2'].blocks.menu_6MSxYT.settings.menu.section_item_param;
  const ok = String(b1.id) === String(shop.s_id) && Number(b1.editId) === shop.id && String(b2.id) === String(support.s_id) && Number(b2.editId) === support.id;
  console.log(JSON.stringify({
    shop: { s_id: shop.s_id, dbId: shop.id, items: shopNames }, support: { s_id: support.s_id, dbId: support.id, items: supportNames },
    shopBinding: { id: b1.id, editId: b1.editId }, supportBinding: { id: b2.id, editId: b2.editId },
    verified: ok,
  }, null, 2));
  process.exit(ok ? 0 : 2);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
