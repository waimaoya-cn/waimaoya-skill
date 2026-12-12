require('../base/legacy-compat').importLegacyEnvironment();
/**
 * WaiMaoYa 内部商品表格导入 — 批量创建/更新商品
 *
 * 格式: 2 行表头（英文第1行 + 中文第2行），数据从第 3 行开始。
 * Handle（第2列）分组，同 Handle 行属于同一商品。
 * Product ID（第1列）：默认 create-only（铁律 3，ID 丢弃只创建）；--allow-update 时按 ID 调用 update API。
 *
 * 用法:
 *   node scripts/product-csv-import/import-waimaoya-csv.js <CSV文件> [选项]
 *
 * 选项:
 *   --max=N                    只导入前 N 个商品（默认全量）
 *   --skip=N                   跳过前 N 个商品（配合 --max 截取中间段）
 *   --dry-run                  只构建 JSON，不实际调用 API
 *   --use-network-images        不上传图片，直接用 CSV 中的原始 URL
 *   --gen-tags=none|auto|force  Tag 生成模式（默认 none）
 *     none  - 不生成 tag，保留 CSV 中的
 *     auto  - CSV 有则用，无则自动生成
 *     force - 强制生成，覆盖 CSV 中的
 *   --tag-count=N              生成 tag 数量（默认 3，仅 gen-tags 生效时）
 *   --img-concurrency=N        图片上传并发数（默认 5）
 *   --img-retries=N            图片下载失败最大重试次数（默认 3）
 *   --import-concurrency=N     商品导入并发数（默认 2）
 *   --skip-validation          跳过数据校验
 *   WAI_MAO_YA_SESSION=xxx         指定会话
 */

const fs = require('fs');
const path = require('path');

const SKILL_DIR = path.join(__dirname, '..', '..');
const FAIL_DIR = require('../base/runtime-context').tempPath('failed');
const TEMP_DIR = require('../base/runtime-context').getTempRoot();
const api = require('../base/api-client');
const { parseCSV, COLUMNS, validateWaiMaoYaCSV } = require('./detect-waimaoya-csv');

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function concurrentMap(items, concurrency, fn) {
  const results = new Array(items.length);
  let running = 0, nextIdx = 0;
  return new Promise((resolve) => {
    async function run(i) {
      try { results[i] = await fn(items[i], i); }
      catch (e) { results[i] = { __error: e }; }
      running--; pump();
    }
    function pump() {
      while (running < concurrency && nextIdx < items.length) {
        const i = nextIdx++; running++; run(i);
      }
      if (running === 0 && nextIdx >= items.length) resolve(results);
    }
    pump();
  });
}

function cleanupTemp(dir, maxAgeMs = 7 * 24 * 3600_000) {
  if (!fs.existsSync(dir)) return;
  const now = Date.now();
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { cleanupTemp(full, maxAgeMs); try { if (fs.readdirSync(full).length === 0) fs.rmdirSync(full); } catch (_) {} }
    else if (e.isFile()) {
      try { if (now - fs.statSync(full).mtimeMs > maxAgeMs) fs.unlinkSync(full); } catch (_) {}
    }
  }
}

function saveFailure(title, handle, requestBody, response, error) {
  fs.mkdirSync(FAIL_DIR, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const safe = (handle || 'unknown').replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 40);
  const file = path.join(FAIL_DIR, `${safe}_${ts}.json`);
  fs.writeFileSync(file, JSON.stringify({ title, handle, timestamp: new Date().toISOString(), requestBody, apiResponse: { code: response?.code, message: response?.message, _raw: response?._raw || '' }, error: error || '' }, null, 2));
  return file;
}

function getField(row, idx) { return (idx !== undefined && idx < row.length) ? (row[idx] || '').trim() : ''; }

function parseCollectionIds(str) {
  if (!str) return [];
  return str.split(',').map(s => s.trim()).filter(Boolean).map(s => { const n = parseInt(s); return isNaN(n) ? s : n; });
}

function parseTags(str) {
  if (!str) return [];
  return str.split(',').map(s => s.trim()).filter(Boolean).map(t => ({ id: '', title: t }));
}

// ═══════════════ Tag 生成 ═══════════════

const STOP_WORDS = new Set([
  'the','and','for','with','this','that','from','have','has','had','not',
  'are','was','were','been','can','will','would','could','should','may',
  'its','all','but','our','out','you','your','also','new','use','used',
  'each','set','way','one','two','see','how','get','got','itself','more',
  'about','into','than','them','then','some','over','when','what','which',
  'only','just','like','make','made','come','here','very','too','well',
  'much','now','own','who','his','her','she','him','they','their',
  'dont','isnt','wasnt','werent','didnt','cant','couldnt','wont','shes',
  'hes','ive','youre','were','theyre','a','an','is','it','be','at',
  'on','by','or','as','of','to','in','no','if','we','so','my','he','up',
  'do','am','me','us','go','oh','hi','la','de','en','el','et','le','du'
]);

function extractKeywords(text, maxWords = 30) {
  const words = text.toLowerCase()
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
  const freq = {};
  for (const w of words) freq[w] = (freq[w] || 0) + 1;
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxWords)
    .map(e => e[0]);
}

function generateTags(title, bodyHtml, count = 3) {
  const titleWords = extractKeywords(title, 10);
  const bodyWords = extractKeywords(bodyHtml || '', 30);
  const seen = new Set();
  const ranked = [];
  for (const w of titleWords) { if (!seen.has(w)) { ranked.push(w); seen.add(w); } }
  for (const w of bodyWords) { if (!seen.has(w) && ranked.length < count) { ranked.push(w); seen.add(w); } }
  return ranked.slice(0, count).map(w => ({
    id: '',
    title: w.charAt(0).toUpperCase() + w.slice(1)
  }));
}

function isEmptyProduct(spuArr) { if (!spuArr) return true; const p = spuArr.product; return !p || (!p.title && !p.handle && !p.id); }

async function uploadImages(images, productTitle, imgConcurrency = 5, imgRetries = 3) {
  const results = await concurrentMap(images, imgConcurrency, async (img) => {
    let lastErr;
    for (let attempt = 0; attempt <= imgRetries; attempt++) {
      try {
        // v6.95：URL 图片一律方式二（img_url 直传，禁止先下载再 base64 上传）
        const r = await api.post('/api/skill/base-image/upload', {
          img_url: img.src,
          group_type: 'product'
        });
        if (r.code === 200) return { src: r.data.path, position: img.position, alt: img.alt || '', width: r.data.width || 800, height: r.data.height || 800, ratio: String(r.data.ratio || '1.00'), _orig: img.src };
        lastErr = new Error(r.message || `Upload failed code=${r.code}`);
      } catch (e) { lastErr = e; }
      if (attempt < imgRetries) await sleep(Math.pow(2, attempt) * 1000);
    }
    return null;
  });
  return results.filter(r => r && !r.__error);
}

// ═══════════════════════════════════ groupByHandle ═══════════════════════════════════

function groupByHandle(rows) {
  const products = [];
  let prevHandle = '';
  let spuArr = null;

  const colKeys = COLUMNS.reduce((acc, c) => { acc[c.key] = c.idx; return acc; }, {});

  for (let i = 2; i < rows.length; i++) {
    const row = rows[i];
    const handle = getField(row, colKeys.handle);
    if (!handle) continue;

    const read = (key) => getField(row, colKeys[key]);

    const productId = read('id'), spu = read('spu'), title = read('title'), subTitle = read('sub_title');
    const bodyHtml = read('body_html'), collections = read('collections'), metaTitle = read('meta_title');
    const metaKeywords = read('meta_keywords'), metaDescription = read('meta_description');
    const status = read('status'), virtualSalesCount = read('virtual_sales_count'), type = read('type');
    const vendor = read('vendor');
    const inventoryPolice = read('inventory_police'), inventoryPoliceType = read('inventory_police_type');
    const remoteId = read('remote_id');
    const imageSrc = read('image_src'), imgPosition = read('image_position'), imgAlt = read('image_alt');
    const variantPrice = read('variant_price'), variantCompareAtPrice = read('variant_compare_at_price');
    const variantCostPrice = read('variant_cost_price'), variantSku = read('variant_sku');
    const variantGram = read('variant_gram'), variantBarcode = read('variant_barcode');
    const variantQty = read('variant_qty'), variantImage = read('variant_image');
    const option1Name = read('option1_name'), option1Value = read('option1_value');
    const option2Name = read('option2_name'), option2Value = read('option2_value');
    const option3Name = read('option3_name'), option3Value = read('option3_value');
    const variantWeight = read('variant_weight'), variantWeightUnit = read('variant_weight_unit');
    const variantNote = read('variant_note'), tags = read('tags'), csvLangCode = read('csv_lang_code');

    if (prevHandle === handle) {
      if (!spuArr) continue;
      const prodType = spuArr.product?.type || 1;

      // 不支持多语言 → 同行追加只处理图片和变体，不覆盖文本字段

      // --- 图片追加 ---
      if (imageSrc) {
        if (!spuArr.images) spuArr.images = [];
        spuArr.images.push({ src: imageSrc, position: parseInt(imgPosition) || 0, alt: imgAlt || '' });
      }

      // --- 变体追加（仅多规格） ---
      if (prodType == 2 && option1Name && option1Value) {
        if (!spuArr.variants) spuArr.variants = [];
        spuArr.variants.push({
          price: variantPrice || '0', compare_at_price: variantCompareAtPrice || '0', cost_price: variantCostPrice || '0',
          sku: variantSku || '', gram: variantGram || '0', barcode: variantBarcode || '', image: variantImage || '',
          qty: parseInt(variantQty) || 0, option1: option1Value || '', option2: option2Value || '', option3: option3Value || '',
          weight: variantWeight || '0', weight_unit: variantWeightUnit || '', note: variantNote || ''
        });
        if (spuArr.options && typeof spuArr.options === 'object') {
          const addItem = (name, val) => { if (name && val && spuArr.options[name] && !spuArr.options[name].items.includes(val)) spuArr.options[name].items.push(val); };
          addItem(option1Name, option1Value); addItem(option2Name, option2Value); addItem(option3Name, option3Value);
        }
      }
    } else {
      // 终结上一个
      if (spuArr && !isEmptyProduct(spuArr)) products.push(spuArr);

      // 构建 options
      let vPptions = null;
      if (type == '2' && option1Name && option1Value) {
        vPptions = {};
        vPptions[option1Name] = { name: option1Name, position: 1, items: [option1Value] };
        if (option2Name && option2Value) vPptions[option2Name] = { name: option2Name, position: 2, items: [option2Value] };
        if (option3Name && option3Value) vPptions[option3Name] = { name: option3Name, position: 3, items: [option3Value] };
      }

      spuArr = {
        collection_ids: parseCollectionIds(collections),
        product: {
          id: productId ? parseInt(productId) : 0, handle: handle || '', spu: spu || '', title: title || '',
          sub_title: subTitle || '', body_html: bodyHtml || '', meta_title: metaTitle || '', meta_keywords: metaKeywords || '',
          meta_description: metaDescription || '', status: status || '2', virtual_sales_count: parseInt(virtualSalesCount) || 0,
          type: parseInt(type) || 1, vendor: vendor || '', inventory_police: parseInt(inventoryPolice) || 1,
          inventory_police_type: parseInt(inventoryPoliceType) || 1, remote_id: remoteId || '',
          is_deleted: 1, translate_type: 3
        },
        options: vPptions || '',
        // 单规格(type=1)只要 variantPrice 有值就构 build 变体；多规格需要 option1
        variants: ((parseInt(type) || 1) === 1 && variantPrice) || (option1Name && option1Value) ? [{
          price: variantPrice || '0', compare_at_price: variantCompareAtPrice || '0', cost_price: variantCostPrice || '0',
          sku: variantSku || '', gram: variantGram || '0', barcode: variantBarcode || '', image: variantImage || '',
          qty: parseInt(variantQty) || 0, option1: option1Value || '', option2: option2Value || '', option3: option3Value || '',
          weight: variantWeight || '0', weight_unit: variantWeightUnit || '', note: variantNote || ''
        }] : [],
        tags: parseTags(tags),
        images: []
      };
      if (imageSrc) spuArr.images = [{ src: imageSrc, position: parseInt(imgPosition) || 1, alt: imgAlt || '' }];
      prevHandle = handle;
    }
  }
  if (spuArr && !isEmptyProduct(spuArr)) products.push(spuArr);
  return { products, total: products.length };
}

// ═══════════════════════════════════ buildWaiMaoYaJSON ═══════════════════════════════════

function normalizeOptions(spuArr) {
  const opts = spuArr.options;
  if (!opts || opts === '' || typeof opts !== 'object') return [];
  return Object.values(opts).map(o => ({ name: o.name, position: o.position, items: o.items }));
}

function buildWaiMaoYaJSON(spuArr, uploadedImages, tagMode = 'none', tagCount = 3) {
  const p = spuArr.product;
  const prodType = p.type || 1;
  const isMultiSpec = prodType === 2;

  const product = {
    title: p.title || '', body_html: p.body_html || '', type: prodType,
    status: p.status ? parseInt(p.status) : 2, handle: p.handle || '', spu: p.spu || '',
    vendor: p.vendor || '', inventory_police: p.inventory_police || 1,
    inventory_police_type: p.inventory_police_type || 1,
    variant_need_image: (p.variant_need_image !== undefined && p.variant_need_image !== null && p.variant_need_image !== '')
      ? parseInt(p.variant_need_image) : 2
  };
  if (p.id) product.id = parseInt(p.id);
  if (p.sub_title) product.sub_title = p.sub_title;
  if (p.meta_title) product.meta_title = p.meta_title;
  if (p.meta_keywords) product.meta_keywords = p.meta_keywords;
  if (p.meta_description) product.meta_description = p.meta_description;
  if (p.virtual_sales_count) product.virtual_sales_count = p.virtual_sales_count;
  if (p.remote_id) product.remote_id = p.remote_id;

  const images = (uploadedImages || []).map(im => ({
    src: im.src, position: im.position, alt: im.alt || '', width: im.width || 800, height: im.height || 800, ratio: im.ratio || '1.00'
  }));

  // 构建 原始URL → 上传后path 映射，用于变体image替换
  const imgMap = new Map();
  for (const im of (uploadedImages || [])) {
    if (im._orig && im.src) imgMap.set(im._orig, im.src);
  }

  const variants = (spuArr.variants || []).map((v, vi) => {
    const vr = { price: String(v.price || 0), qty: v.qty || 999, weight: String(v.weight || 0), weight_unit: v.weight_unit || 'g', sku: v.sku || `${p.handle}-${vi}` };
    if (parseFloat(v.compare_at_price) > 0) vr.compare_at_price = String(v.compare_at_price);
    if (parseFloat(v.cost_price) > 0) vr.cost_price = String(v.cost_price);
    if (v.barcode) vr.barcode = v.barcode;
    if (v.gram) vr.gram = v.gram;
    if (v.note) vr.note = v.note;
    // 变体image: 必须替换为上传后的路径（在images中出现）
    if (v.image) vr.image = imgMap.get(v.image) || v.image;
    if (isMultiSpec) {
      if (v.option1) vr.option1 = v.option1;
      if (v.option2) vr.option2 = v.option2;
      if (v.option3) vr.option3 = v.option3;
    }
    return vr;
  });

  if (variants.length === 0 && !isMultiSpec) {
    variants.push({ price: '0', qty: 0, weight: '0', weight_unit: 'g', sku: p.spu || p.handle || 'variant-0' });
  }

  // Tag 处理
  let tags = spuArr.tags || [];
  if (tagMode === 'force') {
    tags = generateTags(p.title, p.body_html, tagCount);
  } else if (tagMode === 'auto') {
    if (!tags || tags.length === 0) tags = generateTags(p.title, p.body_html, tagCount);
  }

  const body = { product, images, variants, options: isMultiSpec ? normalizeOptions(spuArr) : [], tags, videos: [], productattr_info: [], mergeimages: [] };
  if (spuArr.collection_ids && spuArr.collection_ids.length > 0) body.collection_ids = spuArr.collection_ids;
  return body;
}

// ═════════════════════════════════════ main ═════════════════════════════════════

async function main() {
  cleanupTemp(TEMP_DIR);

  const args = process.argv.slice(2);
  const csvPath = args.find(a => !a.startsWith('--'));
  const maxArg = args.find(a => a.startsWith('--max=')), max = maxArg ? parseInt(maxArg.split('=')[1]) : Infinity;
  const skipArg = args.find(a => a.startsWith('--skip=')), skip = skipArg ? parseInt(skipArg.split('=')[1]) : 0;
  const dryRun = args.includes('--dry-run');
  const useNetworkImages = args.includes('--use-network-images');
  const skipValidation = args.includes('--skip-validation');
  // 铁律 3：默认 create-only（Product ID 丢弃、只创建）；--allow-update 才允许按 ID 更新
  const createOnly = !args.includes('--allow-update');
  const imgConcArg = args.find(a => a.startsWith('--img-concurrency='));
  const imgConcurrency = imgConcArg ? parseInt(imgConcArg.split('=')[1]) : 5;
  const imgRetriesArg = args.find(a => a.startsWith('--img-retries='));
  const imgRetries = imgRetriesArg ? parseInt(imgRetriesArg.split('=')[1]) : 3;
  const importConcArg = args.find(a => a.startsWith('--import-concurrency='));
  const importConcurrency = importConcArg ? parseInt(importConcArg.split('=')[1]) : 2;
  const tagModeArg = args.find(a => a.startsWith('--gen-tags='));
  const tagMode = tagModeArg ? tagModeArg.split('=')[1] : 'none';
  const tagCountArg = args.find(a => a.startsWith('--tag-count='));
  const tagCount = tagCountArg ? parseInt(tagCountArg.split('=')[1]) : 3;

  // 进度文件（解析后赋值，count 在后面才确定）
  const progressArg = args.find(a => a.startsWith('--progress-file='));
  const progressFilePath = progressArg ? path.resolve(SKILL_DIR, progressArg.split('=')[1]) : null;
  let progressFile = null; // { path, total, batch: { skip, count } }

  if (!csvPath) { console.error('用法: node scripts/product-csv-import/import-waimaoya-csv.js <CSV文件> [--max=N] [--skip=N] [--dry-run] [--use-network-images] [--gen-tags=none|auto|force] [--tag-count=N] [--img-concurrency=N] [--img-retries=N] [--import-concurrency=N] [--skip-validation] [--progress-file=path]\n         WAI_MAO_YA_SESSION=xxx 指定会话'); process.exit(1); }

  const text = fs.readFileSync(csvPath, 'utf8');
  const rows = parseCSV(text);
  if (rows.length < 3) { console.error('CSV 为空或行数不足'); process.exit(1); }

  if (!skipValidation) {
    const validation = validateWaiMaoYaCSV(csvPath);
    if (!validation.ok) {
      console.error(`\x1b[31m❌ 数据校验未通过: ${validation.totalIssues} 个问题\x1b[0m`);
      for (const d of validation.details.slice(0, 5)) {
        console.error(`  ${d.title} (${d.handle}):`);
        for (const iss of d.issues) console.error(`    行${iss.row}: ${iss.field} — ${iss.problem}`);
      }
      process.exit(1);
    }
    if (validation.warnings.length > 0) {
      console.log(`\x1b[33m⚠️  ${validation.warnings.length} 条警告\x1b[0m`);
      for (const w of validation.warnings.slice(0, 10)) console.log(`  行${w.row}: ${w.field} — ${w.problem}`);
    }
  }

  const { products, total } = groupByHandle(rows);
  console.log(`解析完成: ${total} 个商品`);

  if (total === 0) { console.log('无商品数据'); process.exit(0); }

  const count = Math.min(max, total - skip);
  const results = new Array(count);

  const batchStartMs = Date.now();

  // 初始化进度文件
  if (progressFilePath) {
    progressFile = { path: progressFilePath, total, batch: { skip, count } };
    // 首次写入 total（如果文件不存在）
    if (!fs.existsSync(progressFilePath)) {
      fs.writeFileSync(progressFilePath, JSON.stringify({
        total,
        ok: 0, fail: 0, batchCount: 1, finished: false, summary: []
      }, null, 2));
    }
  }

  function writeProgress(ok, fail, skipN, batchCount) {
    if (!progressFile) return;
    let existing = { total: 0, ok: 0, fail: 0, summary: [] };
    if (fs.existsSync(progressFile.path)) {
      try { existing = JSON.parse(fs.readFileSync(progressFile.path, 'utf8')); } catch (_) {}
    }
    const summary = [...existing.summary];
    summary.push({
      batch: summary.length + 1,
      ok,
      fail: fail + (skipN || 0),
      from: skip + 1,
      to: skip + ok + fail + (skipN || 0)
    });
    fs.writeFileSync(progressFile.path, JSON.stringify({
      total: existing.total > 0 ? existing.total : count,
      ok: existing.ok + ok,
      fail: existing.fail + fail + (skipN || 0),
      batchCount: batchCount || 1,
      finished: false,
      summary
    }, null, 2));
  }

  if (createOnly) products.forEach((sp) => { sp.product.id = 0; });
  const updateCount = products.filter(p => p.product.id > 0).length;
  console.log(`  更新: ${updateCount} | 创建: ${total - updateCount}`);
  console.log(`⚡ 图片并发:${imgConcurrency} | 重试:${imgRetries} | 导入并发:${importConcurrency}\n`);

  const productList = [];
  for (let i = 0; i < count; i++) productList.push(skip + i);

  await concurrentMap(productList, importConcurrency, async (idx) => {
    const spuArr = products[idx];
    const p = spuArr.product;
    const isUpdate = p.id > 0;
    const spec = (p.type || 1) === 1 ? '单规格' : '多规格';

    console.log(`\n[${idx+1}/${total}] ${(p.title || '(no title)').substring(0, 60)}`);
    console.log(`  ID:${p.id || '-'} | ${spec} | 图:${spuArr.images.length} | 变体:${spuArr.variants.length}`);

    if (dryRun) {
      const json = buildWaiMaoYaJSON(spuArr, spuArr.images.map(im => ({ src: im.src, position: im.position, alt: im.alt, width: 800, height: 800, ratio: '1.00' })), tagMode, tagCount);
      const outFile = path.join(TEMP_DIR, `waimaoya_product_${idx+1}.json`);
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      fs.writeFileSync(outFile, JSON.stringify(json, null, 2));
      console.log(`  📝 DRY-RUN -> ${outFile}`);
      results[idx] = { handle: p.handle, title: p.title, status: 'dry-run', file: outFile };
      return;
    }

    let imageList = [];
    if (spuArr.images.length > 0) {
      if (useNetworkImages) {
        console.log(`  网络图片(${spuArr.images.length}张,跳过上传)`);
        imageList = spuArr.images.map(im => ({ src: im.src, position: im.position, alt: im.alt || '', width: 0, height: 0, ratio: '1.00' }));
      } else {
        console.log(`  上传${spuArr.images.length}张图片...`);
        imageList = await uploadImages(spuArr.images, p.title || ('product_' + idx), imgConcurrency, imgRetries);
      }
    }

    const body = buildWaiMaoYaJSON(spuArr, imageList, tagMode, tagCount);

    try {
      let r;
      const apiPath = isUpdate
        ? '/api/skill/product/update'
        : '/api/skill/product/create';

      console.log(`  ${isUpdate ? '🔄更新' : '✨创建'} (${apiPath.split('/').pop()})...`);
      r = await api.post(apiPath, body);

      if (r.code === 200) {
        const newId = r.data?.product_id || p.id;
        console.log(`  ✅ product_id=${newId}`);
        results[idx] = { handle: p.handle, title: p.title, product_id: newId, status: 'ok', action: isUpdate ? 'update' : 'create' };
      } else {
        const failFile = saveFailure(p.title, p.handle, body, r, '');
        console.error(`  ❌ 失败 code=${r.code}: ${r.message?.substring(0, 80)}`);
        console.error(`  详情: ${failFile}`);
        results[idx] = { handle: p.handle, title: p.title, status: 'fail' };
      }
    } catch (e) {
      console.error(`  ❌ ${e.message}`);
      saveFailure(p.title, p.handle, body, { code: -1, message: e.message }, e.stack || '');
      results[idx] = { handle: p.handle, title: p.title, status: 'fail' };
    }
  });

  const batchElapsedMs = Date.now() - batchStartMs;
  const batchElapsedSec = (batchElapsedMs / 1000).toFixed(1);
  const batchElapsedMin = Math.floor(batchElapsedMs / 60000);
  const batchElapsedSecRem = Math.floor((batchElapsedMs % 60000) / 1000);
  const batchTimeStr = batchElapsedMin > 0
    ? `${batchElapsedMin}分${batchElapsedSecRem}秒 (${batchElapsedSec}s)`
    : `${batchElapsedSec}秒`;

  const valid = results.filter(Boolean);
  const okCount = valid.filter(r => r.status === 'ok').length;
  const failCount = valid.filter(r => r.status === 'fail').length;
  const dryCount = valid.filter(r => r.status === 'dry-run').length;

  console.log(`\n${'='.repeat(60)}`);
  console.log(`导入汇总: ${count} | 成功 ${okCount} | 失败 ${failCount}${dryCount>0?' | Dry-run '+dryCount:''}`);
  console.log(`⏱️ 批次耗时: ${batchTimeStr}`);
  const avgPerProduct = (batchElapsedMs / count / 1000).toFixed(1);
  console.log(`📊 平均: ${avgPerProduct}秒/商品`);
  console.log(`${'='.repeat(60)}`);

  if (failCount > 0) {
    console.log(`\n❌ 失败商品:`);
    results.filter(r => r && r.status === 'fail').forEach((r, i) => console.log(`  ${i+1}. ${r.title} (${r.handle})`));
  }

  // 写入进度文件
  writeProgress(okCount, failCount, 0, 1);
  if (progressFile && fs.existsSync(progressFile.path)) {
    try {
      const pf = JSON.parse(fs.readFileSync(progressFile.path, 'utf8'));
      pf.finished = (pf.ok + pf.fail) >= pf.total;
      fs.writeFileSync(progressFile.path, JSON.stringify(pf, null, 2));
    } catch (_) {}
  }

  fs.mkdirSync(TEMP_DIR, { recursive: true });
  const summaryFile = path.join(TEMP_DIR, 'import_results.json');
  fs.writeFileSync(summaryFile, JSON.stringify({ total: count, ok: okCount, fail: failCount, dryRun: dryCount > 0, batchElapsedMs, batchElapsedSec, avgSecPerProduct: (batchElapsedMs / count / 1000).toFixed(1), failedDir: FAIL_DIR, timestamp: new Date().toISOString(), items: valid }, null, 2));
  console.log(`\n汇总: ${summaryFile}`);
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });
