/**
 * Page DIY — Build Page（一站式：构建 → 生图 → 渲染 → 提交）
 *
 * 用法:
 *   node scripts/page/build-page.js <action> [options]
 *
 * Actions:
 *   fill-images <desc_file> [--upload]
 *     扫描空图片 → 智能AI生图 → 裁切 → 上传 → 回填 description_json
 *     输出: temp/_page_filled.json（回填后的完整 description_json）
 *
 *   render <desc_file>
 *     渲染 description_json 为 body_html
 *     输出: temp/_page_body_html.txt
 *
 *   submit <desc_file> --title="标题" [--id=<page_id>] [--mode=create|update]
 *     提交到 WaiMaoYa（默认 create，传 --id 自动 update）
 *
 *   all <desc_file> --title="标题" [--id=<page_id>] [--no-images]
 *     完整流程: fill-images → render → submit
 *     --no-images 跳过图片生成（已有图片时使用）
 *
 * 示例:
 *   # 完整的创建流程
 *   node scripts/page/build-page.js all temp/_desc.json --title="关于我们"
 *
 *   # 只生图（已有 desc）
 *   node scripts/page/build-page.js fill-images temp/_desc.json --upload
 *
 *   # 渲染 body_html
 *   node scripts/page/build-page.js render temp/_page_filled.json
 */

const fs = require('fs');
const path = require('path');
const { ensureTempDir } = require('../base/exec-helper');
const { execNodeSync } = require('../base/process-runner');
const { ensureRenderPreview, printResult: printCacheGateResult } = require('../theme/ensure-render-preview');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TEMP_DIR = ensureTempDir();
const PAGE_IMAGE_DIR = path.join(TEMP_DIR, '_img', 'page');
const API_CALL_SCRIPT = path.join(SKILL_ROOT, 'scripts', 'proxy', 'api-call.js');
const IMAGE_GENERATE_SCRIPT = path.join(SKILL_ROOT, 'scripts', 'image-gen', 'generate.js');
const IMAGE_UPLOAD_SCRIPT = path.join(SKILL_ROOT, 'scripts', 'image', 'upload-local.js');
const tempFile = (name) => path.join(TEMP_DIR, name);

// ============================================================
// 图片尺寸表（.liquid schema → recommended_image_size）
// Key: {sectionType}-{blockType}-{field}
// ============================================================
const IMAGE_SIZE_MAP = {
  // slider
  'slider-slider_item-background':       [1920, 900],
  'slider-slider_item-mb_background':    [600,  480],
  // image-with-text-1 (默认5个子卡片)
  'image-with-text-1-item-image':        [650,  650],
  'image-with-text-1-item-mobile_image': [300,  300],
  // gallery
  'gallery-image-image':                 [280,  280],
  // rich-text
  'rich-text-__-image_1':                [150,  120],
  'rich-text-__-image_2':                [150,  120],
  'rich-text-__-image_3':                [150,  120],
  // image-with-text
  'image-with-text-__-image':            [840,  1120],
  'image-with-text-__-image_2':          [840,  1120],
  // image-with-text-2 (全宽背景)
  'image-with-text-2-__-image':          [1920, 1080],
  'image-with-text-2-__-mb_image':       [800,  1200],
  // image-with-text-tab (section-level + block-level images)
  'image-with-text-tab-__-image':        [840,  1120],
  'image-with-text-tab-__-image_2':      [840,  1120],
  'image-with-text-tab-tab-image':       [840,  1120],
  // image-comparison
  'image-comparison-image-image':        [780,  520],
  // collage-tabs
  'collage-tabs-tab-image':              [650,  650],
  // countdown-timer
  'countdown-timer-__-image':            [800,  600],
  // promotion-banner
  'promotion-banner-promotion-image':    [1400, 500],
  // icon-box
  'icon-box-iconbox-image':              [100,  100],
  // brand-list
  'brand-list-image-image':              [400,  200],
  // testimonials
  'testimonials-testimonial-image':      [350,  475],
  // services-style (image_with_text block images)
  'services-style-image_with_text-image': [636,  400],
  'services-style-__-image':              [636,  400],
};

function getImageSize(sectionType, blockType, field) {
  // Try blockType-specific first
  if (blockType) {
    const k = `${sectionType}-${blockType}-${field}`;
    if (IMAGE_SIZE_MAP[k]) return IMAGE_SIZE_MAP[k];
  }
  // Fallback to section-level
  const k2 = `${sectionType}-__-${field}`;
  if (IMAGE_SIZE_MAP[k2]) return IMAGE_SIZE_MAP[k2];
  return [280, 280]; // safe default
}

// ============================================================
// 扫描空图片
// ============================================================
function scanEmptyImages(descJson) {
  const results = [];
  const isImg = (o) => o && typeof o === 'object' && 'src' in o && 'alt' in o;
  const isEmpty = (o) => !o || !o.src || o.src === '';

  for (const [sk, sec] of Object.entries(descJson.sections || {})) {
    // Section-level settings
    if (sec.settings) {
      for (const [fk, fv] of Object.entries(sec.settings)) {
        if (isImg(fv) && isEmpty(fv)) {
          results.push({ sectionKey: sk, blockKey: null, field: fk, sectionType: sec.type });
        }
      }
    }
    // Block-level settings
    for (const [bk, blk] of Object.entries(sec.blocks || {})) {
      if (!blk.settings) continue;
      for (const [fk, fv] of Object.entries(blk.settings)) {
        if (isImg(fv) && isEmpty(fv)) {
          results.push({ sectionKey: sk, blockKey: bk, field: fk, sectionType: sec.type, blockType: blk.type });
        }
      }
    }
  }
  return results;
}

// ============================================================
// 回填图片到 description_json
// ============================================================
function backfillImages(descJson, fillData) {
  let count = 0;
  for (const item of fillData) {
    if (item.error) continue;
    const { sectionKey, blockKey, field, src, width, height, ratio } = item;
    const [tw, th] = getImageSize(item.sectionType, item.blockType, field);
    const target = blockKey
      ? descJson.sections?.[sectionKey]?.blocks?.[blockKey]?.settings
      : descJson.sections?.[sectionKey]?.settings;
    if (target && target[field]) {
      target[field].src = src || '';
      target[field].width = width || tw;
      target[field].height = height || th;
      target[field].ratio = ratio || (tw / th).toFixed(2);
      target[field].alt = target[field].alt || { text: '', lang_params: {} };
      if (Array.isArray(target[field].alt?.lang_params)) target[field].alt.lang_params = {};
      count++;
    }
  }
  return count;
}

// ============================================================
// 修复 lang_params 数组 → 对象
// ============================================================
function fixLangParams(obj) {
  if (!obj || typeof obj !== 'object') return;
  for (const k of Object.keys(obj)) {
    if (k === 'lang_params' && Array.isArray(obj[k])) obj[k] = {};
    else if (obj[k] && typeof obj[k] === 'object') fixLangParams(obj[k]);
  }
}

// ============================================================
// Actions
// ============================================================

// ============================================================
// 本地图片匹配（参考模版装修 decorate-images.js 算法）
// ============================================================

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

function readLocalImageSize(filePath) {
  try {
    const buf = fs.readFileSync(filePath);
    if (buf.length < 10) return null;
    // PNG
    if (buf[0] === 0x89) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    // JPEG
    if (buf[0] === 0xFF && buf[1] === 0xD8) {
      let i = 2;
      while (i < buf.length - 9) {
        if (buf[i] !== 0xFF) { i++; continue; }
        if (buf[i + 1] === 0xC0 || buf[i + 1] === 0xC2)
          return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
        const segLen = buf.readUInt16BE(i + 2);
        if (segLen < 2) break;
        i += 2 + segLen;
      }
      return null;
    }
    // WebP
    const sig = buf.toString('ascii', 0, 4);
    const webp = buf.toString('ascii', 8, 12);
    if (sig === 'RIFF' && webp === 'WEBP') {
      const subtype = buf.toString('ascii', 12, 16);
      if (subtype === 'VP8 ')
        return { w: buf.readUInt16LE(26) & 0x3FFF, h: buf.readUInt16LE(28) & 0x3FFF };
      if (subtype === 'VP8L') {
        const b = buf.readUInt32LE(21);
        return { w: (b & 0x3FFF) + 1, h: ((b >> 14) & 0x3FFF) + 1 };
      }
      if (subtype === 'VP8X')
        return { w: buf.readUInt32LE(24) + 1, h: buf.readUInt32LE(27) + 1 };
      return null;
    }
    // GIF
    const gif = buf.toString('ascii', 0, 6);
    if (gif === 'GIF89a' || gif === 'GIF87a')
      return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
  } catch {}
  return null;
}

function scanLocalFolder(folderPath) {
  const images = [];
  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
      const fp = path.join(dir, e.name);
      if (e.isDirectory()) { walk(fp); continue; }
      if (!IMAGE_EXTS.has(path.extname(e.name).toLowerCase())) continue;
      const size = readLocalImageSize(fp);
      if (size && size.w > 0 && size.h > 0) {
        images.push({ path: fp, width: size.w, height: size.h });
      }
    }
  }
  walk(folderPath);
  return images;
}

function matchLocalImages(empties, localFolder) {
  const localImages = scanLocalFolder(localFolder);
  console.log(`📁 本地图片: ${localImages.length} 张 → ${localFolder}`);
  if (localImages.length === 0) return { matched: [], unmatched: empties };

  const matched = [];
  const unmatched = [];
  const used = new Set();

  for (const img of empties) {
    const [tw, th] = getImageSize(img.sectionType, img.blockType, img.field);
    const targetArea = tw * th;

    // Filter candidates: w ≥ target w, h ≥ target h, area ≤ 3× target
    const candidates = localImages
      .map((li, idx) => ({ ...li, idx }))
      .filter(li => !used.has(li.idx))
      .filter(li => li.width >= tw && li.height >= th)
      .filter(li => (li.width * li.height) <= targetArea * 3);

    if (candidates.length === 0) {
      unmatched.push(img);
      continue;
    }

    // Score: arSim × 0.4 + 1/areaRatio × 0.6
    const targetAR = tw / th;
    const scored = candidates.map(li => {
      const ar = li.width / li.height;
      const arSim = 1 - Math.abs(ar - targetAR) / Math.max(ar, targetAR);
      const areaRatio = (li.width * li.height) / targetArea;
      const score = arSim * 0.4 + (1 / Math.max(areaRatio, 1)) * 0.6;
      return { ...li, arSim, areaRatio, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const best = scored[0];

    if (best.score < 0.3) {
      unmatched.push(img);
      continue;
    }

    used.add(best.idx);
    const outFile = path.join(PAGE_IMAGE_DIR, `${img.sectionKey}__${img.blockKey || 'section'}__${img.field}.webp`);
    matched.push({
      ...img,
      localPath: best.path,
      localW: best.width, localH: best.height,
      targetW: tw, targetH: th,
      outFile,
      score: best.score.toFixed(2),
    });
    console.log(`  📎 ${img.field}: ${best.width}×${best.height} → ${tw}×${th} (score=${best.score.toFixed(2)})`);
  }

  return { matched, unmatched, localImages };
}

function actionFillImages(descFile, doUpload, localFolder, imageTheme) {
  fs.mkdirSync(PAGE_IMAGE_DIR, { recursive: true });
  const raw = JSON.parse(fs.readFileSync(descFile, 'utf-8'));
  const dj = raw.sections ? raw : (raw.description_json || raw);

  let empties = scanEmptyImages(dj);
  console.log(`📷 空图片: ${empties.length}`);

  if (empties.length === 0) {
    console.log('✅ 无空图片');
    fs.writeFileSync(tempFile('_page_filled.json'), JSON.stringify(dj, null, 2), 'utf-8');
    return;
  }

  // --- Local image matching ---
  let aiEmpties = empties;
  if (localFolder) {
    const { matched, unmatched } = matchLocalImages(empties, localFolder);
    aiEmpties = unmatched;

    if (matched.length > 0) {
      console.log(`\n✂️ 本地图片裁切 (${matched.length} 张)...`);
        const { cropAndCompress: cc } = require('../image-gen/image-client');
        for (const m of matched) {
          try {
            cc(m.localPath, m.outFile, m.targetW, m.targetH, 80);
          } catch (e) {
            // PIL 不可用时直接复制原图
            fs.copyFileSync(m.localPath, m.outFile);
          }
        }
    }
    console.log(`\n📊 本地匹配: ${matched.length} | AI补齐: ${aiEmpties.length}`);
  }

  // 🔴 铁律#18: 删除本页面相关的旧图片缓存，防止跨页面污染
  const descJson2 = JSON.parse(fs.readFileSync(descFile, 'utf-8'));
  const dj2 = descJson2.sections ? descJson2 : (descJson2.description_json || descJson2);
  const pageSectionKeys = Object.keys(dj2.sections || {});
  for (const sk of pageSectionKeys) {
    // 删除匹配的旧文件
    const imgDir = PAGE_IMAGE_DIR;
    if (fs.existsSync(imgDir)) {
      for (const f of fs.readdirSync(imgDir)) {
        if (f.startsWith(sk + '__')) {
          try { fs.unlinkSync(path.join(imgDir, f)); } catch (_) {}
        }
      }
    }
  }

  // --- AI generation for unmatched ---
  let aiJobs = [];
  if (aiEmpties.length > 0) {
    const batchFile = tempFile('_page_batch.json');
    
    // 检查是否有预生成的增强提示词（来自 generate-prompts.js）
    const promptsFile = tempFile('_page_prompts.json');
    const hasPregenPrompts = fs.existsSync(promptsFile);
    
    if (hasPregenPrompts) {
      // 使用预生成的增强提示词（相关性 + 差异化视角）
      aiJobs = JSON.parse(fs.readFileSync(promptsFile, 'utf-8'));
      console.log(`📝 使用增强提示词: ${promptsFile}`);
    } else {
      // Fallback: 简单拼接提示词
      aiJobs = aiEmpties.map(img => {
        const [tw, th] = getImageSize(img.sectionType, img.blockType, img.field);
        const { enhancePrompt } = require('../image-gen/prompt-enhancer');
        const themeContext = imageTheme || 'modern business professional website';
        const prompt = enhancePrompt(`${themeContext} — website section for ${img.sectionType.replace(/-/g, ' ')}`, tw >= 1000 ? 'banner' : 'product');
        return {
          prompt, width: tw, height: th, quality: 80,
          out: path.join(PAGE_IMAGE_DIR, `${img.sectionKey}__${img.blockKey || 'section'}__${img.field}.webp`),
          _meta: { sectionKey: img.sectionKey, blockKey: img.blockKey, field: img.field, sectionType: img.sectionType, blockType: img.blockType, targetW: tw, targetH: th },
        };
      });
    }

    fs.writeFileSync(batchFile, JSON.stringify(aiJobs, null, 2), 'utf-8');
    // yunwu staggered batch mode: max 10 concurrent per batch, 1s stagger, auto-split into batches if >10.
    // Billable image generation is not automatically replayed after an ambiguous failure.
    console.log(`🎨 生图: ${aiJobs.length} 张 (yunwu staggered, ≤10并发/批, 间隔1s, max 2 retries per image)`);

    const genStart = Date.now();
    try {
      execNodeSync(IMAGE_GENERATE_SCRIPT, ['--batch=' + batchFile, '--staggered', '--max-concurrent=10'], { cwd: SKILL_ROOT, encoding: 'utf-8', timeout: 600000, maxBuffer: 10 * 1024 * 1024 });
      console.log(`  完成 (${((Date.now() - genStart) / 1000).toFixed(1)}s)`);
    } catch (e) {
      console.log(`  ⚠️ 生图中断 (${e.message?.substring(0, 80)}) — 继续使用已生成的文件`);
    }

    // Count actual generated files
    const generatedFiles = fs.readdirSync(PAGE_IMAGE_DIR).filter(f => f.endsWith('.webp') && !f.includes('_ai'));
    console.log(`  📁 temp/_img/page: ${generatedFiles.length} webp files`);
  }

  // --- Build fill data ---
  const fillData = empties.map(img => {
    const [tw, th] = getImageSize(img.sectionType, img.blockType, img.field);
    return {
      sectionKey: img.sectionKey, blockKey: img.blockKey, field: img.field,
      sectionType: img.sectionType, blockType: img.blockType,
      src: '', width: tw, height: th, ratio: (tw / th).toFixed(2),
    };
  });

  // --- Upload ---
  if (doUpload) {
    console.log(`📤 上传...`);
    const uploadOut = execNodeSync(IMAGE_UPLOAD_SCRIPT, [PAGE_IMAGE_DIR, 'diy'], { cwd: SKILL_ROOT, encoding: 'utf-8', timeout: 180000 });
    const lines = uploadOut.split('\n');
    let js = -1;
    for (let i = lines.length - 1; i >= 0; i--) { if (lines[i].trim().startsWith('[')) { js = i; break; } }
    const upData = js >= 0 ? JSON.parse(lines.slice(js).join('\n')) : [];
    const upMap = {};
    upData.filter(r => r.status === 'ok').forEach(r => { upMap[r.fileName.replace(/\.webp$/, '')] = r.path; });
    fillData.forEach(fd => {
      const fileKey = `${fd.sectionKey}__${fd.blockKey || 'section'}__${fd.field}`;
      fd.src = upMap[fileKey] || '';
    });
    console.log(`  上传: ${fillData.filter(f => f.src).length}/${fillData.length}`);
  }

  // --- Backfill ---
  const filled = backfillImages(dj, fillData);
  fixLangParams(dj);
  fs.writeFileSync(tempFile('_page_filled.json'), JSON.stringify(dj, null, 2), 'utf-8');
  fs.writeFileSync(tempFile('_page_fill_data.json'), JSON.stringify(fillData, null, 2), 'utf-8');
  console.log(`📋 回填: ${filled}/${fillData.length} 张 → temp/_page_filled.json`);
  return dj;
}

function actionRender(descFile) {
  const raw = JSON.parse(fs.readFileSync(descFile, 'utf-8'));
  const dj = raw.sections ? raw : (raw.description_json || raw);
  fixLangParams(dj);

  const body = JSON.stringify({ page_type: 'page', diy_config: dj });
  fs.writeFileSync(tempFile('_render_body.json'), body, 'utf-8');
  const result = execNodeSync(API_CALL_SCRIPT, ['POST', '/api/skill/theme-liquid/get-liquid-html', '--data', tempFile('_render_body.json')],
    { cwd: SKILL_ROOT, encoding: 'utf-8', maxBuffer: 50 * 1024 * 1024, timeout: 30000 });
  const data = JSON.parse(result);
  if (data.code !== 200) throw new Error('Render failed: ' + data.message);
  const body_html = (data.data.content_for_layout || '') + (data.data.js_code || '');
  fs.writeFileSync(tempFile('_page_body_html.txt'), body_html, 'utf-8');
  console.log(`🖥️  body_html: ${body_html.length} chars → temp/_page_body_html.txt`);
  return body_html;
}

function actionSubmit(descFile, title, pageId, mode) {
  const raw = JSON.parse(fs.readFileSync(descFile, 'utf-8'));
  const dj = raw.sections ? raw : (raw.description_json || raw);
  fixLangParams(dj);

  // Render first
  const body = JSON.stringify({ page_type: 'page', diy_config: dj });
  fs.writeFileSync(tempFile('_render_body.json'), body, 'utf-8');
  const r = JSON.parse(execNodeSync(API_CALL_SCRIPT, ['POST', '/api/skill/theme-liquid/get-liquid-html', '--data', tempFile('_render_body.json')],
    { cwd: SKILL_ROOT, encoding: 'utf-8', maxBuffer: 50 * 1024 * 1024, timeout: 30000 }));
  if (r.code !== 200) throw new Error('Render failed: ' + r.message);
  const body_html = (r.data.content_for_layout || '') + (r.data.js_code || '');

  if (mode === 'update' && pageId) {
    // Get existing page first
    const info = JSON.parse(execNodeSync(API_CALL_SCRIPT, ['POST', `/api/skill/page/info?id=${pageId}`],
      { cwd: SKILL_ROOT, encoding: 'utf-8', timeout: 15000 }));
    if (info.code !== 200) throw new Error('Info failed: ' + info.message);
    const pg = info.data;
    const upd = {
      id: parseInt(pageId), title: title || pg.title, handle: pg.handle,
      is_title_show: pg.is_title_show, body_html,
      meta_is_edit: pg.meta_is_edit, meta_title: pg.meta_title,
      meta_keywords: pg.meta_keywords || '', meta_description: pg.meta_description || '',
      translate_type: pg.translate_type, template_type: pg.template_type || '',
      description_json: dj, description_json_status: 1,
      diy_css: pg.diy_css || '', remote_id: pg.remote_id || '',
    };
    fs.writeFileSync(tempFile('_submit.json'), JSON.stringify(upd), 'utf-8');
    const res = JSON.parse(execNodeSync(API_CALL_SCRIPT, ['POST', '/api/skill/page/update', '--data', tempFile('_submit.json')],
      { cwd: SKILL_ROOT, encoding: 'utf-8', timeout: 15000 }));
    if (res.code === 200) console.log(`✅ 页面 ${pageId} 已更新: ${res.data.title}`);
    else console.log('❌', JSON.stringify(res).substring(0, 300));
  } else {
    const create = {
      title: title || 'Untitled',
      body_html, meta_is_edit: 1, meta_title: title || '',
      meta_keywords: '', meta_description: '',
      translate_type: 3, template_type: '',
      description_json: dj, description_json_status: 1,
      diy_css: '', remote_id: '',
    };
    fs.writeFileSync(tempFile('_submit.json'), JSON.stringify(create), 'utf-8');
    const res = JSON.parse(execNodeSync(API_CALL_SCRIPT, ['POST', '/api/skill/page/create', '--data', tempFile('_submit.json')],
      { cwd: SKILL_ROOT, encoding: 'utf-8', timeout: 15000 }));
    if (res.code === 200) console.log(`✅ 页面已创建: ID=${res.data.id}, handle=${res.data.handle}`);
    else console.log('❌', JSON.stringify(res).substring(0, 300));
  }
}

// ============================================================
// CLI
// ============================================================
function parseArgs(argv) {
  const action = argv[2];
  const rest = argv.slice(3);
  const opts = {};
  for (let i = 0; i < rest.length; i++) {
    if (rest[i].startsWith('--')) {
      const eq = rest[i].indexOf('=');
      if (eq > 0) opts[rest[i].substring(2, eq)] = rest[i].substring(eq + 1);
      else opts[rest[i].substring(2)] = true;
    }
  }
  const positional = rest.filter(a => !a.startsWith('--'));
  return { action, positional, opts };
}

async function main() {
const { action, positional, opts } = parseArgs(process.argv);
const descFile = positional[0];

if (!action || action === 'help') {
  console.log(`
Page DIY Build Tool

用法: node scripts/page/build-page.js <action> [file] [options]

Actions:
  fill-images <desc.json> [--upload] [--local-images=<folder>]
                                   扫描空图片 → 本地匹配 → AI生图 → 回填
  render <desc.json>                 渲染 body_html
  submit <desc.json> --title=".." [--id=N]  提交到 WaiMaoYa
  all <desc.json> --title=".." [--no-images] [--local-images=<folder>]
                                   完整流程

输出文件:
  temp/_page_filled.json      回填后的 description_json
  temp/_page_fill_data.json   回填数据
  temp/_page_body_html.txt    body_html
  temp/_submit.json           提交 JSON
  `);
  process.exit(0);
}

try {
  if (action === 'submit' || action === 'all') {
    const cacheApiClient = require('../base/api-client');
    const cacheGate = await ensureRenderPreview(cacheApiClient, { allowLegacyVue: true });
    printCacheGateResult(cacheGate);
  }
  if (action === 'fill-images') {
    actionFillImages(descFile, !!opts.upload, opts['local-images'], opts.theme);
  } else if (action === 'render') {
    actionRender(descFile);
  } else if (action === 'submit') {
    actionSubmit(descFile, opts.title, opts.id, opts.id ? 'update' : 'create');
  } else if (action === 'all') {
    console.log('🚀 完整流程开始...\n');
    // 1. Fill images
    if (opts['no-images']) {
      console.log('⏭️  跳过生图 (--no-images)');
    } else {
      actionFillImages(descFile, true, opts['local-images'], opts.theme);
    }
    // 2. Submit (which includes render)
    console.log();
    actionSubmit(tempFile('_page_filled.json'), opts.title, opts.id, opts.id ? 'update' : 'create');
    console.log('\n✅ 完成');
  } else {
    console.log(`未知操作: ${action}. 使用 help 查看帮助.`);
  }
} catch (e) {
  console.error('❌', e.message);
  process.exit(1);
}
}

main().catch((e) => {
  console.error('❌ 系统页面缓存硬门禁失败：', e.message);
  process.exit(2);
});
