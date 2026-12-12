/**
 * 商品专辑批量创建/更新/添加商品 — 可复用脚本
 *
 * 用法:
 *   node scripts/collection/batch-collection.js --file temp/_tasks.json
 *   node scripts/collection/batch-collection.js < temp/_tasks.json
 *
 * tasks.json 格式见末尾注释或 docs/collections/workflow-collection-batch.md
 */

const path = require('path');
const fs = require('fs');
const api = require('../base/api-client');
const { ensureTempDir } = require('../base/exec-helper');
const TEMP_DIR = ensureTempDir();

// ============================================================
// AI 图生成（try，无配置则跳过）
// ============================================================
let genImage = null, genImageBatch = null;
try { const m = require('../image-gen/image-client'); genImage = m.genImage; genImageBatch = m.genImageBatch; } catch (e) {}

// AI 生图互斥锁：同一时间只允许一个任务执行 AI 生图，避免 curl 冲突
const aiMutex = { locked: false, queue: [] };
async function aiLock() {
  if (!aiMutex.locked) { aiMutex.locked = true; return; }
  return new Promise(resolve => aiMutex.queue.push(resolve));
}
function aiUnlock() {
  if (aiMutex.queue.length > 0) { const next = aiMutex.queue.shift(); next(); }
  else aiMutex.locked = false;
}

function estimateQuality(targetKb) {
  if (targetKb <= 30) return 40;
  if (targetKb <= 50) return 55;
  if (targetKb <= 70) return 65;
  if (targetKb <= 100) return 75;
  if (targetKb <= 150) return 80;
  return 85;
}

async function uploadLocalImage(filePath) {
  const buf = fs.readFileSync(filePath);
  const b64 = buf.toString('base64');
  const ext = path.extname(filePath).replace('.', '') || 'webp';
  // v6.95：本地文件 → 方式一（base64）；若为 URL 必须用方式二 img_url（docs/base-images/upload.md）
  const r = await api.post('/api/skill/base-image/upload', {
    image_base64encode: b64,
    image_name: `batch_coll_${Date.now()}.${ext}`,
    group_type: 'category',
  });
  if (r.code === 200) return { path: r.data.path, width: r.data.width, height: r.data.height };
  throw new Error(`图片上传失败: ${r.message}`);
}

async function generateAndUpload(options) {
  if (!genImage) return null;
  await aiLock();
  try {
    const { title, width, height, targetKb, label } = options;
    const quality = estimateQuality(targetKb || 100);
    const basePrompt = `cross-border e-commerce independent store, product category page, top banner image, ${title}, elegant product showcase, professional e-commerce photography, clean modern aesthetic, no text, no watermarks`;

    console.log(`   🖼️  AI生成${label}图 (${width}×${height}, ~${targetKb}KB) ...`);
    const outFile = path.join(TEMP_DIR, `batch_coll_${title.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g,'_').substring(0,20)}_${label.toLowerCase()}_${Date.now()}.webp`);
    let imgPath = await genImage({ prompt: basePrompt, width, height, quality, out: outFile });
    let stat = fs.statSync(imgPath);
    console.log(`   ✅ 图片: ${imgPath} (${(stat.size / 1024).toFixed(1)}KB)`);

    // 体积过大则二次生成
    if (stat.size / 1024 > (targetKb || 100) * 1.3 && quality > 20) {
      const retryQ = Math.max(20, quality - 20);
      const retryOut = outFile.replace('.webp', '_v2.webp');
      imgPath = await genImage({ prompt: basePrompt, width, height, quality: retryQ, out: retryOut });
      stat = fs.statSync(imgPath);
      console.log(`   🔄 重新生成: (${(stat.size / 1024).toFixed(1)}KB)`);
    }

    const r = await uploadLocalImage(imgPath);
    console.log(`   ✅ 上传: ${r.path}`);
    return r;
  } catch (e) { console.error(`   ⚠️ AI图片生成/上传失败:`, e.message); }
  finally { aiUnlock(); }
  return null;
}

// PC + H5 并发生成 + 上传
async function generateBothAndUpload(title, pcOpts, h5Opts) {
  if (!genImageBatch) return { pc: null, h5: null };
  await aiLock();
  try {
    const basePrompt = `cross-border e-commerce independent store, product category page, top banner image, ${title}, elegant product showcase, professional e-commerce photography, clean modern aesthetic, no text, no watermarks`;
    const jobs = [
      { prompt: basePrompt, width: pcOpts.width, height: pcOpts.height, out: pcOpts.out, kind: 'pc' },
      { prompt: basePrompt, width: h5Opts.width, height: h5Opts.height, out: h5Opts.out, kind: 'h5' },
    ];
    console.log(`   🖼️  AI生成 PC图 (${pcOpts.width}×${pcOpts.height}, ~${pcOpts.kb}KB) + H5图 (${h5Opts.width}×${h5Opts.height}, ~${h5Opts.kb}KB) 并发...`);

    const results = await genImageBatch(jobs, { quality: estimateQuality(pcOpts.kb) });

    const out = { pc: null, h5: null };
    for (const r of results) {
      if (!r.path || r.error) continue;
      const j = r.job;
      if (!j) continue;
      const label = j.kind === 'pc' ? 'PC' : 'H5';
      const targetKb = j.kind === 'pc' ? pcOpts.kb : h5Opts.kb;
      let finalPath = r.path;
      // genImageBatch 已裁切保存，检查文件大小
      let stat = fs.statSync(r.path);
      console.log(`   ✅ AI${label}图: ${r.path} (${(stat.size / 1024).toFixed(1)}KB)`);
      // 体积过大则二次生成
      if (stat.size / 1024 > targetKb * 1.3 && estimateQuality(targetKb) > 20) {
        const retryQ = Math.max(20, estimateQuality(targetKb) - 20);
        const retryOut = r.path.replace('.webp', '_v2.webp');
        await genImage({ prompt: basePrompt, width: j.width, height: j.height, quality: retryQ, out: retryOut });
        if (fs.existsSync(retryOut)) {
          finalPath = retryOut;
          stat = fs.statSync(finalPath);
          console.log(`   🔄 AI${label}图重新生成: (${(stat.size / 1024).toFixed(1)}KB)`);
        }
      }
      const uploadR = await uploadLocalImage(finalPath);
      console.log(`   ✅ ${label}图上: ${uploadR.path}`);
      if (j.kind === 'pc') out.pc = uploadR;
      else out.h5 = uploadR;
    }
    return out;
  } catch (e) { console.error(`   ⚠️ AI图片并发生成/上传失败:`, e.message); }
  finally { aiUnlock(); }
  return { pc: null, h5: null };
}

// ============================================================
// SEO 自动填充
// ============================================================
function generateSEO(title) {
  const t = title.trim();
  const tl = t.toLowerCase();
  // v7.23：长尾关键词由专辑标题自身词项派生，不内置任何品类/商品关键词（适配任意店铺品类）
  const stop = new Set(["the","a","an","and","or","for","of","to","in","on","with","by","new","best","shop","online","store","collection","series"]);
  const words = [...new Set(tl.split(/[^a-z0-9]+/).filter(w => w.length > 2 && !stop.has(w)))].slice(0, 8);
  const longTail = words.length
    ? words.join(", ") + ", online shopping, trending products, premium collection"
    : "premium collection, new arrivals, best sellers, online shopping, trending products";
  return {

    body_html: `<p>Discover our premium ${t} collection — handpicked for cross-border e-commerce shoppers seeking quality and style.</p>`,
    meta_title: `${t} - Shop Online | Best Deals & Fast Shipping`,
    meta_keywords: `${tl}, ${longTail}, cross-border e-commerce, buy online, international shipping`,
    meta_description: `Shop the latest ${t} collection online. Premium quality at great prices with worldwide shipping & secure checkout.`,
  };
}

// ============================================================
// 商品搜索（全量分页 + 去重）
// ============================================================
async function searchProducts(searchParams) {
  const allIds = new Set();
  const pageSize = 200;
  // product/list 是 GET 接口，参数必须用 query string
  const buildQS = (obj) => Object.entries(obj).map(([k,v]) => encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');
  const params = { ...searchParams, pageNum: 1, pageSize };
  const r1 = await api.get('/api/skill/product/list?' + buildQS(params));
  if (r1.code !== 200) throw new Error(`搜索失败: ${r1.message}`);
  const totalPage = r1.data.totalPage || 1;
  r1.data.list.forEach(p => allIds.add(p.id));
  for (let p = 2; p <= totalPage; p++) {
    const r = await api.get('/api/skill/product/list?' + buildQS({ ...searchParams, pageNum: p, pageSize }));
    if (r.code === 200) r.data.list.forEach(prod => allIds.add(prod.id));
  }
  return [...allIds];
}

// ============================================================
// 分批添加商品
// ============================================================
async function addProducts(collectionId, productIds, batchSize = 200) {
  let added = 0;
  for (let i = 0; i < productIds.length; i += batchSize) {
    const batch = productIds.slice(i, i + batchSize);
    const r = await api.post('/api/skill/product-collection/update-collect-product', {
      collection_id: collectionId,
      add_product_ids: batch,
    });
    if (r.code === 200) added += batch.length;
    else console.error(`   ❌ 添加失败 (offset=${i}):`, r.message);
  }
  return added;
}

// ============================================================
// 单个任务执行
// ============================================================
async function executeTask(task, index) {
  const label = `[任务 ${index}]`;
  console.log(`\n${label} 开始执行...`);

  let collectionId;

  // ——— Action: create ———
  if (task.action === 'create') {
    if (!task.title) { console.log(`${label} ⚠️ 缺少 title，跳过`); return { skipped: true, reason: '缺少 title' }; }
    const body = { type: 1, title: task.title };
    if (task.body_html) body.body_html = task.body_html;
    if (task.meta_title) body.meta_title = task.meta_title;
    if (task.meta_keywords) body.meta_keywords = task.meta_keywords;
    if (task.meta_description) body.meta_description = task.meta_description;

    // SEO
    if (task.gen_seo) {
      const seo = generateSEO(task.title);
      if (!body.body_html) { body.body_html = seo.body_html; console.log(`${label} 📝 body_html 自动生成`); }
      if (!body.meta_title) { body.meta_title = seo.meta_title; console.log(`${label} 📝 meta_title 自动填充`); }
      if (!body.meta_keywords) { body.meta_keywords = seo.meta_keywords; }
      if (!body.meta_description) { body.meta_description = seo.meta_description; }
      console.log(`${label} 📝 SEO 完成`);
    }

    // 本地 PC 图片
    if (task.pc_image) {
      try {
        const r = await uploadLocalImage(task.pc_image);
        body.image = r.path;
        body.width = r.width;
        body.height = r.height;
        body.ratio = (r.width / r.height).toFixed(4);
        console.log(`${label} 📤 本地PC图上传: ${r.path}`);
      } catch (e) { console.error(`${label} ⚠️ 本地PC图上传失败:`, e.message); }
    }

    // 本地 H5 图片
    if (task.h5_image) {
      if (task.h5_image === task.pc_image && body.image) {
        body.image_h5 = body.image; body.width_h5 = body.width; body.height_h5 = body.height; body.ratio_h5 = body.ratio;
        console.log(`${label} ℹ️ H5复用PC图`);
      } else {
        try {
          const r = await uploadLocalImage(task.h5_image);
          body.image_h5 = r.path; body.width_h5 = r.width; body.height_h5 = r.height; body.ratio_h5 = (r.width / r.height).toFixed(4);
          console.log(`${label} 📤 本地H5图上传: ${r.path}`);
        } catch (e) { console.error(`${label} ⚠️ 本地H5图上传失败:`, e.message); }
      }
    }

    // AI 图 — gen_image=true 时自动 PC+H5 并发
    if (task.gen_image) {
      const pcW = task.pc_width || 1600, pcH = task.pc_height || 400, pcK = task.pc_kb || 100;
      const hW = task.h5_width || 800, hH = task.h5_height || 600, hK = task.h5_kb || 100;
      const ts = Date.now();
      const pcOut = path.join(TEMP_DIR, `batch_coll_${task.title.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g,'_').substring(0,20)}_pc_${ts}.webp`);
      const h5Out = path.join(TEMP_DIR, `batch_coll_${task.title.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g,'_').substring(0,20)}_h5_${ts}.webp`);
      const result = await generateBothAndUpload(task.title, { width: pcW, height: pcH, kb: pcK, out: pcOut }, { width: hW, height: hH, kb: hK, out: h5Out });
      if (result.pc) { body.image = result.pc.path; body.width = result.pc.width; body.height = result.pc.height; body.ratio = (result.pc.width / result.pc.height).toFixed(4); }
      else console.log(`${label} ℹ️ 跳过AI PC图`);
      if (result.h5) { body.image_h5 = result.h5.path; body.width_h5 = result.h5.width; body.height_h5 = result.h5.height; body.ratio_h5 = (result.h5.width / result.h5.height).toFixed(4); }
      else console.log(`${label} ℹ️ 跳过AI H5图`);
    }

    const r = await api.post('/api/skill/product-collection/create', body);
    if (r.code !== 200) {
      console.error(`${label} ❌ 创建失败:`, r.message);
      return { error: r.message };
    }
    collectionId = r.data.id;
    console.log(`${label} ✅ 创建成功 → ID: ${collectionId}`);
  }

  // ——— Action: update ———
  else if (task.action === 'update') {
    collectionId = task.collection_id;
    if (!collectionId) { console.log(`${label} ⚠️ 缺少 collection_id，跳过`); return { skipped: true, reason: '缺少 collection_id' }; }
    if (task.update_fields && Object.keys(task.update_fields).length > 0) {
      const infoR = await api.get(`/api/skill/product-collection/info?id=${collectionId}`);
      const current = infoR.code === 200 && infoR.data ? infoR.data : {};
      const fields = {
        id: collectionId,
        title: current.title || String(collectionId),
        type: current.type || 1,
        ...task.update_fields,
      };
      const r = await api.post('/api/skill/product-collection/update', fields);
      if (r.code !== 200) {
        console.error(`${label} ❌ 更新失败:`, r.message);
        return { error: r.message };
      }
      console.log(`${label} ✅ 专辑 ${collectionId} 更新成功`);
    } else {
      console.log(`${label} ℹ️ 专辑 ${collectionId} 无更新字段`);
    }
  }

  // ——— Action: add_only ———
  else if (task.action === 'add_only') {
    collectionId = task.collection_id;
    if (!collectionId) { console.log(`${label} ⚠️ 缺少 collection_id，跳过`); return { skipped: true, reason: '缺少 collection_id' }; }
    console.log(`${label} ℹ️ 专辑 ${collectionId}`);
  }

  else {
    console.log(`${label} ⚠️ 未知 action: ${task.action}，跳过`);
    return { skipped: true, reason: `未知 action: ${task.action}` };
  }

  // ——— 添加商品（所有 action 共用） ———
  let productIds = [];
  if (task.product_ids && task.product_ids.length > 0) {
    productIds = [...task.product_ids];
    console.log(`${label} 📦 直接指定 ${productIds.length} 个商品`);
  }
  if (task.search && Object.keys(task.search).length > 0) {
    console.log(`${label} 🔍 搜索商品...`, task.search);
    try {
      const searched = await searchProducts(task.search);
      console.log(`${label} 📦 搜索到 ${searched.length} 个商品（去重后）`);
      // 合并直接 ID 和搜索 ID，去重
      const merged = new Set(productIds);
      searched.forEach(id => merged.add(id));
      productIds = [...merged];
    } catch (e) {
      console.error(`${label} ⚠️ 搜索失败:`, e.message);
      if (productIds.length === 0) {
        console.log(`${label} ℹ️ 搜索失败且无直接 ID，跳过添加`);
      } else {
        console.log(`${label} ℹ️ 搜索失败，仅用直接指定的 ${productIds.length} 个商品`);
      }
    }
  }
  if (productIds.length === 0 && (!task.search || Object.keys(task.search).length === 0)) {
    console.log(`${label} ℹ️ 无商品条件，跳过添加`);
  }

  if (productIds.length > 0) {
    const batchSize = task.products_per_batch || 200;
    const added = await addProducts(collectionId, productIds, batchSize);
    console.log(`${label} ✅ 已添加 ${added} 个商品到专辑 ${collectionId}`);
  }

  return { collection_id: collectionId, products_added: productIds.length };
}

// ============================================================
// 主流程
// ============================================================
async function main() {
  let raw = '';
  const fileFlagIdx = process.argv.findIndex(a => a === '--file' || a === '-f');
  if (fileFlagIdx >= 0 && process.argv[fileFlagIdx + 1]) {
    raw = fs.readFileSync(process.argv[fileFlagIdx + 1], 'utf8');
  } else if (process.argv.length > 2) {
    const lastArg = process.argv[process.argv.length - 1];
    if (lastArg.endsWith('.json') && !lastArg.startsWith('--') && !lastArg.startsWith('-')) {
      try { raw = fs.readFileSync(lastArg, 'utf8'); } catch (e) {
        throw new Error(`无法读取文件: ${lastArg} (${e.message})`);
      }
    } else {
      throw new Error('用法: node batch-collection.js --file <tasks.json>  或  node batch-collection.js < tasks.json');
    }
  } else {
    const chunks = [];
    process.stdin.setEncoding('utf8');
    for await (const chunk of process.stdin) chunks.push(chunk);
    raw = chunks.join('');
    if (!raw.trim()) throw new Error('stdin 无输入。用法: node batch-collection.js < tasks.json  或  --file tasks.json');
  }

  const tasks = JSON.parse(raw);
  if (!Array.isArray(tasks)) throw new Error('tasks.json 必须是数组');

  const MAX_CONCURRENCY = 5;
  console.log(`📋 共 ${tasks.length} 个任务 (最大并发: ${MAX_CONCURRENCY})\n`);

  // 并发池：最多 MAX_CONCURRENCY 个任务同时执行
  const results = new Array(tasks.length);
  let nextIdx = 0;

  async function runNext() {
    while (nextIdx < tasks.length) {
      const idx = nextIdx++;
      const r = await executeTask(tasks[idx], idx + 1);
      results[idx] = r;
    }
  }

  const workers = [];
  const workerCount = Math.min(MAX_CONCURRENCY, tasks.length);
  for (let w = 0; w < workerCount; w++) {
    workers.push(runNext());
  }
  await Promise.all(workers);

  console.log('\n' + '='.repeat(50));
  const succeeded = results.filter(r => !r.error && !r.skipped).length;
  const errors = results.filter(r => r.error).length;
  const skipped = results.filter(r => r.skipped).length;
  const totalProducts = results.reduce((s, r) => s + (r.products_added || 0), 0);
  console.log(`📊 汇总: ${succeeded} 成功 / ${errors} 失败 / ${skipped} 跳过 | 共添加 ${totalProducts} 个商品`);

  console.log('\n📋 RESULT_JSON:');
  console.log(JSON.stringify(results));
}

main().catch(e => { console.error(JSON.stringify({ code: -1, message: e.message })); process.exit(1); });
