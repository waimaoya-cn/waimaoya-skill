/* eslint-disable */
/**
 * 智能建站-菜单合并（防全量替换删数据）
 * 读取现有菜单树：menu/list 定位同名菜单 -> menu/info 获取完整多级树（menu_tree_items）
 * 将方案菜单合并为可提交 payload：
 *   - 同名菜单已存在 -> update；子项按 name 匹配复用旧 id（改链接也复用），新增项 id 留空
 *   - 方案未涉及且未标记 removed 的旧子项 -> 自动保留（防误删）
 *   - 方案标记 removed:true 的项 -> 剔除（连同同名旧子项）
 * 用法：node scripts/builder/merge-menus.js --plan=temp/site-builder/menu-plan.json
 * 输出：temp/site-builder/menu-payload.json（可直接提交的 payload 数组）
 */
const path = require('path');
const fs = require('fs');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const api = require(path.join(SKILL_ROOT, 'scripts/base/api-client'));

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

function flatTree(items, out) {
  for (const it of items || []) {
    out.push(it);
    if (it.child && it.child.length) flatTree(it.child, out);
  }
  return out;
}

function buildItem(src, id, keepChildren) {
  const o = {
    id: id != null && String(id) !== '' ? String(id) : '',
    name: String(src.name != null ? src.name : ''),
    url_type: src.url_type != null ? src.url_type : '',
    url_value: src.url_value || '',
    object_id: src.object_id != null ? src.object_id : '',
    object_title: src.object_title || '',
    open_new: src.open_new || 2,
    is_hidden: src.is_hidden || 2,
    child: [],
  };
  if (keepChildren && src.child && src.child.length) {
    o.child = src.child.map((c) => buildItem(c, c.id, true));
  }
  return o;
}

function mergeTree(existingItems, plannedItems) {
  const flat = flatTree(existingItems || [], []), claimed = new Set();
  const byId = new Map(flat.filter(x=>x.id!=null).map(x=>[String(x.id),x]));
  function build(existing, plan) {
    const result=[];
    for (const p of plan || []) {
      const candidates=(existing || []).filter(e=>!claimed.has(e)&&String(e.name||'')===String(p.name||''));
      const match=p.id!=null&&String(p.id)!==''?byId.get(String(p.id)):(candidates.length===1?candidates[0]:null);
      if(candidates.length>1&&!p.id)throw Error('Ambiguous menu item name; specify actual id: '+p.name);
      if(match&&claimed.has(match))throw Error('Menu id reused twice: '+match.id);
      if(match)claimed.add(match);
      if(p.removed) {
        if(match)flatTree(match.child||[],[]).forEach(x=>claimed.add(x));
        continue;
      }
      const item=buildItem(p,match?.id ?? '',false);
      item.child=build(match?.child||[],p.child||[]);
      result.push(item);
    }
    return result;
  }
  const output=build(existingItems,plannedItems);
  // Retain each untouched node once, under its original parent; never flatten grandchildren into top navigation.
  const placed = new Map(flatTree(output, []).filter(x=>x.id!=='').map(x=>[String(x.id),x]));
  function retain(existing, target) {
    for(const old of existing||[]) {
      let dst=placed.get(String(old.id));
      if(!claimed.has(old)) {dst=buildItem(old,old.id,false);target.push(dst);claimed.add(old);}
      if(dst)retain(old.child||[],dst.child);
    }
  }
  retain(existingItems,output);
  return output;
}

async function main() {
  const args = process.argv.slice(2);
  const planFile = getArg(args, 'plan');
  if (!planFile || !fs.existsSync(planFile)) {
    console.error('需要 --plan=<菜单方案.json>');
    process.exit(1);
  }
  const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
  const menus = plan.menus || [];

  // v6.7 铁律：菜单子项必须带 url_value（前台链接由 url_value 渲染，缺省导致菜单不可点击）
  // 动态链接(2/3/4/5/6)自动按 object_title/handle 补全完整路径并告警；固定链接按表补全；自定义 URL 缺值告警。
  const FIXED_URLS = { 1: '/', 7: '/account/order-query', 9: '/contacts', 10: '/collections/all', 11: '/review/all', 12: '/collections' };
  const DYNAMIC_PREFIX = { 2: '/collections/', 3: '/products/', 4: '/blogs/', 5: '/blog/', 6: '/pages/' };
  const slugHandle = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const DYNAMIC_API = { 2: 'collection', 3: 'product', 4: 'blog_collection', 5: 'blog_article', 6: 'page' };
  // v6.46: build object_id -> real handle maps from APIs, so url_value always uses the real lowercase handle
  async function loadHandleMaps() {
    const maps = { collection: new Map(), product: new Map(), blog_collection: new Map(), blog_article: new Map(), page: new Map() };
    try {
      const cr = await api.request('GET', '/api/skill/product-collection/list?pageNum=1&pageSize=100');
      for (const c of ((cr.data && (cr.data.list || cr.data.records)) || [])) if (c.id && c.handle) maps.collection.set(Number(c.id), c.handle);
    } catch (_) {}
    try {
      const pr = await api.request('POST', '/api/skill/page/list', { pageNum: 1, pageSize: 100 });
      for (const p of ((pr.data && (pr.data.list || pr.data.records)) || [])) if (p.id && p.handle) maps.page.set(Number(p.id), p.handle);
    } catch (_) {}
    try {
      const br = await api.request('POST', '/api/skill/blog-collection/list', { pageNum: 1, pageSize: 100 });
      for (const b of ((br.data && (br.data.list || br.data.records)) || [])) if (b.id && b.handle) maps.blog_collection.set(Number(b.id), b.handle);
    } catch (_) {}
    try {
      const ar = await api.request('POST', '/api/skill/blog-article/list', { pageNum: 1, pageSize: 100 });
      for (const a of ((ar.data && (ar.data.list || ar.data.records)) || [])) if (a.id && a.handle) maps.blog_article.set(Number(a.id), a.handle);
    } catch (_) {}
    return maps;
  }
  function normalizePlanItems(items, maps) {
    for (const it of items || []) {
      const t = Number(it.url_type || 0);
      const hkey = DYNAMIC_API[t];
      const realHandle = hkey && maps && maps[hkey] ? maps[hkey].get(Number(it.object_id)) : '';
      if (hkey && realHandle) {
        const proper = DYNAMIC_PREFIX[t] + realHandle;
        if (it.url_value !== proper) {
          console.log('  v6.46 url_value fix: ' + it.name + ' -> ' + proper + ' (real handle)');
          it.url_value = proper;
        }
      }
      if (!it.url_value) {
        if (FIXED_URLS[t] != null) { it.url_value = FIXED_URLS[t]; console.log('  ℹ️ 菜单补全 url_value: ' + it.name + ' -> ' + it.url_value); }
        else if (DYNAMIC_PREFIX[t]) {
          const h = String(it.object_title || '').trim();
          it.url_value = DYNAMIC_PREFIX[t] + (h && !/\s/.test(h) ? h : slugHandle(it.name));
          console.log('  ℹ️ 菜单补全 url_value: ' + it.name + ' -> ' + it.url_value + '（请确认 handle 正确）');
        } else if (t === 8) { console.log('  ⚠️ 自定义 URL 菜单项缺 url_value: ' + it.name); }
        else if (t === 0) { console.log('  ⚠️ 菜单项未设置链接类型: ' + it.name); }
      }
      if (it.child && it.child.length) normalizePlanItems(it.child, maps);
    }
  }
  const handleMaps = await loadHandleMaps();
  for (const mm of menus) normalizePlanItems(mm.items || [], handleMaps);

  const listR = await api.request('GET', '/api/skill/menu/list');
  const menuList = listR.data || [];
  const payload = [];
  for (const m of menus) {
    const old = menuList.find((x) => String(x.name).trim() === String(m.name).trim());
    let existingItems = [];
    if (old) {
      const infoR = await api.request('GET', '/api/skill/menu/info?menu_id=' + old.id);
      existingItems = (infoR.data && infoR.data.menu_tree_items) || [];
    }
    const merged = mergeTree(existingItems, m.items || []);
    payload.push({
      mode: old ? 'update' : 'create',
      menu_id: old ? String(old.id) : '',
      menu_name: m.name,
      translate_type: m.translate_type != null ? m.translate_type : 3,
      menu_items: merged,
    });
  }
  const outFile = require('../base/runtime-context').tempPath('site-builder', 'menu-payload.json');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(payload, null, 2), 'utf8');
  console.log(JSON.stringify({
    menus: payload.length,
    updates: payload.filter((p) => p.mode === 'update').length,
    creates: payload.filter((p) => p.mode === 'create').length,
    outFile,
  }, null, 2));
}

module.exports = { mergeTree };
if (require.main === module) main().catch((e) => { console.error('ERROR: ' + e.message); process.exit(1); });
