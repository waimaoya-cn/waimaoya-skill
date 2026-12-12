require('../base/legacy-compat').importLegacyEnvironment();
/**
 * 评论 CSV 导入 — 批量创建评论
 *
 * 格式: 2 行表头（中文第1行 + 英文第2行），数据从第 3 行开始。
 * 每行 = 一条评论。product_id 和 product_handle 至少有一列有值。
 * images 列是逗号分隔的多个 URL，上传走方式二（img_url 直传）。
 *
 * 用法:
 *   node scripts/review-csv-import/import.js <CSV文件> [选项]
 *
 * 选项:
 *   --max=N                    只导入前 N 条（默认全量）
 *   --skip=N                   跳过前 N 条
 *   --dry-run                  只构建 JSON，不实际调用 API
 *   --use-network-images        不上传图片，直接用 CSV 中的原始 URL
 *   --img-concurrency=N        图片上传并发数（默认 5）
 *   --img-retries=N            图片下载失败最大重试次数（默认 3）
 *   --import-concurrency=N     评论导入并发数（默认 3）
 *   --skip-validation          跳过数据校验
 *   WAI_MAO_YA_SESSION=xxx         指定会话
 */

const fs = require('fs');
const path = require('path');

const SKILL_DIR = path.join(__dirname, '..', '..');
const FAIL_DIR = require('../base/runtime-context').tempPath('failed');
const TEMP_DIR = require('../base/runtime-context').getTempRoot();
const api = require('../base/api-client');
const { parseCSV, COLUMNS, validate } = require('./detect');

// handle → product_id 缓存
const handleIdCache = new Map();
async function resolveProductId(handle) {
  if (!handle) return '';
  if (handleIdCache.has(handle)) return handleIdCache.get(handle);
  const seen = new Set();
  for (let pageNum = 1; pageNum <= 100000; pageNum++) {
    // Official list has no handle filter: page through and require an exact match.
    const r = await api.get('/api/skill/product/list?pageNum=' + pageNum + '&pageSize=100');
    if (r.code !== 200 || !Array.isArray(r.data?.list)) throw new Error('商品列表读取失败');
    const list = r.data.list;
    if (list.length > 0) {
      const matched = list.find(p => p.handle === handle);
      if (matched) { const id=String(matched.id || ''); handleIdCache.set(handle,id); return id; }
    }
    const before=seen.size; for (const p of list) seen.add(String(p.id));
    if (!list.length || (r.data.total != null && seen.size >= Number(r.data.total))) break;
    if (seen.size===before) throw new Error('商品分页无进展，拒绝猜测评论关联商品');
  }
  handleIdCache.set(handle, '');
  return '';
}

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

function saveFailure(title, reviewBody, response, error) {
  fs.mkdirSync(FAIL_DIR, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const safe = (title || 'unknown').replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 40);
  const file = path.join(FAIL_DIR, `review_${safe}_${ts}.json`);
  fs.writeFileSync(file, JSON.stringify({ title, timestamp: new Date().toISOString(), requestBody: reviewBody, apiResponse: { code: response?.code, message: response?.message, _raw: response?._raw || '' }, error: error || '' }, null, 2));
  return file;
}

function getField(row, idx) {
  return (idx !== undefined && idx < row.length) ? (row[idx] || '').trim() : '';
}

async function uploadImages(imageUrls, imgConcurrency = 5, imgRetries = 3) {
  if (!imageUrls || imageUrls.length === 0) return [];

  const results = await concurrentMap(imageUrls, imgConcurrency, async (url) => {
    let lastErr;
    for (let attempt = 0; attempt <= imgRetries; attempt++) {
      try {
        // v6.95：URL 图片一律方式二（img_url 直传，禁止先下载再 base64 上传）
        const r = await api.post('/api/skill/base-image/upload', {
          img_url: url,
          group_type: 'product'
        });
        if (r.code === 200) {
          return {
            src: r.data.path,
            width: r.data.width || 800,
            height: r.data.height || 800,
            ratio: r.data.ratio || 1.0,
            _orig: url
          };
        }
        lastErr = new Error(r.message || `Upload failed code=${r.code}`);
      } catch (e) { lastErr = e; if (e.retryable === false) break; }
      if (attempt < imgRetries) await sleep(Math.pow(2, attempt) * 1000);
    }
    console.error(`  ⚠️ 图片上传失败: ${url} — ${lastErr.message}`);
    return null;
  });

  return results.filter(r => r && !r.__error);
}

// ═══════════════ 解析评论行 ═══════════════

function parseReviewRows(rows) {
  const reviews = [];
  for (let i = 2; i < rows.length; i++) {
    const row = rows[i];
    const productId = getField(row, 0);
    const productHandle = getField(row, 1);
    if (!productId && !productHandle) continue;

    const imagesRaw = getField(row, 12);
    const images = imagesRaw && imagesRaw !== '0'
      ? imagesRaw.split(',').map(s => s.trim()).filter(s => s && s !== '0')
      : [];

    // 处理日期格式：2026-5-21 10:30 → 2026-05-21 10:30:00
    function normalizeDate(str) {
      if (!str || str === '0') return '';
      // 补齐前导零和秒数
      let result = str.trim();
      if (/^\d{4}-\d{1,2}-\d{1,2}\s+\d{1,2}:\d{1,2}$/.test(result)) {
        result = result.replace(/(\d{4})-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{1,2})/,
          (_, y, m, d, h, mi) =>
            `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')} ${h.padStart(2,'0')}:${mi.padStart(2,'0')}:00`
        );
      } else if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(result)) {
        result = result.replace(/(\d{4})-(\d{1,2})-(\d{1,2})/,
          (_, y, m, d) =>
            `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')} 00:00:00`
        );
      }
      return result;
    }

    const review = {
      product_id: productId || '',
      product_handle: productHandle || '',
      status: getField(row, 2) || '1',
      review_content: getField(row, 3),
      star: parseInt(getField(row, 4)) || 4,
      person_name: getField(row, 5),
      email: getField(row, 6),
      likes_count: parseInt(getField(row, 7)) || 0,
      reviewed_at: normalizeDate(getField(row, 8)),
      reply_content: getField(row, 9),
      replyed_at: normalizeDate(getField(row, 10)),
      language_code: getField(row, 11),
      images,
      _row: i + 1,
    };

    reviews.push(review);
  }
  return reviews;
}

// ═══════════════ 构建 API body ═══════════════

function buildReviewBody(review, uploadedImages) {
  const body = {
    product_id: review.product_id,
    review_content: review.review_content,
    star: review.star,
    person_name: review.person_name,
  };
  if (!review.product_id && review.product_handle) body.product_handle = review.product_handle;

  if (review.status) body.status = parseInt(review.status);
  if (review.email) body.email = review.email;
  if (review.likes_count > 0) body.likes_count = review.likes_count;
  if (review.reviewed_at) body.reviewed_at = review.reviewed_at;
  if (review.reply_content) body.reply_content = review.reply_content;
  if (review.replyed_at) body.replyed_at = review.replyed_at;
  if (review.language_code) body.language_code = review.language_code;

  // 图片
  if (uploadedImages && uploadedImages.length > 0) {
    body.images = uploadedImages.map(im => ({
      src: im.src,
      width: im.width,
      height: im.height,
      ratio: String(im.ratio),
    }));
  }

  return body;
}

// ═══════════════════════════════════ main ═══════════════════════════════════

async function main() {
  const args = process.argv.slice(2);
  const csvPath = args.find(a => !a.startsWith('--'));
  const maxArg = args.find(a => a.startsWith('--max='));
  const max = maxArg ? parseInt(maxArg.split('=')[1]) : Infinity;
  const skipArg = args.find(a => a.startsWith('--skip='));
  const skip = skipArg ? parseInt(skipArg.split('=')[1]) : 0;
  const dryRun = args.includes('--dry-run');
  const useNetworkImages = args.includes('--use-network-images');
  const skipValidation = args.includes('--skip-validation');
  const imgConcArg = args.find(a => a.startsWith('--img-concurrency='));
  const imgConcurrency = imgConcArg ? parseInt(imgConcArg.split('=')[1]) : 5;
  const imgRetriesArg = args.find(a => a.startsWith('--img-retries='));
  const imgRetries = imgRetriesArg ? parseInt(imgRetriesArg.split('=')[1]) : 3;
  const importConcArg = args.find(a => a.startsWith('--import-concurrency='));
  const importConcurrency = importConcArg ? parseInt(importConcArg.split('=')[1]) : 3;
  if (![imgConcurrency,importConcurrency].every(n=>Number.isSafeInteger(n)&&n>0) || !Number.isSafeInteger(imgRetries) || imgRetries<0 || !Number.isSafeInteger(skip) || skip<0 || !(max===Infinity || (Number.isSafeInteger(max)&&max>0))) throw new Error('并发/分页参数不合法');

  if (!csvPath) {
    console.error('用法: node scripts/review-csv-import/import.js <CSV文件> [--max=N] [--skip=N] [--dry-run] [--use-network-images] [--img-concurrency=N] [--img-retries=N] [--import-concurrency=N] [--skip-validation]\n         WAI_MAO_YA_SESSION=xxx 指定会话');
    process.exit(1);
  }

  const text = fs.readFileSync(csvPath, 'utf8');
  const rows = parseCSV(text);
  if (rows.length < 3) { console.error('CSV 为空或行数不足'); process.exit(1); }

  if (!skipValidation) {
    const validation = validate(csvPath);
    if (!validation.ok) {
      console.error(`\x1b[31m❌ 数据校验未通过: ${validation.totalIssues} 个问题\x1b[0m`);
      for (const d of validation.details.slice(0, 10)) {
        console.error(`  行${d.row}: ${d.field} — ${d.problem}`);
      }
      process.exit(1);
    }
    if (validation.warnings.length > 0) {
      console.log(`\x1b[33m⚠️  ${validation.warnings.length} 条警告\x1b[0m`);
      for (const w of validation.warnings.slice(0, 10)) console.log(`  行${w.row}: ${w.field} — ${w.problem}`);
    }
  }

  const allReviews = parseReviewRows(rows);
  console.log(`解析完成: ${allReviews.length} 条评论`);

  if (allReviews.length === 0) { console.log('无评论数据'); process.exit(0); }

  const count = Math.min(max, allReviews.length - skip);
  const batchStartMs = Date.now();

  const reviews = allReviews.slice(skip, skip + count);
  let okCount = 0, failCount = 0;

  const outcomes = await concurrentMap(reviews, importConcurrency, async (review, idx) => {
    const globalIdx = skip + idx + 1;
    const preview = review.review_content.substring(0, 40);
    console.log(`\n[${globalIdx}/${allReviews.length}] ★${review.star} "${preview}..."`);

    // 图片上传
    let uploadedImages = [];
    if (!dryRun && review.images.length > 0) {
      if (useNetworkImages) {
        console.log(`  网络图片(${review.images.length}张,跳过上传)`);
        uploadedImages = review.images.map(url => ({
          src: url, width: 800, height: 800, ratio: 1.0
        }));
      } else {
        console.log(`  上传${review.images.length}张图片 (并发:${imgConcurrency})...`);
        uploadedImages = await uploadImages(review.images, imgConcurrency, imgRetries);
        console.log(`  成功: ${uploadedImages.length}/${review.images.length}`);
      }
    }

    // handle → id 转换
    if (!dryRun && !review.product_id && review.product_handle) {
      process.stdout.write(`  查找 handle "${review.product_handle}"...`);
      const id = await resolveProductId(review.product_handle);
      if (id) {
        review.product_id = id;
        console.log(` → ID=${id}`);
      } else {
        console.log(` → 未找到`);
        const failFile = saveFailure(review.review_content,
          { error: `handle "${review.product_handle}" 查不到对应商品`, product_handle: review.product_handle },
          { code: -1, message: 'handle not found' }, '');
        console.error(`  ❌ handle "${review.product_handle}" 查不到商品`);
        failCount++;
        return;
      }
    }

    const body = buildReviewBody(review, uploadedImages);

    if (dryRun) {
      const outFile = path.join(TEMP_DIR, `review_${globalIdx}.json`);
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      fs.writeFileSync(outFile, JSON.stringify(body, null, 2));
      console.log(`  📝 DRY-RUN -> ${outFile}`);
      return;
    }

    try {
      const r = await api.post('/api/skill/product-review/add-review', body);
      if (r.code === 200) {
        console.log(`  ✅ 成功`);
        okCount++;
      } else {
        const failFile = saveFailure(review.review_content, body, r, '');
        console.error(`  ❌ 失败 code=${r.code}: ${r.message?.substring(0, 80)}`);
        console.error(`  详情: ${failFile}`);
        failCount++;
      }
    } catch (e) {
      console.error(`  ❌ ${e.message}`);
      saveFailure(review.review_content, body, { code: -1, message: e.message }, e.stack || '');
      failCount++;
    }
  });

  const batchElapsedMs = Date.now() - batchStartMs;
  for (const result of outcomes) if (result?.__error) { failCount++; console.error(result.__error.message); }
  const elapsedSec = (batchElapsedMs / 1000).toFixed(1);

  console.log(`\n${'='.repeat(50)}`);
  console.log(`导入汇总: ${count} 条 | 成功 ${okCount} | 失败 ${failCount}`);
  console.log(`⏱️ 耗时: ${elapsedSec}秒`);
  console.log(`${'='.repeat(50)}`);

  fs.mkdirSync(TEMP_DIR, { recursive: true });
  const summaryFile = path.join(TEMP_DIR, 'review_import_results.json');
  fs.writeFileSync(summaryFile, JSON.stringify({
    total: count, ok: okCount, fail: failCount, dryRun,
    elapsedSec, timestamp: new Date().toISOString()
  }, null, 2));
  console.log(`\n汇总: ${summaryFile}`);
  if (failCount) process.exitCode = 1;
}

if (require.main === module) main().catch(e => { console.error('Fatal:', e); process.exit(1); });
module.exports = { resolveProductId, buildReviewBody, main };
