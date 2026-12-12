/**
 * fill-data-selects.js — 填充空的 data-select 数据选择器（专辑/商品等）
 *
 * 用途: 装修（尤其手动流程）完成后，扫描 home.json 中所有
 *       section_item_param.id 为空的字段并分配资源，避免卡片无内容。
 *
 * 用法:
 *   node scripts/theme/fill-data-selects.js <theme_id> [--collection-id=393] [--dry-run]
 *   --collection-id=<id>  可选: 显式指定产品专辑（默认取最新一个专辑）
 *   --dry-run             只扫描打印，不保存
 *
 * 退出码: 0=完成 | 1=错误 | 2=存在未填充项（--dry-run 时）
 */

const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const api = require(path.join(SKILL_ROOT, 'scripts/base/api-client'));

async function main() {
  const args = process.argv.slice(2);
  const themeId = parseInt(args.find(a => /^\d+$/.test(a)));
  const collectionId = parseInt(args.find(a => a.startsWith('--collection-id='))?.split('=')[1]) || 0;
  const dryRun = args.includes('--dry-run');

  if (!themeId) {
    console.log('❌ 用法: node scripts/theme/fill-data-selects.js <theme_id> [--collection-id=<id>] [--dry-run]');
    process.exit(1);
  }

  // 1. 读取 home.json
  const getR = await api.post('/api/skill/theme-liquid/get-file-content', {
    theme_id: themeId, dir_name: 'templates', file_name: 'home.json',
  });
  if (getR.code !== 200) {
    console.log(`❌ 读取 home.json 失败: ${getR.message || getR.code}`);
    process.exit(1);
  }
  const home = JSON.parse(getR.data.file_content.content);

  // 2. 扫描空的 data-select
  const emptySelects = [];
  const walk = (obj, pathStr) => {
    if (!obj || typeof obj !== 'object') return;
    if (obj.section_item_type && obj.section_item_param) {
      const id = obj.section_item_param.id;
      if (id === '' || id === null || id === undefined) {
        emptySelects.push({ obj, path: pathStr, itemType: obj.section_item_type });
      }
      return;
    }
    for (const [k, v] of Object.entries(obj)) walk(v, pathStr ? `${pathStr}.${k}` : k);
  };
  walk(home.sections, 'sections');

  if (emptySelects.length === 0) {
    console.log('✅ 所有 data-select 字段已填充');
    return 0;
  }

  // 分组
  const byType = {};
  for (const es of emptySelects) {
    if (!byType[es.itemType]) byType[es.itemType] = [];
    byType[es.itemType].push(es);
  }
  console.log(`🔍 发现 ${emptySelects.length} 个空 data-select 字段 (${Object.keys(byType).length} 种类型):`);
  for (const [t, arr] of Object.entries(byType)) {
    console.log(`   ${t}: ${arr.length} 个`);
    arr.forEach(es => console.log(`     ${es.path}`));
  }
  if (dryRun) {
    console.log('⏸ dry-run: 未修改');
    process.exit(2);
  }

  let filled = 0;

  // 按卡片标题语义匹配最相关的专辑（标题含专辑名/专辑名含标题/关键词命中）
  function matchCollectionByTitle(pathStr, colls) {
    const m = String(pathStr).match(/^sections\.([^.]+)(?:\.blocks\.([^.]+))?\.settings$/);
    if (!m || !Array.isArray(colls) || colls.length === 0) return null;
    const section = home.sections[m[1]];
    if (!section) return null;
    const clean = (v) => (v && typeof v === 'object' && typeof v.text === 'string')
      ? v.text.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
      : (typeof v === 'string' ? v.trim() : '');
    let title = '';
    if (m[2] && section.blocks?.[m[2]]?.settings) {
      const bs = section.blocks[m[2]].settings;
      title = clean(bs.title) || clean(bs.heading) || clean(bs.subheading);
    }
    if (!title && section.settings) {
      const ss = section.settings;
      title = clean(ss.heading) || clean(ss.title) || clean(ss.subheading) || clean(ss.subtitle);
    }
    if (!title) return null;
    const tl = title.toLowerCase();
    const words = tl.split(/[\s,，&/|]+/).filter(w => w.length >= 2);
    return colls.find(c => {
      const cn = ((c.title || c.name) || '').toLowerCase();
      if (!cn) return false;
      if (cn.includes(tl) || tl.includes(cn)) return true;
      return words.some(w => cn.includes(w));
    }) || null;
  }

  // 3. 产品专辑（product_collection / product_collection_products）
  const collType = Object.keys(byType).filter(t => t === 'product_collection' || t === 'product_collection_products');
  if (collType.length) {
    let colls = [];
    try {
      // 🚨 修复：POST 只返回默认 20 条（pageSize 参数不生效），改用 GET 分页拉全量，
      //   否则 --collection-id 指定的旧专辑（如 77）不在列表中会被静默回退到最高 ID。
      const pages = [];
      for (let p = 1; p <= 20; p++) {
        const r = await api.get(`/api/skill/product-collection/list?pageNum=${p}&pageSize=100`);
        if (r.code !== 200) break;
        const list = r.data?.list || [];
        pages.push(...list);
        const total = r.data?.total;
        if (!total || pages.length >= total) break;
      }
      colls = pages.sort((a, b) => (b.id || 0) - (a.id || 0));
    } catch (e) {
      console.log(`  ⚠️ 获取产品专辑失败: ${(e.message || e).slice(0, 80)}`);
    }
    // 🚨 显式 --collection-id 优先：直接从全量列表找；找不到则明确告警并退出，
    //   禁止静默回退到最高 ID（会把"测试下架商品"等无关专辑填进卡片）。
    const fallback = colls.find(c => c.id === collectionId) || colls[0];
    if (collectionId > 0 && !colls.find(c => c.id === collectionId)) {
      console.log(`  ❌ 指定的专辑 ID=${collectionId} 不存在于专辑列表，请检查 --collection-id 是否正确`);
      process.exit(2);
    }
    if (!fallback) {
      console.log('  ⚠️ 没有可用的产品专辑，请先创建专辑或指定 --collection-id');
    } else {
      for (const t of collType) {
        for (const es of byType[t]) {
          const matched = matchCollectionByTitle(es.path, colls);
          const best = matched || fallback;
          es.obj.section_item_param.id = best.id;
          // 🚨 section_item_data 固定空字符串（权威格式，见 schema-data-select-values.md）；
          //    服务端按 section_item_param.id 拉取专辑数据，填 title/数组会导致渲染空。
          es.obj.section_item_data = '';
          console.log(`    ✅ ${es.path} → id=${best.id} (${best.title || best.name})`);
          filled++;
        }
      }
    }
  }

  // 4. 商品（product）
  if (byType.product) {
    let products = [];
    try {
      const r = await api.get('/api/skill/product/list?pageNum=1&pageSize=100');
      products = (r.code === 200 ? (r.data?.list || []) : []).filter(p => p && p.id);
    } catch (e) {
      console.log(`  ⚠️ 获取商品列表失败: ${(e.message || e).slice(0, 80)}`);
    }
    if (products.length === 0) {
      console.log('  ⚠️ 没有可用商品，跳过 product 类型');
    } else {
      for (let i = 0; i < byType.product.length; i++) {
        const es = byType.product[i];
        const p = products[i % products.length];
        es.obj.section_item_param.id = p.id;
        es.obj.section_item_data = '';
        console.log(`    ✅ ${es.path} → product_id=${p.id}`);
        filled++;
      }
    }
  }

  // 5. 其他类型（blog 等）暂不自动处理
  for (const t of Object.keys(byType)) {
    if (t !== 'product_collection' && t !== 'product_collection_products' && t !== 'product') {
      console.log(`  ⏭ 跳过 ${t}: 暂不自动填充`);
    }
  }

  if (filled === 0) {
    console.log('❌ 没有可填充的字段');
    process.exit(2);
  }

  // 6. 保存
  console.log(`💾 保存 data-select 分配 (${filled} 个字段)...`);
  const saveR = await api.post('/api/skill/theme-liquid/save-file-content', {
    theme_id: themeId, dir_name: 'templates', file_name: 'home.json', file_content: JSON.stringify(home),
  });
  if (saveR.code === 200) {
    console.log('✅ data-select 分配已保存');
  } else {
    console.log(`❌ 保存失败: ${saveR.message || saveR.code}`);
    process.exit(1);
  }
  return 0;
}

main().then(c => process.exit(c)).catch(e => { console.error('FATAL', e.message); process.exit(1); });
