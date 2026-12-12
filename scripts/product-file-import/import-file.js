#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — import-file.js（Phase 2 执行：创建商品）
 *
 * 用法:
 *   node scripts/product-file-import/import-file.js temp/_products.ndjson
 *        [--dry-run] [--validate] [--pilot=N] [--resume-failed] [--chunk-size=500]
 *        [--max=N] [--skip=N] [--use-network-images] [--img-concurrency=N]
 *        [--import-concurrency=N] [--upload-concurrency=N] [--rate-limit=N/s] [--max-consec-fail=5] [--confirm-file=temp/_confirm.json]
 *        [--image-root=<本地图片根目录>] [--progress=temp/_progress.json]
 *
 * 行为:
 *   - v1 仅创建（POST /api/skill/product/create），不做更新
 *   - 图片去重缓存（同源只传一次）+ 总量预估；主图失败=商品失败，非主图失败=警告继续
 *   - 分批导入（默认 500/批），进度按商品状态落盘，断点续传只处理未完成项
 *   - 创建请求不自动重试；网络结果未知先回读核对，防止重复商品；连续失败熔断暂停（默认 5 个）
 *   - 失败存档 temp/failed/pfi-<ts>/<id>.json（含请求体与响应）
 *   - --resume-failed 仅重导失败项（幂等：已成功/已跳过不重复处理）
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const SKILL_DIR = path.resolve(__dirname, '..', '..');
const api = require(path.join(SKILL_DIR, 'scripts/base/api-client'));
const imgCheck = require(path.join(__dirname, 'image-check.js'));
const TEMP_DIR = require('../base/runtime-context').tempPath('pfi');
const FAIL_DIR = require('../base/runtime-context').tempPath('failed');

function parseArgs(argv) {
  const args = {
    dryRun: false, validate: false, pilot: null, resumeFailed: false,
    chunkSize: 500, max: null, skip: 0, useNetworkImages: false,
    imgConcurrency: 10, uploadConcurrency: 5, importConcurrency: 5, rateLimit: null,
    maxConsecFail: 5, imageRoot: null, progress: null, config: null, skipMustfix: null, confirmFile: null,
  };
  const pos = [];
  for (const a of argv) {
    if (a === '--dry-run') args.dryRun = true;
    else if (a === '--validate') args.validate = true;
    else if (a === '--resume-failed') args.resumeFailed = true;
    else if (a === '--use-network-images') args.useNetworkImages = true;
    else if (a.startsWith('--pilot=')) args.pilot = parseInt(a.slice('--pilot='.length), 10) || null;
    else if (a.startsWith('--chunk-size=')) args.chunkSize = parseInt(a.slice('--chunk-size='.length), 10) || 500;
    else if (a.startsWith('--max=')) args.max = parseInt(a.slice('--max='.length), 10) || null;
    else if (a.startsWith('--skip=')) args.skip = parseInt(a.slice('--skip='.length), 10) || 0;
    else if (a.startsWith('--img-concurrency=')) { const v = parseInt(a.slice('--img-concurrency='.length), 10); args.imgConcurrency = isNaN(v) ? 10 : v; }
    else if (a.startsWith('--upload-concurrency=')) { const v = parseInt(a.slice('--upload-concurrency='.length), 10); args.uploadConcurrency = isNaN(v) ? 5 : v; }
    else if (a.startsWith('--import-concurrency=')) { const v = parseInt(a.slice('--import-concurrency='.length), 10); args.importConcurrency = isNaN(v) ? 5 : v; }
    else if (a.startsWith('--rate-limit=')) args.rateLimit = parseInt(a.slice('--rate-limit='.length), 10) || null;
    else if (a.startsWith('--max-consec-fail=')) args.maxConsecFail = parseInt(a.slice('--max-consec-fail='.length), 10) || 5;
    else if (a.startsWith('--image-root=')) args.imageRoot = a.slice('--image-root='.length);
    else if (a.startsWith('--progress=')) args.progress = a.slice('--progress='.length);
    else if (a.startsWith('--config=')) args.config = a.slice('--config='.length);
    else if (a.startsWith('--skip-mustfix=')) args.skipMustfix = a.slice('--skip-mustfix='.length);
    else if (a.startsWith('--confirm-file=')) args.confirmFile = a.slice('--confirm-file='.length);
    else pos.push(a);
  }
  args.file = pos[0];
  for (const key of ['chunkSize', 'imgConcurrency', 'uploadConcurrency', 'importConcurrency']) {
    if (!Number.isInteger(args[key]) || args[key] < 1) throw new Error(key + ' 必须为正整数');
  }
  return args;
}

function loadJSON(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return fallback; }
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

// 并发参数钳制：按 min/max 边界修正并提示
function clampConcurrency(v, name, min, max) {
  if (v === undefined || v === null || isNaN(v)) return min;
  if (v < min) { console.warn('参数 ' + name + '=' + v + ' 小于下限 ' + min + '，已修正为 ' + min); return min; }
  if (v > max) { console.warn('参数 ' + name + '=' + v + ' 超过上限 ' + max + '，已修正为 ' + max); return max; }
  return Math.floor(v);
}

// ═══════════════════════════════════════════════════════
// 图片上传（去重缓存；URL 走方式二 img_url 直传）
// ═══════════════════════════════════════════════════════

function extOf(src) {
  const m = /\.([A-Za-z0-9]+)(\?|$)/.exec(src);
  return m ? m[1].toLowerCase() : 'jpg';
}

// 全局上传信号量：所有商品的图片上传统一封顶，避免 商品并发×图片并发 失控；连续失败自动降并发
const uploadGate = { baseLimit: 5, limit: 5, active: 0, queue: [], consecFails: 0 };
function acquireUpload() {
  return new Promise((res) => {
    if (uploadGate.active < uploadGate.limit) { uploadGate.active++; res(); }
    else uploadGate.queue.push(res);
  });
}
function releaseUpload() {
  uploadGate.active--;
  const next = uploadGate.queue.shift();
  if (next) next();
}
function noteUploadResult(ok) {
  if (ok) { uploadGate.consecFails = 0; uploadGate.limit = uploadGate.baseLimit; }
  else {
    uploadGate.consecFails++;
    if (uploadGate.consecFails >= 3) uploadGate.limit = Math.max(1, Math.ceil(uploadGate.baseLimit / 2));
  }
}

const inflightImgs = {};

async function uploadImage(api, imgCache, src, config, rateGuard) {
  const hash = require('crypto').createHash('md5').update(src).digest('hex');
  if (imgCache[hash]) return { ok: true, path: imgCache[hash], cached: true };
  // 并发去重：同一图片在途上传时复用同一 Promise，避免并发重复上传
  if (inflightImgs[hash]) return inflightImgs[hash];
  inflightImgs[hash] = (async () => {
    try {
      let buffer = null;
      let name = 'p_' + hash.slice(0, 12) + '.' + extOf(src);
      let body = null;
      if (looksLikeURL(src)) {
        // v6.95：URL 图片一律方式二（img_url 直传，服务器下载并存储）；禁止先下载到本地再 base64 上传
        body = { img_url: src, group_type: 'product' };
      } else {
        buffer = fs.readFileSync(src);
        // 按文件内容（魔数）验证图片格式，而非文件后缀（仅本地文件预检；URL 由服务器校验）
        const imgType = imgCheck.detectImageType(buffer);
        if (!imgType) {
          return { ok: false, error: '图片内容不是有效图片格式（jpg/jpeg/gif/png/webp，按内容验证）: ' + src };
        }
        name = 'p_' + hash.slice(0, 12) + '.' + imgType;
        if (config && config.imageMaxSize && buffer.length > config.imageMaxSize) {
          return { ok: false, error: '图片超过店铺大小限制 ' + Math.round(config.imageMaxSize / 1024) + 'KB: ' + src };
        }
        if (config && config.imageAllowTypes && Array.isArray(config.imageAllowTypes) && !config.imageAllowTypes.includes(extOf(src))) {
          return { ok: false, error: '图片类型不支持: ' + extOf(src) + '（允许: ' + config.imageAllowTypes.join(',') + '）' };
        }
        body = { image_base64encode: buffer.toString('base64'), image_name: name, group_type: 'product' };
      }
      let resp = null;
      let upErr = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        if (rateGuard) await rateGuard();
        await acquireUpload();
        try {
          resp = await api.post('/api/skill/base-image/upload', body);
          noteUploadResult(resp && resp.code === 200);
          break;
        } catch (e) {
          upErr = e;
          noteUploadResult(false);
          if (attempt < 3) await sleep(1000 * attempt);
        } finally {
          releaseUpload();
        }
      }
      if (!resp || resp.code !== 200) {
        return { ok: false, error: '图片上传失败: ' + ((resp && resp.message) || (upErr && upErr.message) || '未知错误') };
      }
      imgCache[hash] = resp.data.path;
      return { ok: true, path: resp.data.path, width: resp.data.width, height: resp.data.height, ratio: resp.data.ratio };
    } catch (e) {
      return { ok: false, error: e.message };
    } finally {
      delete inflightImgs[hash];
    }
  })();
  return inflightImgs[hash];
}

function looksLikeURL(s) {
  return /^https?:\/\//i.test(String(s));
}

function looksLikeInternalPath(s) {
  return /^\//.test(String(s));
}

function resolveLocal(src, imageRoot) {
  if (fs.existsSync(src)) return src;
  if (imageRoot) {
    const p = path.resolve(imageRoot, src);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

// ═══════════════════════════════════════════════════════
// 构建创建请求体
// ═══════════════════════════════════════════════════════

// 请求体严格对齐 product-create API（经真实店铺验证）：
//  - product 必带 inventory_police/inventory_police_type/variant_need_image
//  - images 带 width/height/ratio；variants 价格/重量用字符串
//  - mergeimages/videos/productattr_info 数组必须存在（缺失会触发服务端 PHP 异常）
function buildCreateBody(rec, imagePaths) {
  const variants = (rec.variants || []).map((v, vi) => {
    const out = {
      price: String(v.price !== undefined && v.price !== '' ? v.price : 0),
      qty: (v.qty !== undefined && v.qty !== '' && v.qty !== null) ? Number(v.qty) : 0,
      weight: String(v.weight !== undefined && v.weight !== '' ? v.weight : 0),
      weight_unit: v.weight_unit || 'g',
      sku: v.sku || '', // SKU 生成统一由 apply-rules 按确认模式处理；确认「不生成」时留空，执行器不再兜底填充
    };
    if (parseFloat(v.compare_at_price) > 0) out.compare_at_price = String(v.compare_at_price);
    if (parseFloat(v.cost_price) > 0) out.cost_price = String(v.cost_price);
    if (v.barcode) out.barcode = v.barcode;
    if (v.note) out.note = v.note;
    if (v.option1) out.option1 = v.option1;
    if (v.option2) out.option2 = v.option2;
    if (v.option3) out.option3 = v.option3;
    if (v.image && imagePaths[v.image]) out.image = imagePaths[v.image];
    return out;
  });
  // 只保留已成功解析/上传的图片（非主图失败等不进入请求体，避免回退填入原始无效 URL）
  const images = (rec.images || []).map((im, i) => {
    const src = imagePaths[im.src];
    if (!src) return null;
    return { src, position: im.position || i + 1, alt: im.alt || '', width: 800, height: 800, ratio: '1.00' };
  }).filter(Boolean);
  const isMulti = rec.options && rec.options.length > 0 || variants.length > 1;
  const product = {
    title: rec.title, body_html: rec.body_html || '', type: isMulti ? 2 : 1,
    status: rec.status ? Number(rec.status) : 1, handle: rec.handle || '', spu: rec.spu || '',
    vendor: rec.vendor || '', inventory_police: 1, inventory_police_type: 1, variant_need_image: 2,
  };
  for (const k of ['sub_title', 'meta_title', 'meta_keywords', 'meta_description', 'virtual_sales_count']) {
    if (rec[k] !== undefined && rec[k] !== '' && rec[k] !== null) product[k] = rec[k];
  }
  const body = { product, images, variants };
  if (rec.options && rec.options.length) body.options = rec.options;
  body.tags = (rec.tags || []).map((t) => ({ title: String(t), id: '' }));
  body.videos = [];
  body.productattr_info = [];
  body.merge_images = [];
  if (rec.collection_ids && rec.collection_ids.length) body.collection_ids = rec.collection_ids;
  return body;
}

// ═══════════════════════════════════════════════════════
// 并发池
// ═══════════════════════════════════════════════════════

async function concurrentMap(items, concurrency, fn) {
  const results = new Array(items.length);
  let running = 0;
  let next = 0;
  return new Promise((resolve) => {
    function pump() {
      while (running < concurrency && next < items.length) {
        const i = next++;
        running++;
        fn(items[i], i).then((r) => { results[i] = r; }).catch((e) => { results[i] = { __error: e }; })
          .then(() => { running--; pump(); });
      }
      if (running === 0 && next >= items.length) resolve(results);
    }
    pump();
  });
}

// ═══════════════════════════════════════════════════════
// 主流程
// ═══════════════════════════════════════════════════════

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file) {
    console.error('用法: node scripts/product-file-import/import-file.js temp/_products.ndjson [--dry-run] [--validate] [--pilot=N] [--resume-failed] [--chunk-size=500] [--max=N] [--skip=N] [--use-network-images] [--img-concurrency=N] [--upload-concurrency=N] [--import-concurrency=N] [--rate-limit=N/s] [--image-root=<dir>] [--progress=temp/_progress.json] [--confirm-file=temp/_confirm.json]');
    process.exit(1);
  }
  const src = path.resolve(args.file);
  if (!fs.existsSync(src)) { console.error('文件不存在: ' + src); process.exit(1); }
  args.importConcurrency = clampConcurrency(args.importConcurrency, '--import-concurrency', 1, 20);
  args.imgConcurrency = clampConcurrency(args.imgConcurrency, '--img-concurrency', 5, 20);
  args.uploadConcurrency = clampConcurrency(args.uploadConcurrency, '--upload-concurrency', 1, 10);
  uploadGate.baseLimit = args.uploadConcurrency; uploadGate.limit = args.uploadConcurrency;

  // ⛔ 二段式确认门禁：真实导入必须提供与审查报告哈希匹配的确认文件（dry-run/validate 不受限）
  if (!args.dryRun && !args.validate) {
    if (!args.confirmFile) {
      console.error('❌ 未提供确认文件（--confirm-file）。商品导入为二段式：必须先完成 Phase 1 审查、向用户展示报告并获得明确确认，再用 make-confirm.js 生成确认文件后导入。');
      process.exit(4);
    }
    const cf = loadJSON(args.confirmFile, null);
    if (!cf || !cf.reportFile || !cf.reportHash) {
      console.error('❌ 确认文件无效（缺少 reportFile/reportHash），请用 make-confirm.js 重新生成。');
      process.exit(4);
    }
    const rp = path.resolve(cf.reportFile);
    if (!fs.existsSync(rp)) { console.error('❌ 确认文件引用的审查报告不存在: ' + rp); process.exit(4); }
    const h = require('crypto').createHash('sha256').update(fs.readFileSync(rp, 'utf8')).digest('hex');
    if (h !== cf.reportHash) { console.error('❌ 确认文件与当前审查报告不匹配（数据可能已变更），请重新审查并重新确认。'); process.exit(4); }
  }
  args.maxConsecFail = Math.max(1, args.maxConsecFail);
  const config = args.config ? loadJSON(args.config, {}) : {};
  const progressPath = args.progress ? path.resolve(args.progress) : require('../base/runtime-context').tempPath('_progress.json');
  fs.mkdirSync(TEMP_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(progressPath), { recursive: true });

  const progress = loadJSON(progressPath, { products: {}, summary: { success: 0, fail: 0, skip: 0 } });
  if (!args.dryRun && !args.validate && Object.values(progress.products).some(p => ['processing', 'uncertain'].includes(p.status))) {
    throw new Error('存在结果未知的创建请求；先按 SKU/handle 回读核对并修正进度，禁止自动重导');
  }
  const imgCache = loadJSON(path.join(TEMP_DIR, '_img_cache.json'), {});
  const createdProducts = [];
  const startTs = Date.now();

  // 指纹：识别商品内容是否变化（改了映射后旧 success 不应被跳过）
  function fpOf(rec) {
    const c = require('crypto');
    const v = (rec.variants || []).map((x) => [x.price, x.qty, x.sku, x.option1, x.option2, x.option3]);
    return c.createHash('md5').update(JSON.stringify([rec.title, v])).digest('hex');
  }

  // --skip-mustfix 门禁：跳过带「必须修复」问题的商品（铁律 9）
  const mustFixIds = new Set();
  if (args.skipMustfix) {
    const rlM = readline.createInterface({ input: fs.createReadStream(path.resolve(args.skipMustfix), { encoding: 'utf8' }), crlfDelay: Infinity });
    await new Promise((resM, rejM) => {
      rlM.on('line', (l) => {
        if (!l.trim()) return;
        try {
          const j = JSON.parse(l);
          if (j.severity === '必须修复' && j._id) mustFixIds.add(String(j._id));
        } catch (_) { /* 跳过坏行 */ }
      });
      rlM.on('close', resM);
      rlM.on('error', rejM);
    });
  }

  const pilotN = args.pilot !== null ? args.pilot : null;
  const limit = args.max !== null ? args.max : (pilotN !== null ? pilotN : null);

  // 第一遍：流式统计商品总数（低内存），用于容量预估
  let totalProducts = 0;
  {
    const rlC = readline.createInterface({ input: fs.createReadStream(src, { encoding: 'utf8' }), crlfDelay: Infinity });
    await new Promise((resC, rejC) => {
      rlC.on('line', (l) => {
        if (!l.trim()) return;
        try { const r = JSON.parse(l); if (r.type && r.type !== 'product') return; totalProducts++; } catch (_) { /* 跳过坏行 */ }
      });
      rlC.on('close', resC);
      rlC.on('error', rejC);
    });
  }
  const total = limit !== null ? Math.min(limit, Math.max(0, totalProducts - args.skip)) : Math.max(0, totalProducts - args.skip);
  const stats = { success: 0, fail: 0, skip: 0, total: 0 };
  let rangeCount = 0;
  let skipN = 0;
  let mustFixSkipped = 0;
  let consecFail = 0;
  const rateState = { windowStart: Date.now(), count: 0 };

  // 每秒请求数限速：共享于商品创建与图片上传等全部 API 调用，并发任务间防突发
  const rateGuard = async () => {
    if (!args.rateLimit) return;
    const now = Date.now();
    if (now - rateState.windowStart >= 1000) { rateState.windowStart = now; rateState.count = 0; }
    if (rateState.count >= args.rateLimit) {
      const wait = 1000 - (now - rateState.windowStart) + 5;
      await sleep(wait);
      rateState.windowStart = Date.now();
      rateState.count = 0;
    }
    rateState.count++;
  };
  const processOne = async (rec) => {
    const id = String(rec._id);
    stats.total++;
    progress.products[id] = { status: 'processing', title: rec.title };
    if (!args.dryRun && !args.validate) require('../base/runtime-context').atomicWriteJson(progressPath, progress);
    try {
      // 1) 图片处理（商品内图片并发上传，池大小 = min(img-concurrency, 图片数)）
      const imagePaths = {};
      const warns = [];
      const imgs = rec.images || [];
      let mainImgError = null;
      const imgConc = Math.max(1, Math.min(args.imgConcurrency, imgs.length || 1));
      const processImage = async (im) => {
        const raw = im.src;
        if (args.dryRun || args.validate) {
          if (raw && !looksLikeURL(raw) && !looksLikeInternalPath(raw) && !resolveLocal(raw, args.imageRoot)) {
            return { raw, warn: '图片文件不存在（dry-run）: ' + raw, direct: true };
          }
          return { raw, key: raw, direct: true };
        }
        let key = raw;
        if (looksLikeInternalPath(raw) || looksLikeURL(raw)) {
          key = raw;
        } else {
          const local = resolveLocal(raw, args.imageRoot);
          if (local) key = local;
          else return { raw, error: '图片文件不存在: ' + raw };
        }
        if (looksLikeInternalPath(key)) return { raw, key, direct: true };
        if (args.useNetworkImages && looksLikeURL(key)) return { raw, key, direct: true };
        const up = await uploadImage(api, imgCache, key, config, rateGuard);
        if (!up.ok) return { raw, error: up.error };
        return { raw, key: up.path };
      };
      const imgResults = imgs.length ? await concurrentMap(imgs, imgConc, processImage) : [];
      for (const r of imgResults) {
        if (r.warn) warns.push(r.warn);
        if (r.error) {
          if (r.raw === imgs[0].src) mainImgError = r.error;
          else warns.push(r.error);
          continue;
        }
        imagePaths[r.raw] = r.key;
      }
      if (imgs.length > 0 && !imagePaths[imgs[0].src]) {
        return { status: 'fail', message: '主图处理失败: ' + (mainImgError || '图片缺失'), warns };
      }

      // 2) 构建并调用创建 API
      const body = buildCreateBody(rec, imagePaths);
      if (args.dryRun || args.validate) {
        if (!body.product.title) return { status: 'fail', message: '缺少标题（本地校验）' };
        if (!body.images || body.images.length === 0) return { status: 'fail', message: '缺少图片（本地校验）' };
        if (!body.variants || body.variants.length === 0 || body.variants.some((v) => v.price === undefined)) {
          return { status: 'fail', message: '缺少变体或价格（本地校验）' };
        }
        return { status: 'dryrun-ok', body };
      }

      let resp = null;
      await rateGuard();
      try {
        resp = await api.post('/api/skill/product/create', body);
      } catch (e) {
        return { status: 'uncertain', message: '创建未获成功回执，先回读核对，不自动重试: ' + e.message, warns };
      }
      if (!resp || resp.code !== 200) {
        return { status: 'fail', message: (resp && resp.message) || '创建失败', _raw: resp, warns };
      }
      return { status: 'success', productId: resp.data && resp.data.product_id, warns };
    } catch (e) {
      return { status: 'fail', message: e.message };
    }
  };

  const failDir = path.join(FAIL_DIR, 'pfi-' + startTs);
  const estSeconds = Math.max(10, Math.round((total * 5) / Math.max(1, args.importConcurrency)));
  console.log('预计处理 ' + total + ' 个商品（图片约 ' + total * 5 + ' 张粗估），按并发 ' + args.importConcurrency + ' 估算约 ' + Math.round(estSeconds / 60) + ' 分钟');

  const batch = [];
  const flushBatch = async () => {
    if (batch.length === 0) return;
    const cur = batch.splice(0, batch.length);
    const results = await concurrentMap(cur, args.importConcurrency, processOne);
    for (let k = 0; k < cur.length; k++) {
      const rec = cur[k];
      const id = String(rec._id);
      const r = results[k];
      const status = r.status === 'success' || r.status === 'dryrun-ok' ? 'success' : 'fail';
      if (status === 'success') {
        stats.success++;
        progress.products[id] = { status: 'success', productId: r.productId || null, title: rec.title, fp: fpOf(rec), warns: r.warns || [] };
        createdProducts.push({ _id: id, product_id: r.productId || null, title: rec.title, created_at: new Date().toISOString(), session: startTs, warns: r.warns || [] });
      } else {
        stats.fail++;
        consecFail++;
        progress.products[id] = { status: r.status === 'uncertain' ? 'uncertain' : 'fail', error: r.message, title: rec.title, fp: fpOf(rec), warns: r.warns || [] };
        if (!args.dryRun && !args.validate) {
          fs.mkdirSync(failDir, { recursive: true });
          fs.writeFileSync(path.join(failDir, require('../base/runtime-context').safeSegment(id) + '.json'), JSON.stringify({ id, title: rec.title, error: r.message, _raw: r._raw || null, warns: r.warns || [] }, null, 2), 'utf8');
        }
      }
    }
    if (!args.dryRun && !args.validate) {
      fs.writeFileSync(progressPath, JSON.stringify(progress, null, 2), 'utf8');
      fs.writeFileSync(path.join(TEMP_DIR, '_img_cache.json'), JSON.stringify(imgCache, null, 2), 'utf8');
    }
    console.log('批次 ' + Math.max(1, Math.ceil(rangeCount / args.chunkSize)) + ' 完成：' + Math.min(rangeCount, total) + '/' + total + '（成功 ' + stats.success + ' / 失败 ' + stats.fail + '）');
    if (consecFail >= args.maxConsecFail) {
      if (!args.dryRun && !args.validate) {
        fs.writeFileSync(progressPath, JSON.stringify(progress, null, 2), 'utf8');
        fs.writeFileSync(path.join(TEMP_DIR, '_img_cache.json'), JSON.stringify(imgCache, null, 2), 'utf8');
      }
      console.log('连续失败达到 ' + args.maxConsecFail + ' 个，已暂停。可修复数据后运行 --resume-failed 继续。');
      process.exit(3);
    }
    consecFail = 0;
  };

  // 流式分块处理：按行读取，满 chunk-size 即批处理，不整文件载入内存
  const rlS = readline.createInterface({ input: fs.createReadStream(src, { encoding: 'utf8' }), crlfDelay: Infinity });
  for await (const l of rlS) {
      if (!l.trim()) continue;
      let rec;
      try { rec = JSON.parse(l); } catch (_) { throw new Error('商品 NDJSON 含无效 JSON 行'); }
      if (rec.type && rec.type !== 'product') continue;
      if (skipN < args.skip) { skipN++; continue; }
      rangeCount++;
      if (limit !== null && rangeCount > limit) break;
      const id = String(rec._id);
      const st = progress.products[id];
      const fp = fpOf(rec);
      const alreadyDone = args.resumeFailed ? !(st && st.status === 'fail') : (st && st.status === 'success' && st.fp === fp);
      if (alreadyDone) continue;
      if (mustFixIds.has(id)) {
        mustFixSkipped++;
        progress.products[id] = { status: 'skip', reason: 'mustfix', title: rec.title };
        stats.skip++;
        continue;
      }
      batch.push(rec);
      if (batch.length >= args.chunkSize) await flushBatch();
  }
  await flushBatch();

  if (!args.dryRun && !args.validate) {
    progress.summary = { success: stats.success, fail: stats.fail, skip: stats.skip, total: stats.total, skippedByMustFix: mustFixSkipped };
    fs.writeFileSync(progressPath, JSON.stringify(progress, null, 2), 'utf8');
    fs.writeFileSync(path.join(TEMP_DIR, '_img_cache.json'), JSON.stringify(imgCache, null, 2), 'utf8');
    // 记录本次运行创建的商品（供测试商品清理：最终店铺与表格一致）
    const cpPath = require('../base/runtime-context').tempPath('_created_products.json');
    const existing = loadJSON(cpPath, { products: [] });
    for (const cp of createdProducts) {
      if (cp.product_id && !existing.products.some((x) => x.product_id === cp.product_id)) existing.products.push(cp);
    }
    fs.writeFileSync(cpPath, JSON.stringify(existing, null, 2), 'utf8');
  }

  const secs = Math.round((Date.now() - startTs) / 1000);
  console.log(JSON.stringify({
    ok: stats.fail === 0,
    mode: args.dryRun || args.validate ? 'dry-run' : 'import',
    total: stats.total,
    success: stats.success,
    fail: stats.fail,
    skip: stats.skip,
    skippedByMustFix: mustFixSkipped,
    seconds: secs,
    progress: progressPath,
    failedDir: stats.fail && !args.dryRun && !args.validate ? failDir : null,
  }, null, 2));
  if (stats.fail) process.exitCode = 2;
}

main().catch((e) => { console.error('导入失败: ' + e.message); process.exit(1); });
