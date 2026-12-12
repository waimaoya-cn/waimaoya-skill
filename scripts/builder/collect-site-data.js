/* eslint-disable */
/**
 * 智能建站-站点数据收集
 * 拉取：店铺信息(init/basic-get)、首页SEO(siteseo)、商品、专辑、菜单、自定义页面
 * 输出：temp/site-builder/site-data.json
 * 用法：node scripts/builder/collect-site-data.js [--sample-size=200]（默认全量采集全部商品；--product-limit=N 仅作显式降级）
 */
const path = require('path');
const fs = require('fs');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const api = require(path.join(SKILL_ROOT, 'scripts/base/api-client'));

async function fetchAll(makePath, pageSize, maxProducts) {
  const out = [];
  let page = 1;
  let total = null;
  const max = maxProducts > 0 ? maxProducts : Infinity;
  while (true) {
    const r = await api.request('GET', makePath(page, pageSize));
    if (r.code !== 200) break;
    const d = r.data || {};
    const list = d.list || d.data || [];
    out.push(...list);
    total = d.total != null ? d.total : total;
    if (list.length === 0) break;
    if (total != null && out.length >= total) break;
    if (out.length >= max) break;
    if (page >= 100000) break;
    page += 1;
  }
  return { list: out.slice(0, maxProducts > 0 ? maxProducts : out.length), total };
}

// 随机抽检样本（仅用于关键词/行业分析，不代表全量处理）
function randomSample(arr, n) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
  }
  return copy.slice(0, n);
}

async function main() {
  const args = process.argv.slice(2);
  // 默认全量采集全部商品；--product-limit=N 仅作显式降级（正式建站会被 check-product-coverage.js 门禁拦截）
  const limitArg = args.find((a) => a.startsWith('--product-limit='));
  const limit = parseInt((limitArg || '').split('=')[1], 10) || 0;
  const sampleArg = args.find((a) => a.startsWith('--sample-size='));
  const sampleSize = parseInt((sampleArg || '').split('=')[1], 10) || 200;
  const largeThreshold = parseInt(process.env.LARGE_PRODUCT_THRESHOLD || '5000', 10) || 5000;
  const allowEmpty = args.includes('--allow-empty');
  const outDir = require('../base/runtime-context').tempPath('site-builder');
  fs.mkdirSync(outDir, { recursive: true });

  const [initR, basicR] = await Promise.all([
    api.request('GET', '/api/skill/base/init'),
    api.request('GET', '/api/skill/system-setting/basic-get'),
  ]);

  // 可选数据源：siteseo 插件未开通时降级（记录缺口，不中断核心数据采集）
  let seoR = null;
  let seoError = '';
  try {
    seoR = await api.request('GET', '/api/skill/addons-siteseo/get');
  } catch (e) {
    seoError = String(e.message || e);
  }

  const productFetch = await fetchAll((p, ps) => '/api/skill/product/list?pageNum=' + p + '&pageSize=' + ps, 100, limit);
  const productTotal = productFetch.total || productFetch.list.length;
  // 按 id 去重（分页期间商品持续导入可能产生重复/错位）
  const seenProductIds = new Set();
  const productRows = [];
  for (const p of productFetch.list) {
    if (p && p.id != null && !seenProductIds.has(p.id)) { seenProductIds.add(p.id); productRows.push(p); }
  }
  const products = productRows;
  // v6.28: 商品数门禁 - 无商品拒绝建站，提示先导入商品
  if (products.length < 1 && !allowEmpty) {
    console.error('❌ 店铺暂无商品：请先给店铺导入商品，然后再进行智能建站（检测到 0 个商品，已拒绝执行）。');
    console.error('   如需强制继续（测试/特殊场景），可加 --allow-empty 参数。');
    process.exit(2);
  }
  const collections = (await fetchAll((p, ps) => '/api/skill/product-collection/list?pageNum=' + p + '&pageSize=' + ps, 100, 1000)).list;
  const menusR = await api.request('GET', '/api/skill/menu/list');
  const pages = (await fetchAll((p, ps) => '/api/skill/page/list?pageNum=' + p + '&pageSize=' + ps, 100, 1000)).list;
  // 博客（可选插件：未开通报 10000014 时降级为空列表）
  const blogCollections = (await fetchAll((p, ps) => '/api/skill/blog-collection/list?pageNum=' + p + '&pageSize=' + ps, 100, 200).catch(() => ({ list: [] }))).list;
  const blogArticles = (await fetchAll((p, ps) => '/api/skill/blog-article/list?pageNum=' + p + '&pageSize=' + ps, 100, 500).catch(() => ({ list: [] }))).list;

  // v6.4 云存储前置检查：插件存在且为本地/未配置云引擎时提示用户配置（存储宜在建站最开始配置）
  let cloudstorage = { plugin: false, isLocal: false };
  const _addons = initR.data && initR.data.addons;
  if (Array.isArray(_addons) && _addons.includes('cloudstorage')) {
    try {
      const cs = await api.request('GET', '/api/skill/addons-cloudstorage/get');
      const d = cs.data || {};
      const engine = String(d.engine || '').toLowerCase();
      cloudstorage = { plugin: true, storage_type: d.storage_type, engine: d.engine || '', isLocal: engine === 'local' || (Number(d.storage_type) === 2 && !d.engine) };
    } catch (e) {
      cloudstorage = { plugin: true, storage_type: null, engine: '', isLocal: true, error: (e.message || '').slice(0, 80) };
    }
  }

  const sampleProducts = randomSample(products, sampleSize).map((p) => ({
    id: p.id, title: p.title, vendor: p.vendor || '',
    price: (p.variants && p.variants[0] && p.variants[0].price) || null,
    status: p.status,
  }));
  const data = {
    collectedAt: new Date().toISOString(),
    productTotal,
    sampleProducts,
    shop: {
      shopId: initR.data && initR.data.shop_id,
      // v6.90: 店铺名优先系统基本设置 site_name（前台站点名称，如 WAI_MAO_YA），回退 init.shop_name（商家端备注名，trim 去空格）
      shopName: (basicR.data && String(basicR.data.site_name || '').trim()) || (initR.data && String(initR.data.shop_name || '').trim()) || '',
      shopType: initR.data && initR.data.shop_type,
      shopThemeIdentity: initR.data && initR.data.shop_theme_identity,
      baseImageUrl: initR.data && initR.data.base_image_url,
      addons: initR.data && initR.data.addons,
      cloudstorage,
      language: basicR.data && basicR.data.language,
      currency: basicR.data && basicR.data.currency,
      timezone: basicR.data && basicR.data.timezone,
    },
    seo: (seoR && seoR.data && seoR.data.seo) || null,
    seoError,
    products: products.map((p) => ({
      id: p.id, title: p.title, vendor: p.vendor || '', status: p.status,
      price: (p.variants && p.variants[0] && p.variants[0].price) || null,
      image: p.image || p.img || p.main_image || '',
      collectionIds: p.collectionIds || [], handle: p.handle || '',
      relevance: 'relevant', ignoreReason: '', // v6.12：AI 按建站主题标注 ignored 后不参与建站环节
    })),
    collections: collections.map((c) => ({ id: c.id, title: c.title, handle: c.handle, type: c.type, image: c.image || c.img || c.main_image || '', relevance: 'relevant', ignoreReason: '' })),
    menus: (menusR.data || []).map((m) => ({ id: m.id, name: m.name, canDelete: m.can_delete, items: m.item || [] })),
    pages: pages.map((p) => ({ id: p.id, title: p.title, handle: p.handle, template_type: p.template_type || '' })),
    blog_collections: blogCollections.map((c) => ({ id: c.id, title: c.title, handle: c.handle, relevance: 'relevant', ignoreReason: '' })),
    blog_articles: blogArticles.map((a) => ({ id: a.id, title: a.title, handle: a.handle, relevance: 'relevant', ignoreReason: '' })),
  };
  const outFile = path.join(outDir, 'site-data.json');
  fs.writeFileSync(outFile, JSON.stringify(data, null, 2), 'utf8');
  console.log(JSON.stringify({
    shopType: data.shop.shopType, shopName: data.shop.shopName, language: data.shop.language,
    cloudstorage: data.shop.cloudstorage,
    seoTitle: data.seo && data.seo.seo_title,
    products: productTotal, collected: data.products.length, sampleSize: data.sampleProducts.length,
    collections: data.collections.length,
    menus: data.menus.length, pages: data.pages.length, outFile,
  }, null, 2));
  if (productTotal > largeThreshold) {
    console.log('\n⚠️ 商品数量非常多（共 ' + productTotal + ' 个），商品加 tag、商品加入专辑、商品附加属性等操作耗时较长，请耐心等待；全量覆盖由 check-product-coverage.js 门禁校验。');
  }
  if (limit > 0 && data.products.length < productTotal) {
    console.log('\n⚠️ 本次为受限采集（--product-limit=' + limit + '，已采集 ' + data.products.length + ' / ' + productTotal + '）：仅限开发调试；正式建站会被全量覆盖门禁拦截，请使用全量采集。');
  }
  // v6.33：初始环境检查提示——对话内一键转全自动
  console.log('\n🟢 环境检查完成。为了建设符合您要求的网站，后续将有多个步骤需要您确认；如果您不想自己确认，请在对话框告诉我「后续步骤自行计算即可，不需确认」，之后将自动计算执行全部步骤（发布上线仍需您明确说「发布」）。');
}

main().catch((e) => { console.error('ERROR: ' + e.message); process.exit(1); });
