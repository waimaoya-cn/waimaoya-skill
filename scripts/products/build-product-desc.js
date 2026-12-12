/**
 * Product Description DIY — 构建脚本（一站式）
 * 
 * AI 生图流水线（与模版装修完全一致）:
 *   目标尺寸 → selectApiSize(选最佳API尺寸) → yunwu generateStaggered(并发) 
 *   → cropAndCompress(缩放+智能裁切) → upload → fill description_json
 *
 * 用法: node scripts/products/build-product-desc.js <action> [options]
 *
 * Actions:
 *   fill-images <desc_file> [--product=<keyword>] [--local-images=<dir>] [--resume]
 *   render <desc_file>
 *   submit <desc_file> --title="..." [--id=<product_id>]
 *   all <desc_file> [--no-images] [--local-images=<dir>] [--product=<keyword>] --title="..." [--id=...]
 *
 * 通用 options: --identity=<new_default_theme|new_default_theme_b2b> --resume
 */

const fs = require('fs');
const path = require('path');
const { execNodeSync } = require('../base/process-runner');
const { ensureRenderPreview, printResult: printCacheGateResult } = require('../theme/ensure-render-preview');

// ═══════════════════════════════════════════════════════════════
// 本地图片匹配
// ═══════════════════════════════════════════════════════════════
const LOCAL_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const MAX_AREA_RATIO = 2;

function readLocalImageSize(filePath, ext) {
  try {
    const buf = fs.readFileSync(filePath);
    if (buf.length < 24) return null;
    if (ext === '.png') return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    if (ext === '.jpg' || ext === '.jpeg') {
      for (let i = 0; i < buf.length - 9; i++) {
        if (buf[i] === 0xFF && buf[i + 1] === 0xC0 && buf[i + 2] === 0x00)
          return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
      }
      return null;
    }
    if (ext === '.webp') {
      if (buf.toString('ascii', 12, 16) === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3FFF, height: buf.readUInt16LE(28) & 0x3FFF };
      if (buf.toString('ascii', 12, 16) === 'VP8L') { const w = buf.readUInt32LE(21); return { width: (w & 0x3FFF) + 1, height: ((w >> 14) & 0x3FFF) + 1 }; }
      return null;
    }
    if (ext === '.gif') return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    return null;
  } catch { return null; }
}

function scoreLocalFit(localW, localH, targetW, targetH) {
  if (localW < targetW || localH < targetH) return -1;
  const areaRatio = (localW * localH) / (targetW * targetH);
  if (areaRatio > MAX_AREA_RATIO) return -1;
  const targetAR = targetW / targetH, localAR = localW / localH;
  const arSim = 1 - Math.min(Math.abs(localAR - targetAR) / targetAR, 1);
  const sizeScore = 1 / (1 + Math.log(areaRatio));
  return arSim * 0.4 + sizeScore * 0.6;
}

function scanLocalImages(dirPath) {
  const images = [];
  const abs = path.resolve(dirPath);
  if (!fs.existsSync(abs)) return images;
  function walk(dir) {
    let entries = []; try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const fp = path.join(dir, e.name);
      if (e.isDirectory()) { walk(fp); continue; }
      const ext = path.extname(e.name).toLowerCase();
      if (!LOCAL_IMAGE_EXTS.has(ext)) continue;
      const dims = readLocalImageSize(fp, ext);
      if (!dims) continue;
      images.push({ path: fp, width: dims.width, height: dims.height });
    }
  }
  walk(abs); return images;
}

function matchLocalImages(jobs, localDir, outDir) {
  const localImages = scanLocalImages(localDir);
  if (localImages.length === 0) { console.log('  No local images found.'); return { matched: [], remaining: jobs }; }
  console.log(`  Scanned ${localImages.length} local images`);
  const usedPaths = new Set(), matched = [];
  const sorted = [...jobs].map((j, i) => ({ ...j, _idx: i })).sort((a, b) => (b.width * b.height) - (a.width * a.height));
  for (const job of sorted) {
    let bestScore = -1, bestImg = null;
    for (const img of localImages) {
      if (usedPaths.has(img.path)) continue;
      const score = scoreLocalFit(img.width, img.height, job.width, job.height);
      if (score > bestScore) { bestScore = score; bestImg = img; }
    }
    if (bestImg && bestScore > 0) {
      const base = path.basename(bestImg.path, path.extname(bestImg.path));
      const outFile = path.join(outDir, `local_${base}_${job._idx}.webp`);
      const { cropAndCompress } = require('../image-gen/image-client');
      try {
        cropAndCompress(bestImg.path, outFile, job.width, job.height, 85);
        matched.push({ index: job._idx, localFile: outFile, origWidth: bestImg.width, origHeight: bestImg.height });
        usedPaths.add(bestImg.path);
        console.log(`  ✅ #${job._idx + 1}: ${path.basename(bestImg.path)} (${bestImg.width}×${bestImg.height} → ${job.width}×${job.height}, score=${bestScore.toFixed(2)})`);
      } catch (e) { console.log(`  ⚠️ #${job._idx + 1}: crop failed — ${e.message?.slice(0, 60)}`); }
    }
  }
  const matchedIdx = new Set(matched.map(m => m.index));
  const remaining = jobs.filter((_, i) => !matchedIdx.has(i));
  console.log(`  Matched: ${matched.length}, remaining (AI): ${remaining.length}`);
  return { matched, remaining };
}

// ═══════════════════════════════════════════════════════════════
// 图片尺寸表（回退表）
// ═══════════════════════════════════════════════════════════════
const IMAGE_SIZE_MAP = {
  'image-with-text-__-image': [840, 1120], 'image-with-text-__-image_2': [840, 1120],
  'image-with-text-1-item-image': [650, 650], 'image-with-text-1-item-mobile_image': [300, 300],
  'image-with-text-2-__-image': [1920, 1080], 'image-with-text-2-__-mb_image': [800, 1200],
  'image-and-text-tab-tab-image': [840, 1120], 'video-and-text-tab-tab-image': [840, 1120],
  'image-with-text-tab-__-image': [840, 1120], 'image-with-text-tab-tab-image': [840, 1120],
  'rich-text-__-image_1': [150, 120], 'rich-text-__-image_2': [150, 120], 'rich-text-__-image_3': [150, 120],
  'custom-content-image_card-image': [1920, 1080], 'custom-content-image_card-mobile_image': [600, 800],
  'hotspots-image-hotspot-image': [400, 400], 'hotspots-image-__-image': [1920, 1080],
  'collection-tabs-collection-image': [500, 333], 'compare-highlight-item-image': [400, 400],
  'icon-box-iconbox-image': [200, 200], 'specifications_image-spec_image-image': [1920, 1080],
  'gallery-image-image': [280, 280], 'video-__-image': [1920, 1080],
  'slider-slider_item-background': [1920, 900], 'slider-slider_item-mb_background': [600, 480],
  'image-comparison-image-image': [780, 520], 'promotion-banner-promotion-image': [1400, 500],
};
const DEFAULT_SIZE = [800, 600];

// ═══════════════════════════════════════════════════════════════
// AI 尺寸选择 + identity-aware 尺寸获取
// ═══════════════════════════════════════════════════════════════
const API_SIZES = [
  { label: '1024x1024', w: 1024, h: 1024 }, { label: '1536x1024', w: 1536, h: 1024 },
  { label: '1024x1536', w: 1024, h: 1536 }, { label: '2048x2048', w: 2048, h: 2048 },
  { label: '2048x1152', w: 2048, h: 1152 },
];

function selectApiSize(targetW, targetH) {
  let best = null, bestArea = Infinity;
  for (const s of API_SIZES) { if (s.w >= targetW && s.h >= targetH && s.w * s.h < bestArea) { best = s; bestArea = s.w * s.h; } }
  return best || API_SIZES[API_SIZES.length - 1];
}

let _identity = 'new_default_theme';
const { getRecommendedSize } = require('../theme/image-sizes');

function getImageSize(sectionType, blockType, fieldName) {
  const sz = getRecommendedSize(_identity, sectionType, blockType, fieldName);
  if (sz) return [sz.w, sz.h];
  const exactKey = `${sectionType}-${blockType}-${fieldName}`;
  if (IMAGE_SIZE_MAP[exactKey]) return IMAGE_SIZE_MAP[exactKey];
  const wildKey = `${sectionType}-__-${fieldName}`;
  if (IMAGE_SIZE_MAP[wildKey]) return IMAGE_SIZE_MAP[wildKey];
  return DEFAULT_SIZE;
}

// ═══════════════════════════════════════════════════════════════
// scanImages
// ═══════════════════════════════════════════════════════════════
function scanImages(desc) {
  const images = [];
  function walk(sections) {
    for (const [sk, section] of Object.entries(sections || {})) {
      for (const [fn, fv] of Object.entries(section.settings || {}))
        if (fv && typeof fv === 'object' && fv.src !== undefined && !fv.src)
          images.push({ sectionKey: sk, sectionType: section.type || '?', blockKey: '__section__', blockType: '__section__', fieldName: fn });
      for (const [bk, block] of Object.entries(section.blocks || {}))
        for (const [fn, fv] of Object.entries(block.settings || {}))
          if (fv && typeof fv === 'object' && fv.src !== undefined && !fv.src)
            images.push({ sectionKey: sk, sectionType: section.type || '?', blockKey: bk, blockType: block.type || '?', fieldName: fn });
    }
  }
  walk(desc.sections);
  return images;
}

// ═══════════════════════════════════════════════════════════════
// fillImages
// ═══════════════════════════════════════════════════════════════
function fillImages(filePath, options = {}) {
  const desc = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const images = scanImages(desc);
  if (images.length === 0) { console.log('[fillImages] No empty images.'); return desc; }
  console.log(`\n[fillImages] Found ${images.length} empty image fields`);

  const productKeyword = options.product || 'product';
  const tempDir = require('../base/runtime-context').tempPath('product-gen');
  fs.mkdirSync(tempDir, { recursive: true });

  const jobs = images.map((img, i) => {
    const [tw, th] = getImageSize(img.sectionType, img.blockType, img.fieldName);
    const apiSize = selectApiSize(tw, th);
    return { index: i, targetW: tw, targetH: th, apiW: apiSize.w, apiH: apiSize.h, sectionType: img.sectionType };
  });

  // ── Resume: skip already-generated images ──
  const existingFiles = options.resume ? fs.readdirSync(tempDir).filter(f => f.endsWith('.webp') || f.endsWith('.png')) : [];
  if (options.resume && existingFiles.length > 0) {
    console.log(`[resume] Found ${existingFiles.length} existing files in ${tempDir}`);
    const existingIdx = new Set();
    existingFiles.forEach(f => { const n = parseInt(f.match(/_(\d+)\./)?.[1]); if (n !== undefined) existingIdx.add(n); });
    jobs.forEach(j => { if (existingIdx.has(j.index)) j._skip = true; });
    const skipCount = jobs.filter(j => j._skip).length;
    if (skipCount > 0) console.log(`[resume] Skipping ${skipCount}/${jobs.length} already-generated images`);
  }

  // ── Local match ──
  const localMatched = {};
  if (options.localImages) {
    console.log(`\n[local-match] ${options.localImages}`);
    const match = matchLocalImages(
      jobs.filter(j => !j._skip).map(j => ({ index: j.index, width: j.targetW, height: j.targetH })),
      options.localImages, tempDir
    );
    match.matched.forEach(m => { localMatched[m.index] = m.localFile; });
  }

  const aiIndices = new Set(jobs.filter(j => !localMatched[j.index] && !j._skip).map(j => j.index));
  let totalPx = 0;
  jobs.forEach((j, i) => {
    const tag = localMatched[j.index] ? ' 📁local' : (j._skip ? ' ⏭️cached' : '');
    const cropPct = ((1 - (j.targetW * j.targetH) / (j.apiW * j.apiH)) * 100).toFixed(0);
    console.log(`  ${i + 1}. [${j.sectionType}] ${j.targetW}×${j.targetH} → API ${j.apiW}×${j.apiH} crop~${cropPct}%${tag}`);
    if (!localMatched[j.index] && !j._skip) totalPx += j.apiW * j.apiH;
  });
  if (totalPx > 0) console.log(`  AI needed: ${aiIndices.size}/${images.length}, ${(totalPx / 1e6).toFixed(1)}M pixels`);

  // ── AI generate ──
  if (aiIndices.size > 0) {
    // Auto-detect pre-generated prompts
    const promptsFile = require('../base/runtime-context').tempPath('_product_prompts.json');
    let preGenPrompts = null;
    if (fs.existsSync(promptsFile)) {
      try { preGenPrompts = JSON.parse(fs.readFileSync(promptsFile, 'utf8')); console.log('[fillImages] Using pre-generated prompts from _product_prompts.json'); }
      catch { /* ignore */ }
    }

    const aiJobs = jobs.filter(j => aiIndices.has(j.index)).map(j => {
      const pp = preGenPrompts?.find(p => p.index === j.index);
      return {
        index: j.index,
        prompt: pp?.prompt || `High quality product photography of ${productKeyword}, ${j.sectionType.replace(/-/g, ' ')} scene, clean professional lighting, 8K, no text no logos`,
        width: j.apiW, height: j.apiH,
      };
    });
    const batchFile = path.join(tempDir, 'batch.json');
    fs.writeFileSync(batchFile, JSON.stringify(aiJobs, null, 2));
    const genScript = path.resolve(__dirname, '..', 'image-gen', 'generate.js');
    console.log(`\n[fillImages] AI generating ${aiJobs.length} images...`);
    try { execNodeSync(genScript, ['--batch=' + batchFile, '--staggered', '--confirm'], { stdio: 'inherit', timeout: 600000 }); }
    catch (err) { console.error('[fillImages] AI failed:', err.message); }
  } else { console.log('[fillImages] No AI generation needed.'); }

  // ── Upload ──
  console.log('\n[fillImages] Uploading...');
  let uploadResults = [];
  try {
    const result = execNodeSync(path.resolve(__dirname, '..', 'image', 'upload-local.js'), [tempDir, 'diy'], { encoding: 'utf8', timeout: 120000 });
    try { uploadResults = JSON.parse(result); } catch {}
  } catch (err) { console.error('[fillImages] Upload failed:', err.message); }

  // ── Fill back ──
  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    const [tw, th] = getImageSize(img.sectionType, img.blockType, img.fieldName);
    let src = '', actualW = tw, actualH = th;
    const files = fs.readdirSync(tempDir);
    const genFile = files.find(f => {
      const n = parseInt(f.match(/_(\d+)\./)?.[1]);
      return (f.endsWith('.webp') || f.endsWith('.png')) && (n === i || f.includes(`_${i}.`) || f.includes(`_${i}_`));
    });
    if (genFile && uploadResults.length > 0) {
      const urn = uploadResults.find(r => r.fileName && r.fileName.includes(path.basename(genFile)));
      if (urn && urn.path) { src = urn.path; if (urn.width) actualW = urn.width; if (urn.height) actualH = urn.height; }
    }
    if (!src && genFile) src = `/diy/${genFile}`;
    const section = desc.sections[img.sectionKey];
    const target = img.blockKey === '__section__' ? section.settings : section.blocks[img.blockKey].settings;
    target[img.fieldName].src = src;
    target[img.fieldName].width = actualW;
    target[img.fieldName].height = actualH;
    target[img.fieldName].ratio = (actualW / actualH).toFixed(2);
  }
  const outPath = filePath.replace(/\.json$/, '_filled.json');
  fs.writeFileSync(outPath, JSON.stringify(desc, null, 2));
  console.log(`\n[fillImages] Done → ${outPath}`);
  return desc;
}

// ═══════════════════════════════════════════════════════════════
// render
// ═══════════════════════════════════════════════════════════════
function renderDesc(filePath) {
  const desc = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const reqBody = JSON.stringify({ page_type: 'product', diy_config: { sections: desc.sections, order: desc.order } });
  const tempFile = require('../base/runtime-context').tempPath('_product_render_req.json');
  fs.writeFileSync(tempFile, reqBody);
  console.log('[render] Calling get-liquid-html...');
  const apiScript = path.resolve(__dirname, '..', 'proxy', 'api-call.js');
  const result = execNodeSync(apiScript, ['POST', '/api/skill/theme-liquid/get-liquid-html', '--data', tempFile], { encoding: 'utf8', timeout: 30000 });
  const json = JSON.parse(result);
  if (json.code !== 200) { console.error('[render] API error:', json.message); process.exit(1); }
  const body_html = (json.data.content_for_layout || '') + (json.data.js_code || '');
  const outPath = require('../base/runtime-context').tempPath('_product_body_html.txt');
  fs.writeFileSync(outPath, body_html);
  console.log(`[render] body_html (${body_html.length} chars) → ${outPath}`);
  return body_html;
}

// ═══════════════════════════════════════════════════════════════
// submit — create or update product
// ═══════════════════════════════════════════════════════════════
function submitDesc(filePath, options = {}) {
  const desc = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const title = options.title;
  const productId = options.id;

  // Must have rendered body_html first
  const htmlFile = require('../base/runtime-context').tempPath('_product_body_html.txt');
  let body_html = '';
  if (fs.existsSync(htmlFile)) body_html = fs.readFileSync(htmlFile, 'utf8');
  else { console.error('[submit] body_html not found. Run render first.'); process.exit(1); }

  if (productId) {
    // Update existing product
    const payload = JSON.stringify({
      id: parseInt(productId),
      product: { body_html, description_json: { sections: desc.sections, order: desc.order }, description_json_status: 1 }
    });
    const outFile = require('../base/runtime-context').tempPath('_product_update_payload.json');
    fs.writeFileSync(outFile, payload);
    console.log(`[submit] Updating product #${productId}...`);
    const apiScript = path.resolve(__dirname, '..', 'proxy', 'api-call.js');
    try {
      const result = execNodeSync(apiScript, ['POST', '/api/skill/product/update', '--data', outFile], { encoding: 'utf8', timeout: 30000 });
      const json = JSON.parse(result);
      if (json.code !== 200) { console.error('[submit] Update failed:', json.message); process.exit(1); }
      console.log(`[submit] Updated product #${productId} ✅`);
    } catch (e) { console.error('[submit] Update error:', e.message); process.exit(1); }
  } else {
    // Create new product
    if (!title) { console.error('[submit] --title is required for create mode'); process.exit(1); }
    const payload = JSON.stringify({
      product: { title, body_html, description_json: { sections: desc.sections, order: desc.order }, description_json_status: 1, type: 1, status: 1 },
      images: [],
      variants: [{ price: "0.00", qty: 0, weight: "0", weight_unit: "kg", barcode: "" }]
    });
    const outFile = require('../base/runtime-context').tempPath('_product_create_payload.json');
    fs.writeFileSync(outFile, payload);
    console.log(`[submit] Creating product "${title}"...`);
    const apiScript = path.resolve(__dirname, '..', 'proxy', 'api-call.js');
    try {
      const result = execNodeSync(apiScript, ['POST', '/api/skill/product/create', '--data', outFile], { encoding: 'utf8', timeout: 30000 });
      const json = JSON.parse(result);
      if (json.code !== 200) { console.error('[submit] Create failed:', json.message); process.exit(1); }
      const newId = json.data?.product_id;
      console.log(`[submit] Created product #${newId} ✅`);
      console.log(`[submit] ⚠️ Created with minimum data (price=0, no images, no variants). Update via product/update API if needed.`);
    } catch (e) { console.error('[submit] Create error:', e.message); process.exit(1); }
  }
}

// ═══════════════════════════════════════════════════════════════
// CLI
// ═══════════════════════════════════════════════════════════════
async function main() {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.log('用法: node scripts/products/build-product-desc.js <action> <desc_file> [options]');
    console.log('  fill-images: scan→local-match→AI→crop→upload→fill');
    console.log('  render:      description_json → body_html');
    console.log('  submit:      body_html + description_json → product/create or update');
    console.log('  all:         fill-images + render + submit');
    console.log('  options: --no-images --upload --product=<k> --local-images=<dir> --identity=<id> --resume --title=<t> --id=<n>');
    process.exit(1);
  }
  const [action, filePath] = args;
  const opts = {};
  for (const a of args.slice(2)) {
    if (a === '--no-images') opts.noImages = true;
    if (a === '--upload') opts.upload = true;
    if (a === '--resume') opts.resume = true;
    if (a.startsWith('--product=')) opts.product = a.split('=')[1];
    if (a.startsWith('--title=')) opts.title = a.split('=')[1];
    if (a.startsWith('--id=')) opts.id = a.split('=')[1];
    if (a.startsWith('--local-images=')) opts.localImages = a.split('=')[1];
    if (a.startsWith('--identity=')) { _identity = a.split('=')[1]; }
  }
  if (!fs.existsSync(filePath)) { console.error(`File not found: ${filePath}`); process.exit(1); }

  if (action === 'submit' || action === 'all') {
    const cacheApiClient = require('../base/api-client');
    const cacheGate = await ensureRenderPreview(cacheApiClient, { allowLegacyVue: true });
    printCacheGateResult(cacheGate);
  }

  switch (action) {
    case 'fill-images': fillImages(filePath, opts); break;
    case 'render': renderDesc(filePath); break;
    case 'submit': submitDesc(filePath, opts); break;
    case 'all':
      if (!opts.noImages) fillImages(filePath, opts);
      renderDesc(opts.noImages ? filePath : filePath.replace(/\.json$/, '_filled.json'));
      submitDesc(filePath.replace(/\.json$/, '_filled.json'), opts);
      console.log('\n✅ All done.');
      break;
    default: console.error(`Unknown action: ${action}`); process.exit(1);
  }
}
main().catch((error) => {
  console.error(`❌ 系统页面缓存硬门禁失败：${error.message}`);
  process.exit(2);
});
