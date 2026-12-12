/**
 * 商品批量上传 - 固定执行脚本
 * 
 * 用法:
 *   node scripts/product/batch-upload.js <data-file.json>
 * 
 * data-file.json 结构:
 * {
 *   "products": [
 *     {
 *       "dir": "./产品文件夹",
 *       "product": { ... },        // product 字段（标题/描述/meta等）
 *       "images": [ ... ],          // 上传后填充，创建前可为空
 *       "variants": [ ... ],        // variants[] 数据
 *       "options": [ ... ],         // options[]（单规格 空数组）
 *       "tags": [ ... ]
 *     },
 *     ...
 *   ]
 * }
 * 
 * 并发: 默认 5 个商品同时处理，可通过环境变量 BATCH_CONCURRENCY 调整。
 * 每个商品内部串行：先逐张上传图片 → 再创建商品。
 */

const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');

const CONCURRENCY = parseInt(process.env.BATCH_CONCURRENCY || '5', 10);

// ========== 图片上传 ==========
async function uploadImage(imagePath) {
  const buf = fs.readFileSync(imagePath);
  const name = path.basename(imagePath);
  const body = {
    image_base64encode: buf.toString('base64'),
    image_name: name,
    group_type: 'product'
  };

  // v6.95：本地文件 → 方式一（base64）；若为 URL 必须用方式二 img_url（docs/base-images/upload.md）
  const result = await api.post('/api/skill/base-image/upload', body);
  if (result.code !== 200) {
    throw new Error(`图片上传失败 [${name}]: ${result.message}`);
  }

  const d = result.data;
  return {
    src: d.path,
    width: d.width || 0,
    height: d.height || 0,
    ratio: String(d.ratio || '0.75')
  };
}

// ========== 商品创建 ==========
async function createProduct(body) {
  const result = await api.post('/api/skill/product/create', body);
  if (result.code === 200) {
    return result.data;
  }
  throw new Error(`API错误 code=${result.code} ${result.message || ''}`);
}

// ========== 处理单个商品 ==========
async function processProduct(item, index) {
  const dir = item.dir;
  const imagePaths = item.imagePaths || [];

  // Step 1: 串行上传图片
  const images = [];
  const nameToSrc = {};
  for (let i = 0; i < imagePaths.length; i++) {
    console.log(`[${index + 1}] 上传图片 ${i + 1}/${imagePaths.length}: ${path.basename(imagePaths[i])}`);
    try {
      const imgData = await uploadImage(imagePaths[i]);
      const posData = { ...imgData, position: i + 1 };
      images.push(posData);
      nameToSrc[path.basename(imagePaths[i])] = imgData.src;
      console.log(`[${index + 1}]   ✓ ${imgData.src}`);
    } catch (err) {
      return { name: item.product?.title || path.basename(dir), success: false, error: err.message };
    }
  }

  // Step 2: 构造 body
  const body = {
    product: item.product || {},
    images: images,
    variants: item.variants || [],
    options: item.options || [],
    tags: item.tags || [],
    videos: item.videos || [],
    productattr_info: item.productattr_info || []
  };

  // 关联变体图片（将 variant.image 文件路径映射为已上传的 src）
  for (const v of body.variants) {
    if (v.image && nameToSrc[v.image]) {
      v.image = nameToSrc[v.image];
    }
  }

  // Step 3: 创建商品
  console.log(`[${index + 1}] 创建商品: ${body.product.title}`);
  try {
    const data = await createProduct(body);
    return { name: body.product.title, success: true, id: data.product_id, images };
  } catch (err) {
    return { name: body.product.title, success: false, error: err.message };
  }
}

// ========== 并发控制 ==========
async function runWithConcurrency(items, concurrency, fn) {
  const results = [];
  let i = 0;

  async function worker() {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await fn(items[idx], idx);
    }
  }

  const workers = [];
  for (let w = 0; w < Math.min(concurrency, items.length); w++) {
    workers.push(worker());
  }
  await Promise.all(workers);
  return results;
}

// ========== 入口 ==========
(async () => {
  const dataFile = process.argv[2];
  if (!dataFile) {
    console.error(JSON.stringify({ error: '用法: node scripts/product/batch-upload.js <data-file.json>' }));
    process.exit(1);
  }

  let input;
  try {
    input = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  } catch (e) {
    console.error(JSON.stringify({ error: `读取 data-file 失败: ${e.message}` }));
    process.exit(1);
  }

  const products = input.products || [];
  if (!products.length) {
    console.error(JSON.stringify({ error: 'data-file 中 products 数组为空' }));
    process.exit(1);
  }

  // 补齐 imagePaths：如果 item 没有 imagePaths，从 images 字段推
  for (const item of products) {
    if (!item.imagePaths && item.images) {
      item.imagePaths = item.images;
    }
  }

  // 每个商品串行处理（避免大文件并发上传导致超时）
  console.log(`开始批量上传：共 ${products.length} 个商品，串行处理`);
  const startTime = Date.now();

  const results = [];
  for (let i = 0; i < products.length; i++) {
    const result = await processProduct(products[i], i);
    results.push(result);
  }

  console.log('\n========== 执行结果 ==========');
  const ok = results.filter(r => r.success);
  const fail = results.filter(r => !r.success);

  ok.forEach(r => console.log(`✅ [id=${r.id}] ${r.name}`));
  fail.forEach(r => console.log(`❌ ${r.name}: ${r.error}`));

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n总计: ${products.length} 个商品，${ok.length} ✅，${fail.length} ❌，耗时 ${elapsed}s`);
})();
