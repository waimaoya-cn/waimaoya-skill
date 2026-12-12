require('../base/legacy-compat').importLegacyEnvironment();
/**
 * WaiMaoYa 模版装修 - 图片生成 & 上传 & 填充脚本
 *
 * 核心设计:
 * 1. 收集所有 section 的 AI 生图任务(扁平化)
 * 2. 一次性全部发起 AI 生图 API 调用(间隔 1s 防限流)
 * 3. 读取各槽位已生成、已转换 WebP、已审核的最终图，逐 section 上传填充，最后原子保存
 * 4. ⚠️ 图片字段匹配由 block-image-fields.js 驱动(不靠命名猜测)
 *
 * 用法:
 *   扫描:  node scripts/theme/decorate-images.js <theme_id> --dry-run
 *   执行:  node scripts/theme/decorate-images.js <theme_id> --confirm [options]
 *          🛑 不带 --confirm 会被硬性拦截(二段式提交门禁)
 *
 * ⚠️ 关键规则:block 的图片字段路径为 section.blocks[blockKey].settings[fieldId]
 *   其中 fieldId 必须与 section.liquid 的 {% schema %} 中 blocks[].settings[].id 严格一致
 *   不能凭语义猜!例如 icon-box 的 iconbox block 图片字段是 "image" 不是 "icon"
 */

const path = require('path');
const fs = require('fs');
const { execNodeSync } = require('../base/process-runner');
const api = require('../base/api-client');
const fileCache = require('../base/file-cache');
const { ensureCollectionCount } = require('./ensure-collection-products');
// 🚨 自动失效：save-file-content 成功后清除对应缓存条目（file-cache 进程内缓存）
{
  const _origPost = api.post;
  api.post = async function (p, body, extraHeaders) {
    const r = await _origPost.call(this, p, body, extraHeaders);
    if (typeof p === 'string' && p.includes('save-file-content') && body && body.theme_id && body.dir_name && body.file_name) {
      fileCache.invalidate(body.theme_id, body.dir_name, body.file_name);
    }
    return r;
  };
}
const { genImageBatchStaggered, cropAndCompress, detectNativeImageSupport } = require('../image-gen/image-client');
const { NATIVE_DELEGATION_EXIT, isCoreMobileAsset, createNativeTaskManifest, loadNativeResults } = require('./image-source-resolver');
const { BLOCK_IMAGE_FIELDS, SECTION_IMAGE_FIELDS, BLOCK_ICON_SKIP, getBlockImageFields, getSectionImageFields, getBlockIconSkip } = require('./block-image-fields');
const { getBlockDefaults } = require('./block-settings-defaults');
const ds = require('./data-select');
const { getRecommendedSize: identityAwareSize } = require('./image-sizes');

// 跨平台同步 sleep（毫秒）
function syncSleep(ms) {
  if (ms <= 0) return;
  try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); } catch (_) {}
}

// ════════════════════════════════════════════════════════════════
// 🚨 图片生成规则(来自 workflow-img.md)
// ════════════════════════════════════════════════════════════════

/** 跳过 AI 生图的 section 类型 - 已移除。
 *  所有 image_picker 字段统一生成（大图 AI；小图标 Iconify → AI → 本地图，rules #80）
 */

/** 总图数上限 - 仅限制 AI 生图调用次数 */
const TOTAL_IMAGE_CAP = 30;

/** schema 缺 recommended_image_size 时的兜底尺寸（1920×1080 banner 通用） */
const DEFAULT_IMAGE_SIZE = { width: 1920, height: 1080 };

/** AI 生图 API 调用间隔(毫秒)*/
const STAGGER_MS = 1000;
/** 上传最大重试次数 */
const UPLOAD_MAX_RETRIES = 4;

async function main() {
  const args = process.argv.slice(2);
  const themeId = args[0];
  if (!themeId) {
    console.log('用法: node scripts/theme/decorate-images.js <theme_id> [options]');
    console.log('选项: --section=<type> --dry-run --out-dir=<dir> --product=<描述> --native-results=<结果清单> --confirm');
    process.exit(1);
  }

  // 🛑 硬性门禁: 除非 --dry-run,否则必须有 --confirm 才能执行
  //    这确保 Agent 必须先向用户展示确认模板并获取用户明确同意。
  const dryRun = args.includes('--dry-run');
  const confirmed = args.includes('--confirm');
  if (!dryRun && !confirmed) {
    console.log('🛑 二段式提交检查未通过');
    console.log('');
    console.log('模版装修会修改线上数据（图片生成/上传/保存），必须先与用户确认。');
    console.log('');
    console.log('正确流程:');
    console.log('  1. 读取 prompts/theme-confirm.md 中的模板');
    console.log('  2. 向用户展示装修方案（模式/产品画像/模版推荐/确认清单）');
    console.log('  3. 等待用户回复"确认"/"继续"/"执行"');
    console.log('  4. 收到确认后，加 --confirm 重新执行');
    console.log('');
    console.log('用法: node scripts/theme/decorate-images.js <theme_id> --confirm [其他选项]');
    console.log('免确认: --dry-run (仅扫描,不修改)');
    process.exit(2);
  }

  const onlySection = args.find(a => a.startsWith('--section='))?.split('=')[1] || null;
  const outDirArg = args.find(a => a.startsWith('--out-dir='))?.split('=')[1];
  const localImagesDir = args.find(a => a.startsWith('--local-images='))?.split('=')[1] || null;
  const imageMapFile = args.find(a => a.startsWith('--image-map='))?.split('=')[1] || null;
  const nativeResultsFile = args.find(a => a.startsWith('--native-results='))?.split('=')[1] || null;
  const PRODUCT_CONTEXT = args.find(a => a.startsWith('--product='))?.split('=')[1] || '';
  const TEMPLATE_NAME = args.find(a => a.startsWith('--template='))?.split('=')[1] || '';
  // 📚 模板库模式专用: 仅填图片字段, 跳过数据选择器/配色字段/文字色/HTML 等一切非图片改动
  const imagesOnly = args.includes('--images-only');
  // 模版 identity（如 new_default_theme / new_default_theme_b2b），用于精确图片尺寸
  let themeIdentity = args.find(a => a.startsWith('--identity='))?.split('=')[1] || null;
  // 若未传 identity，尝试从 shop-list 自动获取
  if (!themeIdentity) {
    try {
      const shopList = await api.get('/api/skill/theme/get-shop-theme-list');
      if (shopList.code === 200 && Array.isArray(shopList.data)) {
        const t = shopList.data.find(t => t.id === parseInt(themeId));
        if (t && t.identity) themeIdentity = t.identity;
      }
    } catch (_) {}
  }
  // 设置identity供getRecommendedSize使用
  setThemeIdentity(themeIdentity);
  // v6.103 默认模式图片与示例保持一致：示例未配置的图片字段不生成/不填充
  const sp = require('./sample-parity');
  const SAMPLE_ALLOW = TEMPLATE_NAME ? (() => {
    const home0 = sp.resolveSampleHome(themeIdentity, TEMPLATE_NAME);
    if (!home0) { console.warn('  ⚠️ 未找到示例模板（' + themeIdentity + '/' + TEMPLATE_NAME + '），跳过示例一致性过滤'); return null; }
    return sp.buildImageAllowMap(home0);
  })() : null;
  const OUT_DIR = outDirArg
    ? require('../base/runtime-context').resolveRuntimePath(outDirArg)
    : require('../base/runtime-context').tempPath('_img', `theme-${themeId}`);

  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  // 🔧 自动文案修复: 仅当显式传 --fix-text 时执行,避免覆盖用户已填写的文案
  // 🚨 --product 只驱动图片主体(buildPrompt),不再自动重写文字。
  //    文字填充请在本脚本之前用 fill-text.js 完成;仅当未预填文案时才加 --fix-text。
  const fixText = args.includes('--fix-text');
  if (confirmed && PRODUCT_CONTEXT && fixText) {
    try {
      const skillRoot = path.resolve(__dirname, '..', '..');
      const verifyArgs = [themeId, '--fix', '--product=' + PRODUCT_CONTEXT];
      if (themeIdentity) verifyArgs.push('--identity=' + themeIdentity);
      if (TEMPLATE_NAME) verifyArgs.push('--template=' + TEMPLATE_NAME);
      execNodeSync(path.join(skillRoot, 'scripts/theme/verify-theme.js'), verifyArgs, {
        cwd: skillRoot, stdio: 'inherit'
      });
    } catch (e) {
      console.log('  ⚠️ 文案检查异常(可能已修复):', e.message?.slice(0, 80));
    }
  }
  console.log(`输出目录: ${OUT_DIR}`);
  if (PRODUCT_CONTEXT) console.log(`产品描述: ${PRODUCT_CONTEXT}`);
  if (onlySection) console.log(`过滤 section: ${onlySection}`);

  // ======= Step 1: 读取 home.json =======
  console.log('\n[1/5] 读取 home.json...');
  const getHome = await fileCache.getFresh(themeId, 'templates', 'home.json');
  const home = JSON.parse(getHome.content);
  const sections = home.sections;
  const order = home.order || Object.keys(sections);

  // ======= Step 2: 扫描空图片字段 =======
  console.log('[2/5] 扫描需要图片的 section...');
  const sectionTasks = [];

  for (const sectionKey of order) {
    const section = sections[sectionKey];
    if (!section) continue;
    if (onlySection && section.type !== onlySection) continue;

    let emptyImages = findEmptyImages(section, sectionKey);
    if (SAMPLE_ALLOW && emptyImages.length) {
      emptyImages = emptyImages.filter((img) => {
        const isBlock = !!(img.blockKey && section.blocks && section.blocks[img.blockKey]);
        const ok = sp.imageAllowed(SAMPLE_ALLOW, section.type, isBlock, img.field);
        if (!ok) console.log(`  ⏭ 示例未配置该图（默认模式保持与示例一致，跳过）: ${sectionKey}/${img.blockKey || 'section'}/${img.field}`);
        return ok;
      });
    }
    if (emptyImages.length === 0) continue;

    sectionTasks.push({
      key: sectionKey,
      type: section.type,
      section,
      emptyImages,
    });
    console.log(`  📸 ${sectionKey} (${section.type}): ${emptyImages.length} 张`);
  }

  // 统计总数(上限截断在 Step 3 执行,仅针对 AI 生图)
  let totalImages = sectionTasks.reduce((s, t) => s + t.emptyImages.length, 0);

  if (sectionTasks.length === 0) {
    console.log('  没有需要处理的空图片字段。');
    if (!imagesOnly) {
    // 🚨 专辑数据选择字段
    console.log('\n--- 专辑数据选择字段检查 ---');
    try { await assignCollectionDataSelects(home, themeId); } catch (e) { console.log('  ⚠️ 专辑分配异常:', e.message?.slice(0, 100)); }
    // 🚨 最终安全网:即使没发现空图片,也扫描一次确保无遗漏
    console.log('\n--- 配色方案 + 安全网扫描 ---');
    try { const c = await fixColorSchemeFields(home, themeId); await normalizeHtmlCodeFields(c, home, themeId); const tf = fixTextColors(home, themeId); if (tf > 0) await api.post('/api/skill/theme-liquid/save-file-content',{theme_id: themeId, dir_name: 'templates', file_name: 'home.json', file_content: JSON.stringify(home)}); } catch (e) {}
    } else {
    console.log('\n--- 📚 images-only: 跳过数据选择器/配色/文字色 修改, 保留模板原样 ---');
    }
    try { await safetyNetFix(home, themeId); } catch (e) { console.log('  ⚠️ 安全网异常:', e.message?.slice(0, 100)); }
    return;
  }

  console.log(`\n  扫描完成: ${totalImages} 张待处理\n`);

  if (dryRun) {
    for (const t of sectionTasks) {
      console.log(`--- ${t.key} (${t.type}) ---`);
      for (const img of t.emptyImages) {
        console.log(`  [${img.scope}] field="${img.field}" block="${img.blockKey || '(settings)'}"`);
      }
    }
    return;
  }

  // ======= Step 3: 收集所有 AI 生图任务(跨 section 扁平化)=======
  console.log('[3/5] 收集所有 AI 生图任务...');

  let totalGen = 0, totalUpload = 0, totalFilled = 0;

  // allAITasks: 扁平数组 - 所有需要 AI 生图的任务
  const allAITasks = [];
  // sectionMeta: 保留每个 section 的元数据,用于后续上传&填充
  const sectionMeta = sectionTasks.map((task, si) => {
    const images = task.emptyImages;
    const imageIndices = [];
    const iconIndices = [];
    const mobileDerivatives = [];
    const mobileFieldSet = new Set();
    const sectionIconKws = new Set();
    const largeImages = [];
    let iconOrdinal = 0;
    for (const img of images) {
      const size = getRecommendedSize(task.type, img.field) || DEFAULT_IMAGE_SIZE;
      if (size.width <= 200 && size.height <= 200) {
        // 图标任务：Iconify → AI 生图 → 本地图（rules #80，禁止自生成几何图标）
        const safeType = task.type.replace(/[^a-zA-Z0-9_]/g, '_');
        const safeField = img.field.replace(/[^a-zA-Z0-9_]/g, '_');
        const safeKey = task.key.replace(/[^a-zA-Z0-9_]/g, '_');
        const blockTitle = (task.section?.blocks?.[img.blockKey]?.settings?.title?.text) ||
          (task.section?.blocks?.[img.blockKey]?.settings?.heading?.text) || '';
        const colorScheme = task.section?.settings?.color_scheme || '';
        const globalIdx = allAITasks.length;
        const gt = {
          sectionIndex: si, localIndex: iconOrdinal, globalIndex: globalIdx,
          ...img, sectionKey: task.key, sectionType: task.type, isIcon: true,
          iconMeta: { blockTitle, colorScheme, wordIdx: iconOrdinal, usedKws: sectionIconKws },
          prompt: buildIconPrompt(task.type, blockTitle, img),
          outFile: path.join(OUT_DIR, `${safeKey}__${safeType}__${img.blockKey || 'section'}__${safeField}__${iconOrdinal}.png`),
          size, genType: 'icon', purposeCats: inferPurposeCats(task.type),
        };
        allAITasks.push(gt);
        imageIndices.push(globalIdx);
        iconIndices.push(globalIdx);
        iconOrdinal++;
      } else {
        largeImages.push(img);
      }
    }
    // 移动端衍生仅基于大图
    for (const img of largeImages) {
      const baseField = getMobileBaseField(img.field);
      if (baseField && !isCoreMobileAsset(task.type, img.field)) {
        const pcImg = largeImages.find(e => e.blockKey === img.blockKey && e.field === baseField);
        if (pcImg) {
          mobileDerivatives.push({ pcBlockKey: img.blockKey, outBase: img, baseField, mobileField: img.field });
          mobileFieldSet.add(img.field);
        }
      }
    }
    const aiImages = largeImages.filter(img => !mobileFieldSet.has(img.field));
    const aiImageIndices = [];
    const genTasks = aiImages.map((img, idx) => {
      const safeType = task.type.replace(/[^a-zA-Z0-9_]/g, '_');
      const safeField = img.field.replace(/[^a-zA-Z0-9_]/g, '_');
      const safeKey = task.key.replace(/[^a-zA-Z0-9_]/g, '_');
      const globalIdx = allAITasks.length;
      aiImageIndices.push(globalIdx);
      const gt = {
        sectionIndex: si, localIndex: idx, globalIndex: globalIdx,
        ...img, sectionKey: task.key, sectionType: task.type, isIcon: false,
        prompt: buildPrompt(task.type, img, idx, aiImages.length, task.section, PRODUCT_CONTEXT),
        outFile: path.join(OUT_DIR, `${safeKey}__${safeType}__${img.blockKey || 'section'}__${safeField}__${idx}.webp`),
        size: getRecommendedSize(task.type, img.field) || DEFAULT_IMAGE_SIZE,
        genType: getGenType(task.type),
        purposeCats: inferPurposeCats(task.type),
      };
      allAITasks.push(gt);
      return gt;
    });
    console.log(`  📷 ${task.key} (${task.type}): ${images.length} 张 → 统一生成（${iconOrdinal} 图标 + ${aiImages.length} 大图）`);
    return {
      sectionIndex: si, key: task.key, type: task.type, section: task.section,
      isSelfGen: false, selfGenCount: 0,
      imageIndices, iconIndices, aiImageIndices, mobileDerivatives, genTasks,
    };
  });

  const aiCount = allAITasks.length;
  const iconCount = allAITasks.filter(t => t.isIcon).length;
  console.log(`\n  待生成: ${aiCount} 张（其中图标 ${iconCount} 张：Iconify → AI 生图 → 本地图）`);

  // ======= Step 3.2: 📋 显式图片映射 (--image-map 时)=======
  // 用户直接指定"某张本地图 → 某个装修卡片的某个字段"
  // 🚨 全局图片分配策略（用户规则 v4.3）:
  //   ① 统一计算所有装修卡片需要的全部图片（allAITasks）
  //   ② 匹配顺序从大到小：大图任务（slider 1920×900）优先匹配大尺寸本地图，
  //      小图任务（icon 210×210）最后匹配 —— 保证每张本地图都能找到合适去处
  //   ③ 每张本地图优先只使用一次；未使用图全部匹配完后仍缺图时，
  //      才允许复用已使用的图，且按使用次数分级：先用过 1 次的 → 2 次 → 以此类推
  const usedLocalImages = new Map(); // 本地图路径 → 已使用次数（0=未使用）
  let explicitMatchCount = 0;
  const explicitMobileMap = new Map(); // sectionKey__pcBlockKey → {outFile, uploadedInfo, localPath}
  if (imageMapFile && allAITasks.length > 0) console.log('图片映射仅作为来源/构图参考；最终上传只接受 --assets 内已审核的 WebP，不直接裁剪原图后上传。');

  // Shared asset contract: standalone defaults to theme-decoration/<id>; builder passes --assets.
  const decorationPolicy = require('./decoration-policy');
  let approvedAssets;
  try { approvedAssets = decorationPolicy.resolveAssets(themeId, args); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const output = path.join(OUT_DIR, 'decoration-image-tasks.json');
    require('../base/runtime-context').atomicWriteJson(output, {theme_id:Number(themeId),status:'needs_generation_and_review',
      jobs:[...allAITasks.map(t=>({slot:'theme:'+t.sectionKey+'/'+(t.blockKey||'section')+'/'+t.field,prompt:t.prompt,size:t.size})),
        ...sectionMeta.flatMap(meta=>meta.mobileDerivatives.map(md=>({slot:'theme:'+meta.key+'/'+(md.pcBlockKey||'section')+'/'+md.mobileField,
          prompt:'Prepare and independently review the mobile composition for '+meta.type, size:getRecommendedSize(meta.type,md.mobileField)||DEFAULT_IMAGE_SIZE})))],
      note:'Read actual product references before generating product decoration. Normalize to WebP, review final pixels, prepare decoration-assets.json for all slots including independent mobile assets. Re-run decorate-images with this existing theme ID, never recreate the theme.'});
    console.log(JSON.stringify({status:'needs_generation_and_review',theme_id:Number(themeId),tasks:output,next:'Generate/review assets; continue independent authorized workflow work.'}));
    process.exit(3);
  }
  const actualLanguage = await require('../base/shop-language').getBaseLanguage();
  if (require('../builder/delivery-policy').normalizeLanguage(approvedAssets.manifest.language) !== require('../builder/delivery-policy').normalizeLanguage(actualLanguage.code)) throw Error('Decoration manifest language differs from current shop default');
  const reviewedOutputMode = true; // reviewed-output mode: never rematch/re-encode approved bytes
  process.env.WAI_MAO_YA_ACTIVE_WORKFLOW = 'theme-decoration';
  for (const task of allAITasks) {
    task.outFile = decorationPolicy.approvedAsset(approvedAssets.manifest, 'theme:' + task.sectionKey + '/' + (task.blockKey || 'section') + '/' + task.field, approvedAssets.base);
  }
  // 原生生图优先。Node 只写出委托清单，绝不在检测到原生能力后偷换为外部 Provider。
  const nativeCapability = detectNativeImageSupport();
  if (nativeCapability.supported && !nativeResultsFile) {
    const missingNative = allAITasks.filter((task) => !fs.existsSync(task.outFile));
    if (missingNative.length > 0) {
      const delegated = createNativeTaskManifest({ themeId, product: PRODUCT_CONTEXT, outDir: OUT_DIR, tasks: missingNative });
      console.log(JSON.stringify({ status: 'native-image-delegation-required', source: nativeCapability.source, manifest: delegated.output, jobs: missingNative.length, next: `让宿主原生生图完成 ${delegated.output} 中的任务后，使用 --native-results=<结果清单> 重跑` }, null, 2));
      process.exit(NATIVE_DELEGATION_EXIT);
    }
  }

  // ======= Step 3.5: 📁 本地图片匹配(如果指定了 --local-images)=======
  // ⚠️ 必须在截断上限之前执行: 本地匹配成功的会通过 Step 4 缓存命中机制跳过 AI 生图,
  //    但不从 allAITasks 移除(否则无法进入上传/填充阶段)。
  let localMatchCount = 0;
  const localMatchTasks = allAITasks.filter(t => !t.isIcon);
  if (!reviewedOutputMode && !nativeCapability.supported && localImagesDir && localMatchTasks.length > 0) {
    console.log(`\n[3.5/5] 📁 本地图片匹配: ${localImagesDir}（图标任务在 Iconify/AI 之后兜底）`);
    const matched = matchLocalImages(localMatchTasks, localImagesDir, OUT_DIR, usedLocalImages);
    localMatchCount = matched.length;
    if (matched.length > 0) {
      console.log(`  本地匹配 ${matched.length} 张 → 文件已复制到输出目录,Step 4 缓存命中将跳过 AI 生成`);
    }
  }

  const aiHardCap = TOTAL_IMAGE_CAP;

  // ======= Step 4: 一次性发起所有 AI 生图(间隔 1s)=======
  const allGenResults = new Array(allAITasks.length).fill(null);
  if (nativeResultsFile && !reviewedOutputMode) {
    const nativeResults = loadNativeResults(nativeResultsFile, allAITasks);
    for (const task of allAITasks) {
      const source = nativeResults.get(task.globalIndex);
      if (!source) continue;
      const dims = readLocalImageSize(source, path.extname(source).toLowerCase());
      if (!dims || dims.width !== task.size.width || dims.height !== task.size.height) throw new Error(`Native image dimensions mismatch for ${task.sectionKey}/${task.field}: expected ${task.size.width}×${task.size.height}`);
      cropAndCompress(source, task.outFile, task.size.width, task.size.height, 82);
      allGenResults[task.globalIndex] = { ...task, outFile: task.outFile, cached: false, source: 'native' };
      totalGen++;
    }
    const unresolved = allAITasks.filter((task) => !allGenResults[task.globalIndex] && !fs.existsSync(task.outFile));
    if (nativeCapability.supported && unresolved.length) throw new Error('Native image result manifest is incomplete; external provider fallback is forbidden');
  }

  if (allAITasks.length > 0) {
    // 统计本地已匹配的数量(不计入 AI 上限)
    let cachedCount = 0;
    for (let i = 0; i < allAITasks.length; i++) {
      const gt = allAITasks[i];
      if (allGenResults[i]) continue;
      if (fs.existsSync(gt.outFile) && fs.statSync(gt.outFile).size > 0) {
        cachedCount++;
      }
    }
    console.log(`\n[4/5] 🚀 AI 生图上限: ${aiHardCap} 张 (本地匹配 ${cachedCount} 张不计入上限)`);
    console.log(`  待 AI 生成: ${allAITasks.length - cachedCount} 张`);

    let aiCallCount = 0;
    const uncachedIndices = [];
    for (let i = 0; i < allAITasks.length; i++) {
      const gt = allAITasks[i];
      if (fs.existsSync(gt.outFile) && fs.statSync(gt.outFile).size > 0) {
        console.log(`  ⏺ ${path.basename(gt.outFile)} (缓存命中, ${(fs.statSync(gt.outFile).size / 1024).toFixed(0)}KB)`);
        allGenResults[i] = { ...gt, cached: true, source: 'cache' };
        totalGen++;
      } else if (gt.isIcon) {
        // 图标链路：Iconify（三方）优先，不占用 AI 上限（rules #80）
        const iconOk = await tryIconify(gt.iconMeta.blockTitle, gt.size.width, gt.size.height, gt.outFile, gt.iconMeta.colorScheme, gt.iconMeta.wordIdx, gt.iconMeta.usedKws);
        if (iconOk && fs.existsSync(gt.outFile) && fs.statSync(gt.outFile).size > 0) {
          console.log(`  ✓ Iconify: ${path.basename(gt.outFile)}`);
          allGenResults[i] = { ...gt, outFile: gt.outFile, cached: false, source: 'iconify' };
          totalGen++;
        } else if (aiCallCount < aiHardCap) {
          uncachedIndices.push(i);
          aiCallCount++;
        } else {
          console.log(`  ⚠️ ${path.basename(gt.outFile)} (Iconify 未命中且超 AI 上限 ${aiHardCap})`);
        }
      } else if (aiCallCount < aiHardCap) {
        uncachedIndices.push(i);
        aiCallCount++;
      } else {
        console.log(`  ⚠️ ${path.basename(gt.outFile)} (超过 AI 上限 ${aiHardCap})`);
      }
    }
    if (uncachedIndices.length > 0) {
      const batchJobs = uncachedIndices.map(i => {
        const gt = allAITasks[i];
        return { index: i, prompt: gt.prompt, width: gt.size.width, height: gt.size.height, out: gt.outFile };
      });

      console.log(`  🎨 ${uncachedIndices.length} 张需生成,一次性全部发起...`);
      let batchResults = [];
      try {
        batchResults = await genImageBatchStaggered(batchJobs, {
          quality: 85,
          staggerMs: STAGGER_MS,
        });
      } catch (e) {
        // 🚨 AI 生图未配置/失败时优雅降级：本地图照常处理，AI 图跳过并在结尾汇总告警（不再 FATAL 崩溃）
        console.warn(`  ⚠️ AI 生图不可用（${(e.message || e).slice(0, 80)}）→ 跳过 ${uncachedIndices.length} 张 AI 图，仅使用本地图`);
        uncachedIndices.forEach((i) => {
          const gt = allAITasks[i];
          console.warn(`     ⚠️ 缺失: ${gt.sectionKey || gt.outFile}`);
        });
      }

      for (const br of batchResults) {
        if (!br) continue;
        const i = br.job?.index;
        if (i === undefined || i === null) continue;
        if (br.path) {
          const gt = allAITasks[i];
          const stat = fs.statSync(br.path);
          allGenResults[i] = { ...gt, outFile: br.path, cached: false, source: 'external' };
          totalGen++;
          console.log(`  ✅ [${i+1}/${allAITasks.length}] ${path.basename(br.path)} (${gt.size.width}×${gt.size.height}, ${(stat.size/1024).toFixed(0)}KB)`);
        } else {
          console.log(`  ❌ [${i+1}/${allAITasks.length}] 生图失败: ${br.error || 'unknown'}`);
        }
      }
    }
  }

  // 🚨 无本地图 + AI 未配置 → 跳过图片生成（合法状态，不报错不中断；图标走 Iconify/AI/本地链路，数据选择器仍照常处理）
  {
    const hasAnyImage = allGenResults.some(r => r && (r.cached || r.outFile)) || sectionMeta.some(m => m.isSelfGen);
    if (!hasAnyImage && allAITasks.length > 0) {
      console.log('\n⏭ 跳过图片生成（未提供 AI 生图模型 Key 且未提供本地图片文件夹）——文案/配色/专辑绑定等其余流程照常完成');
    }
  }
  // 最后安全回退：缺少全部图片能力时，下载并本地化示例模板原图；绝不留下空图片字段。
  totalGen += await stageSampleFallbacks(sectionMeta, allAITasks, allGenResults, OUT_DIR);

  // ======= Step 5: 各端已审核素材上传 + 填充 =======
  console.log(`\n[5/5] 逐 section 上传 & 填充...`);

  for (const meta of sectionMeta) {
    const task = sectionTasks[meta.sectionIndex];
    const label = `${meta.key} (${meta.type})`;
    let genResults = [];

    // 5a（已移除）：图标统一走 Iconify → AI → 本地图（rules #80）
    // (5a 已移除：图标统一走 Iconify → AI → 本地图，见 Step 4 与下方兜底)
    // v6.100 修复：genResults 必须同时包含「图标任务」与「大图任务」（本地匹配/AI 生成的大图此前因只取 imageIndices 而从未进入上传填充，导致本地图"匹配了却一张也不替换"）
    const genIndexSet = new Set([
      ...(meta.imageIndices || []),
      ...(meta.aiImageIndices || []),
      ...((meta.genTasks || []).map(t => t.globalIndex)),
    ]);
    genResults = [...genIndexSet]
      .map(i => allGenResults[i])
      .filter(r => r && (r.cached || r.outFile));

    // 图标兜底：Iconify/AI 未命中 → 本地图 → 记录缺图（rules #80，禁止自生成几何图标）
    if (meta.iconIndices && meta.iconIndices.length > 0) {
      const missingIcons = meta.iconIndices.filter(i => !(allGenResults[i] && (allGenResults[i].cached || allGenResults[i].outFile)));
      if (missingIcons.length > 0) {
        const iconTasks = missingIcons.map(i => allAITasks[i]).filter(Boolean);
        if (iconTasks.length > 0 && localImagesDir) {
          const matchedLocal = matchLocalImages(iconTasks, localImagesDir, OUT_DIR, usedLocalImages);
          matchedLocal.forEach(m => {
            allGenResults[m.globalIndex] = { ...allAITasks[m.globalIndex], outFile: m.outFile, cached: false, source: 'local' };
            totalGen++;
            genResults.push({ ...allAITasks[m.globalIndex], outFile: m.outFile, size: allAITasks[m.globalIndex].size });
          });
        }
        iconTasks.forEach(gt => {
          if (!(allGenResults[gt.globalIndex] && (allGenResults[gt.globalIndex].cached || allGenResults[gt.globalIndex].outFile))) {
            console.warn(`  ⚠️ 图标缺图（Iconify/AI/本地均无，已跳过）: ${meta.key}/${gt.field}${gt.blockKey ? '/' + gt.blockKey : ''}`);
          }
        });
      }
    }
    if (genResults.length === 0 && meta.mobileDerivatives.length === 0) continue;
    console.log(`\n--- ${label} ---`);

    // Mobile slots use independently reviewed final pixels; no post-review crop/re-encoding.
    for (const md of meta.mobileDerivatives || []) {
      const slot = 'theme:' + meta.key + '/' + (md.pcBlockKey || 'section') + '/' + md.mobileField;
      const outFile = decorationPolicy.approvedAsset(approvedAssets.manifest, slot, approvedAssets.base);
      genResults.push({ ...md.outBase, outFile, size: getRecommendedSize(meta.type, md.mobileField) || DEFAULT_IMAGE_SIZE });
    }

    // Derived/mobile slots also need independent approved final bytes.
    for (const result of genResults) {
      const slot = 'theme:' + meta.key + '/' + (result.blockKey || 'section') + '/' + result.field;
      result.outFile = decorationPolicy.approvedAsset(approvedAssets.manifest, slot, approvedAssets.base);
    }
    // 5d. 上传 + 填充 + 保存
    const { tu, tf } = await uploadAndFill(meta, genResults, home, themeId, { deferSave: true });
    totalUpload += tu; totalFilled += tf;
  }

  // 所有图片上传成功且对象结构完整后才一次性提交 home.json，避免逐 section 留下半成品。
  assertTaskImageObjects(sectionMeta, allAITasks, home);
  const imageSave = await api.post('/api/skill/theme-liquid/save-file-content', {
    theme_id: themeId, dir_name: 'templates', file_name: 'home.json', file_content: JSON.stringify(home),
  });
  if (!imageSave || imageSave.code !== 200) throw new Error('图片原子提交失败: ' + ((imageSave && imageSave.message) || 'unknown'));
  const imageReadback = JSON.parse((await fileCache.getFresh(themeId, 'templates', 'home.json', { force: true })).content);
  assertTaskImageObjects(sectionMeta, allAITasks, imageReadback);
  console.log('  ✅ 图片原子提交与回读验证通过');

  // ======= Step 6: 验证 + 专辑数据选择字段 =======
  console.log('\n[6/6] 验证...');

  // === Step 6a: 填充空的 collection/product_collection 数据选择字段 ===
  // 📚 模板库模式(--images-only): 跳过数据选择器分配, 保留模板原绑定
  if (imagesOnly) {
    console.log('\n  --- 数据选择器 --- (📚 images-only: 跳过, 保留模板原绑定)');
  } else {
  console.log('\n  --- 专辑数据选择字段 ---');
  try {
    const filledColls = await assignCollectionDataSelects(home, themeId);
    if (filledColls > 0) {
      console.log('  ✅ 专辑分配完成:', filledColls, '个字段');
    }
  } catch (e) {
    console.log('  ⚠️ 专辑分配异常:', e.message?.slice(0, 100));
  }
  }

  // === Step 6a2: 修复空的 color_scheme / card_color_scheme ===
  // 📚 模板库模式(--images-only): 跳过配色字段/文字色/HTML 修改, 保留模板原样
  if (imagesOnly) {
    console.log('\n  --- 配色字段 --- (📚 images-only: 跳过, 保留模板原样)');
  } else {
  console.log('\n  --- 配色方案字段 ---');
  try {
    const fixedColors = await fixColorSchemeFields(home, themeId);
    await normalizeHtmlCodeFields(fixedColors, home, themeId);
    const textFixes = fixTextColors(home, themeId);
    if (textFixes > 0) await api.post('/api/skill/theme-liquid/save-file-content',{theme_id: themeId, dir_name: 'templates', file_name: 'home.json', file_content: JSON.stringify(home)});
    if (fixedColors > 0) console.log('  ✅ 配色方案修复:', fixedColors, '个字段');
    else console.log('  ✅ 配色方案字段已填充');
  } catch (e) {
    console.log('  ⚠️ 配色方案修复异常:', e.message?.slice(0, 100));
  }
  }

  // === Step 6b: 验证图片填充 ===
  const vHome = await fileCache.getFresh(themeId, 'templates', 'home.json');
  const vh = JSON.parse(vHome.content);
  let verified = 0, stillEmpty = 0;
  const stillEmptyList = [];
  for (const task of sectionTasks) {
    const s = vh.sections[task.key];
    if (!s) continue;
    const remaining = findEmptyImages(s, task.key);
    stillEmpty += remaining.length;
    verified += task.emptyImages.length - remaining.length;
    if (remaining.length > 0) {
      for (const r of remaining) {
        stillEmptyList.push(`  ⚠️ ${task.key}/${r.field} @ ${r.scope}`);
      }
    }
  }
  console.log(`  已填充: ${verified} | 仍为空: ${stillEmpty}`);
  if (stillEmptyList.length > 0) {
    console.log(`  仍为空的字段:`);
    stillEmptyList.forEach(l => console.log(l));
  }
  if (totalUpload !== totalFilled) {
    console.log(`  ⚠️ 上传 ${totalUpload} 张 ≠ 填充 ${totalFilled} 张 - 存在未回写的图片!`);
  }

  // === Step 6c: 最终安全网 - 扫描所有 section,修复任何遗漏的图片 ===
  console.log('\n  --- 最终安全网:全量扫描遗漏图片 ---');
  try {
    const fixed = await safetyNetFix(vh, themeId);
    if (fixed > 0) console.log(`  🔧 安全网修复了 ${fixed} 个遗漏`);
    else console.log('  ✅ 所有图片已填充,安全网通过');
  } catch (e) {
    console.log('  ⚠️ 安全网异常:', e.message?.slice(0, 100));
  }

  // === Step 6d: 文本色自适应（按图片明暗，v5.3） ===
  try {
    const tc = await autoTextColorForImageBlocks(themeId);
    if (tc > 0) console.log('  🎨 文本色自适应: ' + tc + ' 个块已按图片明暗设置');
  } catch (e) { console.log('  ⚠️ 文本色自适应异常: ' + (e.message || '').slice(0, 80)); }
  // === Step 6e: 装修图相关性校验清单（v5.3，--no-verify 跳过） ===
  if (!args.includes('--no-verify')) {
    try { await verifyFilledImages(themeId, (args.find((a) => a.startsWith('--product=')) || '').split('=').slice(1).join('=')); } catch (e) { console.log('  ⚠️ 图片相关性校验异常: ' + (e.message || '').slice(0, 80)); }
  }

  writeAssetManifest(themeId, OUT_DIR, allAITasks, allGenResults);

  console.log('\n=== 完成 ===');
  console.log(`生成: ${totalGen} | 上传: ${totalUpload} | 填充: ${totalFilled}`);
  console.log(`输出目录: ${OUT_DIR}`);
}



function assertTaskImageObjects(sectionMeta, tasks, home) {
  const errors = [];
  for (const task of tasks) {
    const meta = sectionMeta[task.sectionIndex];
    const section = home.sections?.[meta?.key] || meta?.section;
    const settings = task.blockKey ? section?.blocks?.[task.blockKey]?.settings : section?.settings;
    const value = settings?.[task.field];
    if (!value || typeof value !== 'object' || typeof value.src !== 'string' || !value.src || typeof value.width !== 'number' || typeof value.height !== 'number' || typeof value.ratio !== 'number') errors.push((task.sectionKey || meta?.key) + '/' + (task.blockKey || 'section') + '/' + task.field);
  }
  if (errors.length) throw new Error('图片对象结构不完整: ' + errors.join(', '));
}

function writeAssetManifest(themeId, outDir, tasks, results) {
  const assets = tasks.map((task) => {
    const result = results[task.globalIndex] || {};
    const file = result.outFile || task.outFile;
    const bytes = file && fs.existsSync(file) ? fs.statSync(file).size : 0;
    return { slot: (task.sectionKey || '') + '/' + (task.blockKey || 'section') + '/' + task.field, source: result.source || 'missing', width: task.size.width, height: task.size.height, localFile: file || '', bytes, uploadedPath: result.uploadedInfo?.path || '', replaced: !!result.uploadedInfo?.path };
  });
  const report = { version: 1, themeId: Number(themeId), generatedAt: new Date().toISOString(), assets };
  const output = path.join(outDir, 'image-asset-manifest.json');
  fs.writeFileSync(output, JSON.stringify(report, null, 2), 'utf8');
  console.log('  📋 图片资产清单: ' + output);
}
async function stageSampleFallbacks(sectionMeta, allTasks, results, outDir) {
  let staged = 0;
  for (const task of allTasks) {
    if (task.isIcon || results[task.globalIndex]) continue;
    const meta = sectionMeta[task.sectionIndex];
    const settings = task.blockKey ? meta?.section?.blocks?.[task.blockKey]?.settings : meta?.section?.settings;
    const current = settings && settings[task.field];
    const src = current && typeof current === 'object' ? current.src : '';
    if (!src) continue;
    const downloaded = await downloadToTemp(src, '');
    if (!downloaded) { console.warn(`  ⚠️ 示例图回退下载失败: ${task.sectionKey}/${task.field}`); continue; }
    try {
      const dims = readLocalImageSize(downloaded, path.extname(downloaded).toLowerCase());
      if (!dims || dims.width < task.size.width || dims.height < task.size.height) {
        console.warn(`  ⚠️ 示例图尺寸不足，保留原图: ${task.sectionKey}/${task.field}`);
        continue;
      }
      cropAndCompress(downloaded, task.outFile, task.size.width, task.size.height, 82);
      results[task.globalIndex] = { ...task, outFile: task.outFile, cached: false, source: 'sample-fallback' };
      staged++;
    } finally { try { fs.unlinkSync(downloaded); } catch (_) {} }
  }
  if (staged) console.warn(`  ⚠️ 已本地化 ${staged} 张示例默认图：当前没有可用生图/本地素材，请后续补图`);
  return staged;
}

// ════════════════════════════════════════════════════════════════
// matchLocalImages — 从本地文件夹匹配图片(在 AI 生图之前)
// ════════════════════════════════════════════════════════════════

/** 支持的本地图片格式 */
const LOCAL_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
/** 最大面积比: 本地图面积不能超过目标面积的 8 倍（大图先等比缩小再裁剪） */
const MAX_AREA_RATIO = 8.0;

/**
 * 将移动端字段名映射回基础字段名
 *   "mb_background" → "background", "mobile_image" → "image"
 * 返回 null 表示不是移动端字段
 */
function getMobileBaseField(field) {
  if (field.startsWith('mb_')) return field.substring(3);
  if (field.startsWith('mobile_')) return field.substring(7);
  return null;
}

/**
 * 📋 处理显式图片映射: 用户直接指定"某张本地图 → 某个装修卡片的某个字段"
 *
 * 映射文件 JSON 格式:
 *   { "sectionKey__blockKey__field": "<image-path>" }
 *   或 section 级: { "sectionKey__section__field": "<image-path>" }
 *
 * 移动端规则(泛化: 支持所有 mb_* / mobile_* 字段):
 *   - PC(base) + 移动端(mb_* / mobile_*) 都指定 → 独立使用两张
 *   - 只指定 PC → 正常使用,移动端从 PC 自动裁切(Step 5c)
 *   - 只指定移动端 → 拒绝(移动端尺寸小,无法裁出 PC 大图)
 *
 * @returns {{count, mobileMap}} count=成功数量, mobileMap=显式移动端映射 Map<sectionKey__pcBlockKey → {outFile,localPath}>
 */
function applyImageMap(allAITasks, imageMapFile, sectionMeta, outDir, usedLocalImages) {
  let imageMap;
  try {
    imageMap = JSON.parse(fs.readFileSync(path.resolve(imageMapFile), 'utf8'));
    console.log(`  解析到 ${Object.keys(imageMap).length} 条映射`);
  } catch (e) {
    console.log(`  ❌ 映射文件解析失败: ${e.message}`);
    return { count: 0, mobileMap: new Map() };
  }

  // 构建任务查找表: taskKey → genTask
  // taskKey = sectionKey__blockKeyOrSection__field
  const taskLookup = new Map();
  for (const meta of sectionMeta) {
    if (!meta.genTasks) continue;
    for (const gt of meta.genTasks) {
      const taskKey = `${meta.key}__${gt.blockKey || 'section'}__${gt.field}`;
      taskLookup.set(taskKey, gt);
    }
  }

  let count = 0;
  const mobileMap = new Map(); // sectionKey__pcBlockKey → {outFile, localPath}
  const pendingMobileKeys = []; // 待处理的移动端映射(需要检查 PC 是否存在)

  // 第一轮: 处理 PC/标准图片(跳过移动端字段留给第二轮)
  for (const [taskKey, localPath] of Object.entries(imageMap)) {
    // 检测是否为移动端字段: 以 __mb_* 或 __mobile_* 结尾
    const mobileMatch = taskKey.match(/__(mb_\w+|mobile_\w+)$/);
    if (mobileMatch) {
      pendingMobileKeys.push({ taskKey, localPath, mobileField: mobileMatch[1] });
      continue;
    }

    const gt = taskLookup.get(taskKey);
    if (!gt) {
      console.log(`  ⚠️ 未找到匹配任务: ${taskKey}`);
      continue;
    }

    const absPath = path.resolve(localPath);
    if (!fs.existsSync(absPath)) {
      console.log(`  ⚠️ 文件不存在: ${localPath}`);
      continue;
    }
    const ext = path.extname(absPath).toLowerCase();
    if (!LOCAL_IMAGE_EXTS.has(ext)) {
      console.log(`  ⚠️ 不支持的格式: ${path.basename(localPath)}`);
      continue;
    }
    const dims = readLocalImageSize(absPath, ext);
    if (!dims) {
      console.log(`  ⚠️ 无法读取维度: ${path.basename(localPath)}`);
      continue;
    }
    const score = scoreLocalFit(dims.width, dims.height, gt.size.width, gt.size.height, MAX_AREA_RATIO);
    if (score < 0) {
      const need = `≥${gt.size.width}×${gt.size.height}`;
      console.log(`  ⚠️ 尺寸不合适: ${path.basename(localPath)} (${dims.width}×${dims.height} → 需要${need}),跳过`);
      continue;
    }

    try {
      cropAndCompress(absPath, gt.outFile, gt.size.width, gt.size.height, 85);
      const outStat = fs.statSync(gt.outFile);
      console.log(`  📋 ${path.basename(gt.outFile)} ← ${path.basename(localPath)} (${dims.width}×${dims.height} → ${gt.size.width}×${gt.size.height}, score=${score.toFixed(2)}, ${(outStat.size/1024).toFixed(0)}KB)`);
      usedLocalImages.set(absPath, (usedLocalImages.get(absPath) || 0) + 1);
      count++;
    } catch (e) {
      console.log(`  ❌ 裁剪失败: ${path.basename(localPath)} — ${e.message?.slice(0, 60)}`);
    }
  }

  // 第二轮: 处理移动端映射 (mb_* / mobile_* 字段)
  for (const { taskKey, localPath, mobileField } of pendingMobileKeys) {
    // 从 taskKey 提取 sectionKey 和 blockKey
    const parts = taskKey.split('__');
    if (parts.length < 3) continue;
    const field = parts.pop(); // mb_xxx or mobile_xxx
    const blockKey = parts.pop();
    const sectionKey = parts.join('__');
    const baseField = getMobileBaseField(field);
    const pcTaskKey = `${sectionKey}__${blockKey}__${baseField}`;

    // 查找 PC 任务来获取 section 信息
    const pcGt = taskLookup.get(pcTaskKey);
    if (!pcGt) {
      console.log(`  ⚠️ 移动端映射缺少对应 ${baseField}: ${taskKey} → 跳过(不能只指定移动端)`);
      continue;
    }

    // 从 sectionMeta 获取该 section 的类型以查询推荐尺寸
    const secMeta = sectionMeta.find(m => m.key === sectionKey);
    const sectionType = secMeta?.type || 'slider';

    const absPath = path.resolve(localPath);
    if (!fs.existsSync(absPath)) {
      console.log(`  ⚠️ 文件不存在: ${localPath}`);
      continue;
    }
    if (usedLocalImages.has(absPath)) {
      console.log(`  ⚠️ 移动端图片已被使用 ${usedLocalImages.get(absPath)} 次: ${path.basename(localPath)}`);
      continue;
    }
    const ext = path.extname(absPath).toLowerCase();
    if (!LOCAL_IMAGE_EXTS.has(ext)) {
      console.log(`  ⚠️ 不支持的格式: ${path.basename(localPath)}`);
      continue;
    }
    const dims = readLocalImageSize(absPath, ext);
    if (!dims) {
      console.log(`  ⚠️ 无法读取维度: ${path.basename(localPath)}`);
      continue;
    }

    // 移动端尺寸: 从 getRecommendedSize 查询
    const mbSize = getRecommendedSize(sectionType, field);
    const score = scoreLocalFit(dims.width, dims.height, mbSize.width, mbSize.height, MAX_AREA_RATIO);
    if (score < 0) {
      const need = `≥${mbSize.width}×${mbSize.height}`;
      console.log(`  ⚠️ 移动端尺寸不合适: ${path.basename(localPath)} (${dims.width}×${dims.height} → 需要${need}),跳过`);
      continue;
    }

    // 输出到移动端裁剪路径(与 Step 5c 一致)
    const safeType = sectionType.replace(/[^a-zA-Z0-9_]/g, '_');
    const mbFile = path.join(outDir, `${safeType}__${blockKey}__${field}__cropped.webp`);

    try {
      cropAndCompress(absPath, mbFile, mbSize.width, mbSize.height, 85);
      const outStat = fs.statSync(mbFile);
      console.log(`  📋 ${path.basename(mbFile)} ← ${path.basename(localPath)} (${dims.width}×${dims.height} → ${mbSize.width}×${mbSize.height}, score=${score.toFixed(2)}, ${(outStat.size/1024).toFixed(0)}KB)`);
      usedLocalImages.set(absPath, (usedLocalImages.get(absPath) || 0) + 1);
      mobileMap.set(`${sectionKey}__${blockKey}__${field}`, { outFile: mbFile, localPath: absPath });
      count++;
    } catch (e) {
      console.log(`  ❌ 移动端裁剪失败: ${path.basename(localPath)} — ${e.message?.slice(0, 60)}`);
    }
  }

  return { count, mobileMap };
}

/**
 * 从本地文件夹递归扫描图片,为每个 AI 任务匹配最合适的图片并裁剪到目标尺寸。
 *
 * 匹配条件:
 *   - 不能两者都小于目标 (至少一个维度 ≥ 目标 → 可裁切)
 *   - 面积比 ≤ MAX_AREA_RATIO (默认 8 倍, 大图等比缩小后再裁剪)
 *
 * 评分算法:
 *   aspectScore = 宽高比相似度 (0~1, 1=完美)
 *   sizeScore   = 目标面积 / 本地面积 (越接近 1 越好)
 *   finalScore  = aspectScore × 0.4 + sizeScore × 0.6
 *
 * 匹配后: 调用 cropAndCompress 裁剪到精确目标尺寸(cover → center-crop)
 *
 * @returns {Array} 匹配成功的条目 [{globalIndex, outFile, localPath, localWidth, localHeight}]
 */

// 🚨 分类感知本地匹配（v4.8）：装修任务按 section 类型推断期望采集分类子文件夹，
//    优先从 homepage/hero-banner/carousel/section-banner/custom_page/blog 等分类取图
function inferPurposeCats(sectionType) {
  const t = String(sectionType || '');
  if (/(slider|banner_with_slider|background-slider|feature-hero|image-overlay-content)/.test(t)) {
    return ['hero-banner', 'homepage', 'carousel'];
  }
  if (/(blog)/.test(t)) return ['blog_content', 'blog_cover', 'blog'];
  if (/(image-with-text|collection_list|featured_product_slider|multiple_image_with_text_list)/.test(t)) {
    return ['section-banner', 'custom_page'];
  }
  if (/(gallery|collage_tabs|collection_tabs|brand_list|testimonials|press|icon_box)/.test(t)) {
    return ['section-banner', 'custom_page', 'homepage'];
  }
  return [];
}

// 图片 relPath 命中任一期望分类？
function relPathHits(relPath, purposeCats) {
  if (!relPath || !purposeCats || !purposeCats.length) return false;
  const rp = String(relPath).replace(/\\/g, '/').toLowerCase();
  return purposeCats.some(c => rp.includes(c.toLowerCase()));
}

function matchLocalImages(allAITasks, localDir, outDir, usedLocalImages) {
  const absDir = path.resolve(localDir);
  if (!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory()) {
    console.log(`  ⚠️ 文件夹不存在: ${absDir}`);
    return [];
  }

  // 1. 递归扫描所有本地图片
  const localImages = [];
  function walk(dir) {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const fp = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name === "rejected") continue; walk(fp); continue; }
      if (!e.isFile()) continue;
      const ext = path.extname(e.name).toLowerCase();
      if (!LOCAL_IMAGE_EXTS.has(ext)) continue;
      const stat = fs.statSync(fp);
      if (stat.size < 200) continue;
      const dims = readLocalImageSize(fp, ext);
      if (!dims) continue;
      localImages.push({ path: fp, relPath: path.relative(absDir, fp), width: dims.width, height: dims.height, format: ext.replace('.', ''), sizeKb: Math.round(stat.size / 1024) });
    }
  }
  walk(absDir);
  console.log(`  扫描到 ${localImages.length} 张本地图片 (${absDir})`);
  if (localImages.length === 0) return [];

  // 2. 为每个 AI 任务匹配最佳本地图片（全局统一分配）
  const matched = [];

  // 🔑 按目标面积降序排序：1920×900 横幅 > 650×650 中图 > 210×210 图标
  //   —— 大图任务优先匹配大尺寸本地图，小图任务最后匹配（用户规则：从大到小）
  const sortedTasks = [...allAITasks].sort((a, b) => {
    const areaA = a.size.width * a.size.height;
    const areaB = b.size.width * b.size.height;
    return areaB - areaA;
  });

  // 获取某张本地图当前被使用次数（0=未使用）
  const usageOf = (imgPath) => usedLocalImages.get(imgPath) || 0;

  // 在给定候选列表中为任务选最佳图（尺寸约束 + 评分）
  function pickBest(candidates, targetW, targetH, purposeCats) {
    // 分类优先：先在同分类候选池内按尺寸评分；分类内无合适再回退全量
    const catPool = purposeCats && purposeCats.length
      ? candidates.filter(img => relPathHits(img.relPath, purposeCats))
      : [];
    const pools = catPool.length ? [catPool, candidates] : [candidates];
    for (const pool of pools) {
      let best = null, bestScore = -1;
      for (const img of pool) {
        const s = scoreLocalFit(img.width, img.height, targetW, targetH, MAX_AREA_RATIO);
        if (s > bestScore) { bestScore = s; best = img; }
      }
      if (bestScore >= 0) return best;
    }
    return null;
  }

  for (const task of sortedTasks) {
    const targetW = task.size.width;
    const targetH = task.size.height;

    // 🚨 匹配优先级（用户规则）:
    //   ① 未使用图（usage=0）优先 —— 保证每张图尽量只使用一次
    //   ② 未使用图找不到合适尺寸 → 从已使用图中按次数分级找：
    //      先用过 1 次的 → 再用过 2 次的 → … 尽量减少重复使用次数
    let best = null;
    let bestUsage = -1;

    // 第一轮：未使用图
    const unused = localImages.filter(img => usageOf(img.path) === 0);
    best = pickBest(unused, targetW, targetH, task.purposeCats);
    bestUsage = 0;

    // 第二轮起：分级复用（1 次 → 2 次 → …），直到找到或所有已用图都试过
    if (!best) {
      const maxUsage = Math.max(1, ...localImages.map(img => usageOf(img.path)));
      for (let level = 1; level <= maxUsage; level++) {
        const levelCandidates = localImages.filter(img => usageOf(img.path) === level);
        if (levelCandidates.length === 0) continue;
        const levelBest = pickBest(levelCandidates, targetW, targetH, task.purposeCats);
        if (levelBest) { best = levelBest; bestUsage = level; break; }
      }
    }

    if (!best) continue;

    // 3. 裁剪到精确目标尺寸(cover → center-crop,与 AI 生图后的裁剪逻辑完全一致)
    try {
      cropAndCompress(best.path, task.outFile, targetW, targetH, 85);
      const outStat = fs.statSync(task.outFile);
      const areaRatio = (best.width * best.height) / (targetW * targetH);
      const usageTag = bestUsage === 0 ? '' : `(复用第${bestUsage + 1}次,已用${bestUsage}次)`;
      console.log(`  📁 本地匹配${usageTag}: ${path.basename(task.outFile)} ← ${path.relative(absDir, best.path)} (${best.width}×${best.height} → ${targetW}×${targetH}, ${areaRatio.toFixed(1)}x, ${(outStat.size/1024).toFixed(0)}KB)`);
      usedLocalImages.set(best.path, (usedLocalImages.get(best.path) || 0) + 1);
      matched.push({
        globalIndex: task.globalIndex,
        outFile: task.outFile,
        localPath: best.path,
        localWidth: best.width,
        localHeight: best.height,
      });
    } catch (e) {
      console.log(`  ⚠️ 裁剪失败: ${path.basename(best.path)} — ${e.message?.slice(0, 60)}`);
    }
  }

  if (matched.length > 0) {
    const reuseCount = [...usedLocalImages.values()].filter(c => c > 1).length;
    const reuseMsg = reuseCount > 0 ? ` (其中 ${reuseCount} 张被复用)` : '';
    console.log(`  ✅ 本地匹配: ${matched.length} 张 → 已裁剪到目标尺寸,跳过 AI 生图${reuseMsg}`);
  } else {
    console.log(`  ⚙️ 无合适的本地图片(需至少一个维度≥目标尺寸且面积比≤${MAX_AREA_RATIO}),全部走 AI 生图`);
  }
  return matched;
}

/**
 * 评估本地图片与目标尺寸的匹配度。
 *
 * 条件（cover 等比适配，不变形，用户规则 v4.4）:
 *   - 只允许等比缩小后 cover 裁剪，**禁止放大**（目标任一维度大于原图 → 不可用）。
 *   - 面积比 > maxAreaRatio（严重冗余）→ 不可用。
 * 返回: 0~1 的分数(越高越匹配), -1 表示不合适
 *
 * 评分 = 宽高比相似度(50%) + 尺寸接近度(50%)
 */
function scoreLocalFit(localW, localH, targetW, targetH, maxAreaRatio) {
  // 🚨 禁止放大：任一维度不足即不可用（只裁剪/等比缩小，不能拉伸或放大）
  if (localW < targetW || localH < targetH) return -1;

  // 面积不能太大（等比缩小后裁剪丢失内容过多）
  const areaRatio = (localW * localH) / (targetW * targetH);
  if (areaRatio > maxAreaRatio) return -1;

  // 宽高比相似度: 越接近 1 越完美
  const targetAR = targetW / targetH;
  const localAR = localW / localH;
  const arSim = 1 - Math.min(Math.abs(localAR - targetAR) / targetAR, 1);

  // 尺寸评分: 用缩小冗余度衡量（downscale>=1），1x→1，2x→0.5，4x→0.25
  // 大图等比缩小仍可用（用户规则：先按比例缩小再裁剪）
  const downscale = Math.min(localW / targetW, localH / targetH);
  const sizeScore = 1 / downscale;

  // 宽高比权重更高（40% → 50%），因为等比缩小后裁剪更依赖宽高比匹配
  return arSim * 0.5 + sizeScore * 0.5;
}

/** 从文件头读取图片维度(按魔数检测,不依赖扩展名) */
function readLocalImageSize(filePath, ext) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(64);
    fs.readSync(fd, buf, 0, 64, 0);
    fs.closeSync(fd);

    // 按魔数(magic bytes)判断真实格式,忽略扩展名
    // PNG: \x89PNG
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) {
      if (buf.length < 24) return null;
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    // JPEG: \xFF\xD8 — 需要足够大的缓冲区读取(可能有大型ICC Profile)
    if (buf[0] === 0xFF && buf[1] === 0xD8) {
      // 尝试在64字节内找SOF,如果找不到则加大缓冲区
      const readJpegDims = (b) => {
        let i = 2;
        const limit = Math.min(b.length - 9, 8192);
        while (i < limit) {
          if (b[i] !== 0xFF) { i++; continue; }
          const marker = b[i + 1];
          if (marker === 0x00) { i += 2; continue; }
          if (marker === 0xC0 || marker === 0xC2) {
            return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
          }
          if (marker === 0xD9 || marker === 0xDA) break;
          const segLen = b.readUInt16BE(i + 2);
          if (segLen < 2) break;
          i += 2 + segLen;
        }
        return null;
      };
      let result = readJpegDims(buf);
      if (!result) {
        // 64字节不够,读取更大的缓冲区
        const bigBuf = Buffer.alloc(8192);
        try {
          const bigFd = fs.openSync(filePath, 'r');
          fs.readSync(bigFd, bigBuf, 0, 8192, 0);
          fs.closeSync(bigFd);
          result = readJpegDims(bigBuf);
        } catch { return null; }
      }
      return result;
    }
    // WebP: RIFF....WEBP
    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      if (buf.length < 30) return null;
      if (buf.toString('ascii', 12, 16) === 'VP8 ' && buf.length >= 30) {
        return { width: buf.readUInt16LE(26) & 0x3FFF, height: buf.readUInt16LE(28) & 0x3FFF };
      }
      if (buf.toString('ascii', 12, 16) === 'VP8L' && buf.length >= 25) {
        const b1 = buf[21], b2 = buf[22], b3 = buf[23], b4 = buf[24];
        return { width: 1 + ((b2 & 0x3F) << 8 | b1), height: 1 + ((b4 & 0x0F) << 10 | b3 << 2 | (b2 & 0xC0) >> 6) };
      }
      if (buf.toString('ascii', 12, 16) === 'VP8X' && buf.length >= 30) {
        return { width: (buf.readUInt8(24) | (buf.readUInt8(25) << 8) | (buf.readUInt8(26) << 16)) + 1, height: (buf.readUInt8(27) | (buf.readUInt8(28) << 8) | (buf.readUInt8(29) << 16)) + 1 };
      }
      return null;
    }
    // GIF: GIF89a or GIF87a
    if (buf.length >= 10) {
      const sig = buf.toString('ascii', 0, 6);
      if (sig === 'GIF89a' || sig === 'GIF87a') {
        return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
      }
    }
    return null;
  } catch { return null; }
}

// ════════════════════════════════════════════════════════════════
// uploadAndFill - 上传图片 + 填充 home.json + 保存
// ════════════════════════════════════════════════════════════════
async function uploadAndFill(meta, genResults, home, themeId, options = {}) {
  let totalUpload = 0, totalFilled = 0;
  const section = meta.section;

  if (genResults.length === 0) {
    console.log('  未成功生成任何图片,跳过此 section');
    return { tu: 0, tf: 0 };
  }

  // 上传(带重试)
  console.log(`  上传 ${genResults.length} 张图...`);
  const uploadResults = [];
  for (const gr of genResults) {
    if (gr.cached && gr.uploadedInfo) {
      uploadResults.push(gr);
      continue;
    }
    const bytes = fs.readFileSync(gr.outFile);
    require('./optimize-webp').assertWebpBuffer(bytes); // Valid small lossless icons may be less than 100 bytes.
    const b64 = bytes.toString('base64');
    const name = path.basename(gr.outFile);

    let uploaded = false;
    for (let attempt = 0; attempt <= UPLOAD_MAX_RETRIES; attempt++) {
      try {
        // v6.95：本地文件 → 方式一（base64）；若为 URL 必须用方式二 img_url（docs/base-images/upload.md）
        const r = await api.post('/api/skill/base-image/upload', {
          image_base64encode: b64,
          image_name: name,
          group_type: 'diy',
        });
        if (r.code === 200 && r.data && r.data.path) {
          console.log(`  ✅ ${name} → ${r.data.path}`);
          const uploadedInfo = {
            path: r.data.path,
            width: r.data.width,
            height: r.data.height,
            ratio: r.data.ratio,
          };
          gr.uploadedInfo = uploadedInfo;
          uploadResults.push({ ...gr, uploadedInfo });
          totalUpload++; uploaded = true;
          break;
        } else {
          if (attempt < UPLOAD_MAX_RETRIES) {
            console.log(`  🔄 上传重试 ${attempt+1}/${UPLOAD_MAX_RETRIES}: ${name} (${r.message})`);
          } else {
            console.log(`  ❌ ${name}: ${r.message}`);
          }
        }
      } catch (e) {
        if (attempt < UPLOAD_MAX_RETRIES) {
          console.log(`  🔄 上传重试 ${attempt+1}/${UPLOAD_MAX_RETRIES}: ${name} (${e.message?.slice(0,80)})`);
        } else {
          console.log(`  ❌ ${name}: ${e.message}`);
        }
      }
      // 重试前短暂等待
      if (attempt < UPLOAD_MAX_RETRIES && !uploaded) {
        syncSleep(2000);
      }
    }
  }

  if (uploadResults.length !== genResults.length) throw Error('Not all reviewed slots uploaded; do not save a partially replaced section');

  // 填充图片值到正确位置
  for (const ur of uploadResults) {
    const imgVal = makeImageValue(ur.uploadedInfo);
    if (ur.blockKey) {
      section.blocks[ur.blockKey].settings[ur.field] = imgVal;
      console.log(`  📝 blocks.${ur.blockKey}.settings.${ur.field} = ${ur.uploadedInfo.path}`);
    } else {
      section.settings[ur.field] = imgVal;
      console.log(`  📝 settings.${ur.field} = ${ur.uploadedInfo.path}`);
    }
    totalFilled++;
  }

  // 补全 block 缺字段
  if (section.blocks) {
    for (const [bk, block] of Object.entries(section.blocks)) {
      const defaults = getBlockDefaults(section.type, block.type);
      if (defaults) {
        for (const [dk, dv] of Object.entries(defaults)) {
          if (!(dk in block.settings)) {
            block.settings[dk] = JSON.parse(JSON.stringify(dv));
          }
        }
      }
    }
  }

  if (options.deferSave) return { tu: totalUpload, tf: totalFilled };

  // 保存
  const saveResult = await api.post('/api/skill/theme-liquid/save-file-content', {
    theme_id: themeId,
    dir_name: 'templates',
    file_name: 'home.json',
    file_content: JSON.stringify(home),
  });
  console.log(`  💾 保存: ${saveResult.code === 200 ? 'OK' : 'FAIL -- ' + saveResult.message}`);

  // 🚨 回读验证:确认图片路径已写入
  if (saveResult.code === 200) {
    const reRead = await fileCache.getFresh(themeId, 'templates', 'home.json', { force: true });
    {
      const rr = JSON.parse(reRead.content);
      const rs = rr.sections[meta.key];
      if (rs) {
        let verifyOk = 0, verifyFail = 0;
        for (const ur of uploadResults) {
          const expected = ur.uploadedInfo.path;
          let actual = '';
          if (ur.blockKey) {
            actual = rs.blocks?.[ur.blockKey]?.settings?.[ur.field]?.src || '';
            if (actual !== expected) {
              console.log(`  🔴 回读失败: blocks.${ur.blockKey}.${ur.field} 期望=${expected} 实际=${actual || '(空)'}`);
              verifyFail++;
            } else { verifyOk++; }
          } else {
            actual = rs.settings?.[ur.field]?.src || '';
            if (actual !== expected) {
              console.log(`  🔴 回读失败: settings.${ur.field} 期望=${expected} 实际=${actual || '(空)'}`);
              verifyFail++;
            } else { verifyOk++; }
          }
        }
        if (verifyOk > 0) console.log(`  ✅ 回读验证: ${verifyOk} 张通过${verifyFail > 0 ? ', ' + verifyFail + ' 张失败' : ''}`);
        if (verifyFail > 0) {
          // 回读失败 → 重试保存一次
          console.log(`  🔄 回读失败,重试保存...`);
          const retrySave = await api.post('/api/skill/theme-liquid/save-file-content', {
            theme_id: themeId, dir_name: 'templates', file_name: 'home.json',
            file_content: JSON.stringify(home),
          });
          console.log(`  💾 重试保存: ${retrySave.code === 200 ? 'OK' : 'FAIL'} `);
        }
      }
    }
  }

  return { tu: totalUpload, tf: totalFilled };
}

// ════════════════════════════════════════════════════════════════
// 图标来源：Iconify（三方）→ AI 生图 → 本地图（rules #80，禁止自生成几何图标）
// ════════════════════════════════════════════════════════════════

/** 图标 AI 生图提示词：扁平线性单主体图标，透明背景，禁止几何占位与文字 */
function buildIconPrompt(sectionType, blockTitle, imgInfo) {
  const subject = (blockTitle || sectionType || 'icon').replace(/\s+\d+$/, '').trim();
  return `minimal flat line icon of ${subject}, single subject, centered, transparent background, consistent stroke, e-commerce icon style, no text, no letters, no watermark, no photo, no 3d, no gradient`;
}

async function tryIconify(title, width, height, outFile, colorScheme, wordIdx, usedKws) {
  try {
    const { generateIcon } = require('../iconify/search');
    // 根据 section 配色方案名推断图标颜色（启发式匹配，无需硬编码全量）
    const name = (colorScheme || '').toLowerCase();
    let color = '666'; // 默认灰
    if (name.includes('neon') || name.includes('cyan')) color = '00E5FF';
    else if (name.includes('green') || name.includes('mint')) color = '5B9A7C';
    else if (name.includes('rose') || name.includes('pink') || name.includes('blush')) color = 'D46A8B';
    else if (name.includes('gold') || name.includes('champagne') || name.includes('warm')) color = 'C8965C';
    else if (name.includes('brown') || name.includes('wood') || name.includes('pine')) color = '8B6914';
    else if (name.includes('blue') || name.includes('ocean')) color = '4488CC';
    else if (name.includes('purple') || name.includes('violet') || name.includes('lavender')) color = '9B59B6';
    else if (name.includes('red') || name.includes('wine') || name.includes('crimson')) color = 'C0392B';
    else if (name.includes('dark') || name.includes('black') || name.includes('noir') || name.includes('night')) color = 'AAAAAA';
    else if (name.includes('white') || name.includes('cream') || name.includes('light')) color = '555555';
    return await generateIcon(title, width, outFile, color, height, wordIdx, usedKws);
  } catch (e) { return false; }
}

function isReplaceableImage(val) {
  if (!val || typeof val !== 'object' || !('src' in val)) return false;
  const src = val.src;
  if (!src || src === '') return true;  // 空图片
  if (typeof src === 'string' && (src.startsWith('http://') || src.startsWith('https://'))) return true;  // 外部 URL
  return false;
}

/**
 * 扫描 section 中所有需替换的 image_picker 字段(空 src 或 demo URL)
 *
 * ⚠️ 关键:字段名从 block-image-fields.js 的映射表中获取,
 *   而不是从 section.settings 或 block.settings 的现有 key 去猜。
 *
 *   这是因为 schema 中定义的属性 id 才是权威来源,
 *   某些现存 block 可能缺字段或字段名不完整,
 *   但我们需要按 schema 定义去匹配。
 *
 *   查找顺序:
 *   1. SECTION_IMAGE_FIELDS[sectionType] → section 级图片字段
 *   2. BLOCK_IMAGE_FIELDS[sectionType][blockType] → block 级图片字段
 *
 * @param {object} section - home.json 中的 section 对象
 * @param {string} sectionKey - section 在 home.json 中的 key
 * @returns {Array<{scope,field,blockKey,type}>}
 */
function findEmptyImages(section, sectionKey) {
  const results = [];

  // 🚨 Section 级 icon 跳过: 检查 BLOCK_ICON_SKIP（identity-aware）
  const iconSkip = (getBlockIconSkip(_THEME_IDENTITY) || {})[section.type];

  // 1. Section 级别的 settings 中的 image_picker 字段(从 identity-aware 映射表获取)
  const sectionFields = getSectionImageFields(_THEME_IDENTITY)[section.type];
  let sectionFound = 0;
  if (sectionFields && sectionFields.length > 0) {
    for (const key of sectionFields) {
      const val = section.settings?.[key];
      if (val && typeof val === 'object' && 'src' in val && isReplaceableImage(val)) {
        results.push({ scope: `${sectionKey}/settings`, field: key, blockKey: null, type: section.type });
        sectionFound++;
      }
    }
  }
  if (sectionFound > 0) {
    console.log(`    🔍 ${sectionKey}: section-level ${sectionFound} 空图片字段 (${sectionFields.join(', ')})`);
  }

  // 2. Block 级别的 settings 中的 image_picker 字段(从 identity-aware 映射表获取)
  const sectionMap = getBlockImageFields(_THEME_IDENTITY)[section.type];
  if (sectionMap && section.blocks) {
    let blockFound = 0;
    for (const [blockKey, block] of Object.entries(section.blocks)) {
      const blockFieldNames = sectionMap[block.type];
      if (!blockFieldNames || blockFieldNames.length === 0) {
        continue;
      }

      for (const fieldName of blockFieldNames) {
        // 🚨 BLOCK_ICON_SKIP: 跳过指定 block type 的 icon 字段
        if (iconSkip && iconSkip.has(fieldName)) {
          continue;
        }
        const val = block.settings?.[fieldName];
        if (val && typeof val === 'object' && 'src' in val && isReplaceableImage(val)) {
          results.push({
            scope: `${sectionKey}/blocks/${blockKey}`,
            field: fieldName,
            blockKey,
            type: block.type,
          });
          blockFound++;
        }
      }
    }
    if (blockFound > 0) {
      console.log(`    🔍 ${sectionKey}: block-level ${blockFound} 空图片字段`);
    }
  }

  return results;
}

/**
 * 推荐尺寸(按 section type + field name + 模版 identity)
 * 在 main() 末尾设置 _THEME_IDENTITY 可在运行时更新
 */
let _THEME_IDENTITY = null;
function setThemeIdentity(id) { _THEME_IDENTITY = id; }

function getRecommendedSize(sectionType, field) {
  // 内部函数：尝试用指定 identity + sectionType 查找，同时尝试 block 级和 section 级
  function tryIdentity(identity) {
    // 尝试1：传 sectionType 作为 blockType（兼容旧调用，很多 block 级的 key 是 sectionType 本身）
    let sz = identityAwareSize(identity, sectionType, sectionType, field);
    if (sz) return sz;
    // 尝试2：section 级
    sz = identityAwareSize(identity, sectionType, null, field);
    if (sz) return sz;
    // 尝试3：用所有已知 block type 遍历（针对 icon-box 等 blockName != sectionType 的情况）
    const identityDB = require('./image-sizes').IDENTITY_MAP;
    const db = identityDB[identity];
    if (db && db.block && db.block[sectionType]) {
      for (const [blockType, fields] of Object.entries(db.block[sectionType])) {
        if (fields[field] !== undefined) {
          return fields[field];
        }
      }
    }
    return null;
  }
  
  // 优先用 identity-aware 查询
  if (_THEME_IDENTITY) {
    const sz = tryIdentity(_THEME_IDENTITY);
    if (sz) return { width: sz.w, height: sz.h };
  }
  
  // 备选：B2C
  let sz = tryIdentity('new_default_theme');
  if (sz) return { width: sz.w, height: sz.h };
  
  // 兜底 B2B
  sz = tryIdentity('new_default_theme_b2b');
  if (sz) return { width: sz.w, height: sz.h };

  return { width: 1200, height: 800 }; // 默认值
}

/**
 * 生成类型(传给 genImage 的 type 参数)
 */
function getGenType(sectionType) {
  const typeMap = {
    slider: 'banner', banner_with_slider: 'banner', 'image-with-text-2': 'banner',
    'image-with-text-1': 'product', 'image-with-text': 'product', collection_list: 'product',
    featured_product_slider: 'product',
    icon_box: 'general', brand_list: 'general', testimonials: 'general',
    gallery: 'general', collage_tabs: 'general', collection_tabs: 'general',
    press: 'general', scrolling_promotion: 'general',
    // B2B birox
    multiple_image_with_text_list: 'product',
    'image-overlay-content-1': 'banner', 'image-overlay-content-2': 'banner',
    'background-slider': 'banner', 'feature-hero': 'banner',
    'collapsible-tabs': 'general', 'testimonials-2': 'general',
  };
  return typeMap[sectionType] || 'general';
}

/**
 * 从 section 实际文案中提取产品语境(用于 Prompt)
 * 优先读取用户填写的内容(title/heading/subheading/text),
 * 而非 WaiMaoYa 后台的 section 类型名("幻灯片"等)。
 */
function extractProductContext(section) {
  const parts = [];
  const add = (s) => { if (s) parts.push(s.trim().replace(/<br>/gi, ' ').replace(/<[^>]+>/g, ' ')); };

  // Section-level content fields
  const ss = section.settings || {};
  add(ss.title?.text);
  add(ss.subtitle?.text);
  add(ss.heading?.text);
  add(ss.subheading?.text);

  // Block-level content (slider slides, rich-text blocks, etc.)
  if (section.blocks) {
    for (const [, b] of Object.entries(section.blocks)) {
      const bs = b.settings || {};
      add(bs.title?.text);
      add(bs.subheading?.text);
      add(bs.heading?.text);
      add(bs.text?.text);
    }
  }

  // Fallback to section name if nothing found
  if (parts.length === 0) {
    const name = ss.name?.text || '';
    if (name && !/^[\u4e00-\u9fff]+$/.test(name)) parts.push(name); // skip Chinese-only admin labels
  }

  // Deduplicate and take first 80 chars
  const seen = new Set();
  const unique = parts.filter(p => { const l = p.toLowerCase(); if (seen.has(l)) return false; seen.add(l); return true; });
  return unique.join(' | ').substring(0, 200);
}

/**
 * 从装修卡片文案中提取"语义角度"（用于图片 prompt 的图文相关性）
 * 优先取当前图片所属 block 的标题/文本，其次取 section 的 heading/subheading
 */
function extractSectionAngle(section, blockKey) {
  const clean = (s) => (s || '').replace(/<br>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (blockKey && section.blocks && section.blocks[blockKey]) {
    const bs = section.blocks[blockKey].settings || {};
    const bt = clean(bs.title && bs.title.text) || clean(bs.heading && bs.heading.text) || clean(bs.subheading && bs.subheading.text) || clean(bs.text && bs.text.text);
    if (bt) return bt.slice(0, 80);
  }
  const ss = section.settings || {};
  const sh = clean(ss.heading && ss.heading.text) || clean(ss.subheading && ss.subheading.text) || clean(ss.subtitle && ss.subtitle.text) || clean(ss.title && ss.title.text);
  return sh ? sh.slice(0, 80) : '';
}

/**
 * 为每一张 AI 图片生成差异化 prompt
 * 四层结构（跨境独立站视角）：
 *   ① 店铺品类锚点（--product / 卡片文案）— 图片永远围绕商城主营品类
 *   ② 卡片文案语义角度（block 标题 > section 标题）— 图文强相关
 *   ③ 视觉差异化（角度/光照/背景/氛围/产品变体）— 同卡多图不雷同、卡间有差异
 *   ④ 主题配色（colorGuide）— 与模版整体风格一致
 */
function buildPrompt(sectionType, imgInfo, idx, total, section, productContext) {
  const colorScheme = section.settings?.color_scheme || '';
  const colorGuide = buildColorGuide(colorScheme);
  const context = extractProductContext(section);
  // ① 店铺品类锚点：优先用户明确的商品描述（铁律 B.9），其次卡片文案，兜底 section 类型
  const subject = productContext || context || sectionType;
  // ② 卡片文案语义角度：当前图片所属 block 的标题/文本 > section 标题
  const angle = extractSectionAngle(section, imgInfo.blockKey);
  const anglePhrase = angle ? `, visually conveying the story of "${angle}"` : '';
  const noText = 'no text, no logos, no watermarks, no letters, no typography';
  const noWhite = 'no plain white background';

  // 🏪 电商品质锚点（含跨境独立站定位）
  const ecomQuality = 'professional e-commerce product photography, high resolution, sharp focus, commercial use, centered subject, clean presentation, 8k detail, photorealistic rendering, designed for an international cross-border online store';

  // 🛒 产品变体（同卡多图差异化：款式/材质/颜色轮换）
  const productVariants = generateProductVariants(subject, idx, total);
  const variedSubject = productVariants || subject;

  // 🔍 产品真实性
  const productAccuracy = `the ${variedSubject} must be photorealistic and authentic, every functional feature and detail of the product clearly visible and true to life, not abstract, not symbolic, not cartoon`;

  const seed = idx * 7 + total;
  const angles = [
    'front-facing centered composition',
    '45-degree angled perspective',
    'top-down flat lay overhead view',
    'close-up macro detail shot',
    'wide-angle environmental composition',
    'low angle hero perspective',
    'side profile silhouette view',
    'dynamic diagonal arrangement',
  ];
  const lightings = [
    'warm golden directional lighting from upper right',
    'cool crisp studio lighting with soft highlights',
    'dramatic low-key lighting with deep shadows',
    'soft diffused natural window light',
    'neon accent rim lighting on dark backdrop',
    'golden hour sunset glow from behind',
    'clean even commercial lighting',
    'moody cinematic lighting with lens flare',
  ];
  const backgrounds = [
    'dark shadow zone on the left for text overlay',
    'clean gradient backdrop fading to corners',
    'textured matte surface with subtle reflections',
    'lifestyle scene with blurred depth of field',
    'minimalist solid color backdrop',
    'reflective glossy surface with light streaks',
    'organic textured surface with natural shadows',
    'dark shadow area at the bottom for text',
  ];
  const atmospheres = [
    'editorial magazine quality, premium aesthetic',
    'cinematic movie poster style, dramatic',
    'minimalist modern, clean and sophisticated',
    'luxurious high-end retail display',
    'tech-forward futuristic product showcase',
    'warm inviting lifestyle photography',
    'bold artistic creative composition',
    'sleek professional commercial photography',
  ];

  const angle_ = angles[seed % angles.length];
  const lighting = lightings[(seed + 1) % lightings.length];
  const bg = backgrounds[(seed + 2) % backgrounds.length];
  const atmosphere = atmospheres[(seed + 3) % atmospheres.length];

  const diversityPrompt = `${angle_}, ${lighting}, ${bg}, ${atmosphere}, ${ecomQuality}, ${productAccuracy}`;
  const base = `${variedSubject}${anglePhrase}, `;

  if (sectionType === 'slider' || sectionType === 'banner-with-slider') {
    if (imgInfo.field === 'background') {
      return `${base}${diversityPrompt}, ${colorGuide}, hero banner, ${noText}, ${noWhite}`;
    }
    if (imgInfo.field === 'mb_background') {
      return `${variedSubject}${anglePhrase}, close-up detail, portrait orientation, ${lighting}, ${colorGuide}, mobile product photography, ${ecomQuality}, ${productAccuracy}, ${noText}, ${noWhite}`;
    }
  }
  if (sectionType === 'icon-box') {
    const blockTitle = (section.blocks && imgInfo.blockKey)
      ? (section.blocks[imgInfo.blockKey]?.settings?.title?.text || '')
      : '';
    const sectionHeading = section.settings?.heading?.text || '';
    const iconContext = [blockTitle, sectionHeading].filter(Boolean).join(' - ') || variedSubject;
    const photoStyle = `${iconContext} product photography, ${lighting}, ${colorGuide}, clean studio lighting, professional e-commerce style, ${productAccuracy}, ${noText}, ${noWhite}`;
    return photoStyle;
  }
  if (sectionType === 'gallery') {
    return `${base}${atmosphere}, ${angle_}, ${lighting}, ${colorGuide}, ${productAccuracy}, ${noText}, ${noWhite}`;
  }
  if (sectionType === 'testimonials') {
    return `professional friendly portrait, ${lighting}, ${colorGuide}, square headshot, ${productAccuracy}, ${noText}, ${noWhite}`;
  }
  if (sectionType === 'image-with-text' || sectionType === 'image-with-text-1') {
    return `${base}${atmosphere}, ${angle_}, ${lighting}, ${colorGuide}, ${productAccuracy}, ${noText}, ${noWhite}`;
  }
  if (sectionType === 'image-with-text-2') {
    if (imgInfo.field === 'image')
      return `${base}${diversityPrompt}, ${colorGuide}, hero banner, ${noText}, ${noWhite}`;
    if (imgInfo.field === 'mb_image')
      return `${variedSubject}${anglePhrase}, close-up hero portrait mobile, ${lighting}, ${colorGuide}, ${productAccuracy}, ${noText}, ${noWhite}`;
  }
  if (sectionType === 'scrolling-promotion') {
    return `${base}decorative scene, horizontal, ${lighting}, ${colorGuide}, clean backdrop, ${productAccuracy}, ${noText}, ${noWhite}`;
  }
  if (sectionType === 'rich-text') {
    return `subtle ${variedSubject}${anglePhrase} texture background, gradient, ${colorGuide}, abstract decorative, ${productAccuracy}, ${noText}, ${noWhite}`;
  }
  if (sectionType === 'collection-list' || sectionType === 'collection_list') {
    return `${base}${angle_}, ${lighting}, ${colorGuide}, professional e-commerce, ${productAccuracy}, ${noText}, ${noWhite}`;
  }
  if (sectionType === 'custom-content' || sectionType === 'custom_content') {
    const blockTitle = Object.values(section.blocks || {}).find(b => b.settings?.title)?.settings?.title?.text || '';
    const sectionCtx = blockTitle ? `for "${blockTitle}" section` : '';
    return `${variedSubject}${anglePhrase} ${sectionCtx} decorative image, ${diversityPrompt}, ${colorGuide}, ${productAccuracy}, ${noText}, ${noWhite}`;
  }
  if (sectionType === 'press') {
    return `${variedSubject}${anglePhrase} brand logo style, ${lighting}, ${colorGuide}, ${productAccuracy}, ${noText}, ${noWhite}`;
  }
  if (sectionType === 'banner-with-slider') {
    return `${variedSubject}${anglePhrase} product slide, ${diversityPrompt}, ${colorGuide}, ${productAccuracy}, ${noText}, ${noWhite}`;
  }

  return `${base}${diversityPrompt}, ${colorGuide}, professional e-commerce, ${noText}, ${noWhite}`;
}

/**
 * 为每张图生成不同的产品变体描述，避免所有图都生成同一种产品
 * 从产品关键词中提取子类/材质/风格/颜色变体，轮换使用
 */
function generateProductVariants(subject, idx, total) {
  if (!subject || subject.length < 3) return null;
  const s = subject.toLowerCase();

  // 常见产品变体搭配（材质+风格+颜色轮换）
  const materials = [
    'premium matte', 'glossy finish', 'carbon fiber texture',
    'brushed metal', 'soft silicone', 'genuine leather',
    'transparent crystal', 'frosted glass', 'woven fabric',
  ];
  const styles = [
    'minimalist sleek', 'bold rugged', 'elegant luxury',
    'sporty dynamic', 'vintage retro', 'futuristic tech',
    'artistic handcrafted', 'industrial durable', 'classic timeless',
  ];
  const colors = [
    'deep black', 'pure white', 'rose gold',
    'midnight blue', 'emerald green', 'coral pink',
    'gunmetal gray', 'champagne gold', 'neon accent',
  ];

  // 用 seed 选择不同的材质/风格/颜色变体
  const seed = idx * 13 + total;
  const material = materials[seed % materials.length];
  const style = styles[(seed + 4) % styles.length];
  const color = colors[(seed + 8) % colors.length];

  return `${style} ${subject} with ${material}, ${color} tone`;
}

function buildColorGuide(colorScheme) {
  const key = (colorScheme || '').toLowerCase();
  if (key.includes('ocean') || key.includes('blue') || key.includes('sea') || key.includes('wave'))
    return 'ocean blues, aqua teal, sandy beige, white foam, deep navy accents, tropical turquoise';
  if (key.includes('pink') || key.includes('rose') || key.includes('blush') || key.includes('dream'))
    return 'soft pinks, dusty rose, blush tones, cream white, warm coral accents';
  if (key.includes('brown') || key.includes('cognac') || key.includes('leather') || key.includes('warm'))
    return 'warm earthy browns, rich cognac leather, cream and ivory accents, golden amber highlights';
  if (key.includes('dark') || key.includes('black') || key.includes('noir') || key.includes('night'))
    return 'dark charcoal tones, deep shadows, moody lighting, subtle warm highlights';
  if (key.includes('green') || key.includes('forest') || key.includes('nature'))
    return 'forest greens, earthy olive, natural wood tones, cream white, warm organic';
  if (key.includes('red') || key.includes('wine') || key.includes('burgundy') || key.includes('crimson'))
    return 'deep burgundy wine, rich crimson, dusty rose, dark shadow, warm golden accents';
  if (key.includes('purple') || key.includes('violet') || key.includes('lavender'))
    return 'soft lavender purple, deep violet accents, cream white, subtle silver highlights';
  if (key.includes('gold') || key.includes('yellow') || key.includes('amber') || key.includes('orange'))
    return 'warm golden amber, honey yellow, cream white, soft beige, rich bronze accents';
  // 语义兜底：常见 key 名（default/scheme/footer/badge）
  if (key === 'default' || key.startsWith('scheme')) return 'warm neutral palette, soft cream and beige, subtle warm highlights, gentle contrast';
  if (key.includes('footer')) return 'deep navy slate, muted steel, soft cream accents, premium dark finish';
  if (key.includes('badge')) return 'vivid accent color, saturated brand highlight, clean high contrast';
  return 'professional clean lighting, balanced neutral tones, warm highlights, soft shadows';
}

// ════════════════════════════════════════════════════════════════
// assignCollectionDataSelects - 填充空的 collection 数据选择字段
// ════════════════════════════════════════════════════════════════
// root cause: decorate-images.js 只处理图片字段,不处理 data-select 字段
// 示例模版的 collection 字段 id=""(空),导致卡片无商品显示
// 此函数扫描所有 section 的空 collection 字段,自动分配最近的专辑
async function assignCollectionDataSelects(home, themeId) {
  // 🚨 铁律:扫描 ALL settings 字段中任何包含 section_item_type 的对象
  // 不再硬编码字段名,而是通过 section_item_type 值来判断类型
  // 这样不会遗漏 blog、brand、product 等非标准 data-select 字段

  // 1. 收集所有空的 data-select 字段(任何包含 section_item_type 且 param.id 为空的对象)
  const emptySelects = [];

  for (const [key, section] of Object.entries(home.sections)) {
    // Section-level: 遍历所有 settings 的 object 值
    if (section.settings) {
      for (const [fk, fv] of Object.entries(section.settings)) {
        if (fv && typeof fv === 'object' && fv.section_item_type) {
          const id = fv.section_item_param?.id;
          if (!id && id !== 0) {
            emptySelects.push({
              sectionKey: key, level: 'section', field: fk,
              itemType: fv.section_item_type, path: `settings.${fk}`
            });
          }
        }
      }
    }
    // Block-level: 遍历所有 block 的 settings
    if (section.blocks) {
      for (const [bk, block] of Object.entries(section.blocks)) {
        if (block.settings) {
          for (const [fk, fv] of Object.entries(block.settings)) {
            if (fv && typeof fv === 'object' && fv.section_item_type) {
              const id = fv.section_item_param?.id;
              if (!id && id !== 0) {
                emptySelects.push({
                  sectionKey: key, blockKey: bk, level: 'block', field: fk,
                  itemType: fv.section_item_type, path: `blocks.${bk}.settings.${fk}`
                });
              }
            }
          }
        }
      }
    }
  }

  if (emptySelects.length === 0) {
    console.log('  ✅ 所有 data-select 字段已填充');
    return 0;
  }

  // 按 section_item_type 分组
  const byType = {};
  for (const es of emptySelects) {
    if (!byType[es.itemType]) byType[es.itemType] = [];
    byType[es.itemType].push(es);
  }

  console.log(`  🔍 发现 ${emptySelects.length} 个空的 data-select 字段 (${Object.keys(byType).length} 种类型):`);
  for (const [t, arr] of Object.entries(byType)) {
    console.log(`     ${t}: ${arr.length} 个`);
  }

  // 2. 为每种 section_item_type 查找匹配的资源
  const resourceCache = {};
  let filled = 0;

  for (const [itemType, selects] of Object.entries(byType)) {
    // Product collections
    if (itemType === 'product_collection' || itemType === 'product_collection_products') {
      if (!resourceCache.productColls) {
        try {
          const r = await api.get('/api/skill/product-collection/list?pageNum=1&pageSize=100');
          resourceCache.productColls = (r.code === 200 ? (r.data?.list || []) : []).sort((a, b) => (b.id || 0) - (a.id || 0));
        } catch (e) {
          console.log(`  ⚠️ 获取产品专辑失败: ${(e.message || e).slice(0, 80)}`);
          resourceCache.productColls = [];
        }
      }
      if (resourceCache.productColls.length === 0) {
        console.log(`  ⚠️ 没有可用的产品专辑,跳过 ${itemType}`);
        continue;
      }
      // v5.3: 专辑商品数量门槛（featured-collection/collection-list 绑定前补齐到 ≥6）
      const ensuredColls = new Set();

      for (const es of selects) {
        const target = getSelectTarget(home, es);
        if (!target) continue;
        // 语义匹配: 优先按卡片标题(heading/title)匹配最相关专辑,回退最高 ID
        const bestColl = matchCollectionByTitle(home, es, resourceCache.productColls) || resourceCache.productColls[0];
        if (!ensuredColls.has(bestColl.id)) {
          ensuredColls.add(bestColl.id);
          try {
            const ec = await ensureCollectionCount(bestColl.id, 6);
            if (ec.degraded) console.log('  ⚠️ 专辑商品 <6（已补齐 ' + ec.added + ' 个，仍不足）→ 待补充真实商品，featured 卡片商品数偏少');
            else console.log('  ✅ 专辑商品数达标: ' + ec.count + ' 个');
          } catch (e) { console.log('  ⚠️ 专辑补齐异常: ' + (e.message || '').slice(0, 80)); }
        }
        // v6.70: 经 data-select.js 唯一入口写入规范格式（type/param{id,title,handle}/data=""）
        const builtColl = ds.buildCollectionSelector(bestColl, itemType === 'product_collection_products' ? 'products' : 'list');
        target.section_item_type = builtColl.section_item_type;
        target.section_item_param = builtColl.section_item_param;
        target.section_item_data = builtColl.section_item_data;
        console.log(`    ✅ ${es.path} = ${es.itemType} → id=${bestColl.id} (${bestColl.title || bestColl.name})`);
        filled++;
      }
    }
    // Blog collections
    else if (itemType === 'blog_collection_articles') {
      if (!resourceCache.blogColls) {
        try {
          const r = await api.post('/api/skill/blog-collection/list', { pageNum: 1, pageSize: 100 });
          resourceCache.blogColls = (r.code === 200 ? (r.data?.list || []) : []).sort((a, b) => (b.id || 0) - (a.id || 0));
        } catch (e) {
          console.log(`  ⚠️ 获取博客专辑失败: ${(e.message || e).slice(0, 80)}`);
          resourceCache.blogColls = [];
        }
      }
      if (resourceCache.blogColls.length === 0) {
        console.log(`  ⚠️ 没有可用的博客专辑,跳过 ${itemType}`);
        continue;
      }
      // v5.3: 博客文章数量门槛（<4 时警告并要求补文；blog 选择器必须勾选）
      let bestBlog = resourceCache.blogColls[0];
      try {
        const art = await api.post('/api/skill/blog-article/list', { pageNum: 1, pageSize: 100 });
        const arts = (art.code === 200 ? (art.data?.list || []) : []).filter((a) => a.publish_status === 1 || a.status === 1 || a.is_publish === 1);
        const withColl = arts.filter((a) => String(a.blog_collection_id || a.collection_id || '') === String(bestBlog.id));
        const cnt = withColl.length || arts.length;
        if (cnt < 4) {
          console.log('  ⚠️ 博客文章不足 4 篇（当前 ' + cnt + ' 篇）→ 需按博客专辑主题补文至 ≥4（AI 生成或手动创建）');
          const alt = resourceCache.blogColls.find((b) => { const n = arts.filter((a) => String(a.blog_collection_id || a.collection_id || '') === String(b.id)).length; return n >= 4; });
          if (alt) bestBlog = alt;
        } else {
          console.log('  ✅ 博客文章数达标: ' + cnt + ' 篇');
        }
      } catch (e) { console.log('  ⚠️ 博客文章数校验异常: ' + (e.message || '').slice(0, 80)); }
      console.log(`  📝 博客专辑 → 使用 ID=${bestBlog.id} (${bestBlog.title || bestBlog.name})`);

      for (const es of selects) {
        const target = getSelectTarget(home, es);
        if (!target) continue;
        // v6.70: 经 data-select.js 唯一入口写入规范格式
        const builtBlog = ds.buildBlogSelector(bestBlog);
        target.section_item_type = builtBlog.section_item_type;
        target.section_item_param = builtBlog.section_item_param;
        target.section_item_data = builtBlog.section_item_data;
        console.log(`    ✅ ${es.path} = ${es.itemType} → id=${bestBlog.id}`);
        filled++;
      }
    }
    // Brand data-selects - skip (品牌需要预先创建,无法自动填充)
    else if (itemType === 'brand') {
      console.log(`  ⏭ 跳过 ${itemType}: 品牌需要人工指定`);
    }
    // Product data-selects - 从商品列表中均匀分配(lookbook/testimonials 等 section 使用)
    else if (itemType === 'product') {
      if (!resourceCache.products) {
        try {
          const r = await api.get('/api/skill/product/list?pageNum=1&pageSize=100');
          resourceCache.products = (r.code === 200 ? (r.data?.list || []) : []).filter(p => p && p.id);
        } catch (e) {
          console.log(`  ⚠️ 获取商品列表失败: ${(e.message || e).slice(0, 80)}`);
          resourceCache.products = [];
        }
      }
      if (resourceCache.products.length === 0) {
        console.log(`  ⚠️ 没有可用的商品,跳过 ${itemType}`);
        continue;
      }
      console.log(`  🛒 商品选择 → ${resourceCache.products.length} 个可用,均匀分配 ${selects.length} 个字段`);

      for (let i = 0; i < selects.length; i++) {
        const es = selects[i];
        const p = resourceCache.products[i % resourceCache.products.length];
        const target = getSelectTarget(home, es);
        if (!target) continue;
        // v6.70: 经 data-select.js 唯一入口写入规范格式（id 渲染时平台自动注入商品数据）
        const builtProd = ds.buildProductSelector(p);
        target.section_item_type = builtProd.section_item_type;
        target.section_item_param = builtProd.section_item_param;
        target.section_item_data = builtProd.section_item_data;
        console.log(`    ✅ ${es.path} = ${es.itemType} → product_id=${p.id}`);
        filled++;
      }
    }
    // Unknown types - warn but don't crash
    else {
      console.log(`  ⚠️ 未知 data-select 类型 "${itemType}" - 跳过 ${selects.length} 个字段`);
    }
  }

  // 3. 保存
  if (filled > 0) {
    console.log(`  💾 保存 data-select 分配 (${filled} 个字段)...`);
    const saveResult = await api.post('/api/skill/theme-liquid/save-file-content', {
      theme_id: themeId,
      dir_name: 'templates',
      file_name: 'home.json',
      file_content: JSON.stringify(home),
    });
    console.log(`  ${saveResult.code === 200 ? '✅' : '❌'} data-select 分配已保存`);
  }

  return filled;
}

/**
 * 根据 select descriptor 获取对应的 settings 对象
 */
function getSelectTarget(home, es) {
  const section = home.sections[es.sectionKey];
  if (!section) return null;
  if (es.level === 'section') {
    return section.settings?.[es.field] || null;
  }
  if (es.level === 'block' && es.blockKey) {
    return section.blocks?.[es.blockKey]?.settings?.[es.field] || null;
  }
  return null;
}

/**
 * 按卡片标题语义匹配最相关的专辑
 * 标题来源: section heading/subheading/title > block title
 * 匹配规则: 标题包含专辑名 / 专辑名包含标题 / 标题关键词(空格分词)任一命中专辑名
 * 匹配失败返回 null → 调用方回退最高 ID 专辑
 */
function matchCollectionByTitle(home, es, colls) {
  const section = home.sections[es.sectionKey];
  if (!section || !Array.isArray(colls) || colls.length === 0) return null;

  let title = '';
  const clean = (v) => (v && typeof v === 'object' && typeof v.text === 'string')
    ? v.text.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
    : (typeof v === 'string' ? v.trim() : '');
  if (es.level === 'block' && es.blockKey && section.blocks?.[es.blockKey]?.settings) {
    const bs = section.blocks[es.blockKey].settings;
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

/**
 * 修复空的/遗留默认值的颜色方案字段 - 并保存
 */
async function fixColorSchemeFields(home, themeId) {
  let fixed = 0;
  for (const [sk, s] of Object.entries(home.sections)) {
    if (!s || !s.blocks) continue;
    const secScheme = s.settings?.color_scheme || 'default';
    for (const [bk, b] of Object.entries(s.blocks)) {
      if (!b.settings) continue;
      for (const [fk, fv] of Object.entries(b.settings)) {
        if (!fk.includes('color_scheme')) continue;
        const needsFix = (fv === null || fv === undefined || fv === '') ||
                         (fv === 'default' && secScheme !== 'default');
        if (needsFix) {
          b.settings[fk] = secScheme;
          console.log(`  🎨 ${sk}/${bk}.${fk} = ${secScheme} (was ${fv || '(empty)'})`);
          fixed++;
        }
      }
    }
  }
  if (fixed > 0) {
    const saveR = await api.post('/api/skill/theme-liquid/save-file-content', {
      theme_id: themeId, dir_name: 'templates', file_name: 'home.json',
      file_content: JSON.stringify(home),
    });
    if (saveR.code !== 200) console.log('  ⚠️ 配色修复保存失败:', saveR.message);
  }
  return fixed;
}

// 安全网扩展：将 custom-content html block 的纯字符串 code 转为 language_input 格式
async function normalizeHtmlCodeFields(fixedColorCount, home, themeId) {
  let normalized = 0;
  for (const [sk, s] of Object.entries(home.sections)) {
    if (s.type !== 'custom-content' || !s.blocks) continue;
    for (const [bk, b] of Object.entries(s.blocks)) {
      if (b.type !== 'html') continue;
      const code = b.settings?.code;
      if (typeof code === 'string' && code.length > 0) {
        b.settings.code = { text: code, lang_params: {} };
        normalized++;
      }
    }
  }
  if (normalized > 0) {
    await api.post('/api/skill/theme-liquid/save-file-content', {
      theme_id: themeId, dir_name: 'templates', file_name: 'home.json',
      file_content: JSON.stringify(home),
    });
  }
  return normalized;
}

// 🚨 自动修复文字颜色——AI 图片必有底色(no plain white background)，默认白色文字安全
function fixTextColors(home, themeId) {
  let fixed = 0;
  for (const [sk, s] of Object.entries(home.sections)) {
    // custom-content image_card blocks
    if (s.type === 'custom-content' && s.blocks) {
      for (const [bk, b] of Object.entries(s.blocks)) {
        if ((b.type === 'image' || b.type === 'image_card') && b.settings) {
          const tc = b.settings.text_color;
          if (tc === 'black' || tc === null || tc === undefined || tc === '') {
            b.settings.text_color = 'white';
            fixed++;
          }
        }
      }
    }
    // slider blocks
    if (s.type === 'slider' && s.blocks) {
      for (const [bk, b] of Object.entries(s.blocks)) {
        if (b.settings) {
          const tc = b.settings.text_color;
          if (tc === 'black' || tc === null || tc === undefined || tc === '') {
            b.settings.text_color = 'white';
            fixed++;
          }
          // v5.3: 文本位置兜底（仅当 schema 已有该字段且为空时）
          if ('text_position' in b.settings && !b.settings.text_position) {
            b.settings.text_position = 'middle';
            fixed++;
          }
        }
      }
    }
  }
  return fixed;
}

/**
 * 🚨 最终安全网:扫描所有 section 的遗留空/Demo 图片 → 复用同 section 中已填充的图片
 * 这是最后防线 - 确保除非达到 AI 生图总数上限,否则不遗留任何空图
 */
async function safetyNetFix(home, themeId) {
  let fixed = 0;
  for (const [sk, s] of Object.entries(home.sections)) {
    if (!s) continue;
    const remaining = findEmptyImages(s, sk);
    if (remaining.length === 0) continue;

    for (const r of remaining) {
      // Section-level 图片：在同 section 中找已填充的同名字段
      if (!r.blockKey) {
        // 找同 type 的其他 section 中同名 section-level 字段的已填充图片
        for (const [osk, os] of Object.entries(home.sections)) {
          if (osk === sk || !os || os.type !== s.type) continue;
          const srcImg = os.settings?.[r.field];
          if (srcImg && srcImg.src && !isReplaceableImage(srcImg)) {
            s.settings[r.field] = JSON.parse(JSON.stringify(srcImg));
            console.log(`  🔧 ${sk}/settings.${r.field} ← 复用 ${osk}`);
            fixed++;
            break;
          }
        }
        continue;
      }
      // Block-level 图片：在同 section 中找同 type 已填充的 block
      if (!s.blocks) continue;
      const blockType = s.blocks[r.blockKey]?.type;
      for (const [bk, b] of Object.entries(s.blocks)) {
        if (bk === r.blockKey) continue;
        if (b.type !== blockType) continue;
        const srcImg = b.settings?.[r.field];
        if (srcImg && srcImg.src && !isReplaceableImage(srcImg)) {
          s.blocks[r.blockKey].settings[r.field] = JSON.parse(JSON.stringify(srcImg));
          console.log(`  🔧 ${sk}/${r.blockKey}.${r.field} ← 复用 ${bk}`);
          fixed++;
          break;
        }
      }
    }
  }
  if (fixed > 0) {
    const saveR = await api.post('/api/skill/theme-liquid/save-file-content', {
      theme_id: themeId, dir_name: 'templates', file_name: 'home.json',
      file_content: JSON.stringify(home),
    });
    if (saveR.code !== 200) console.log('  ⚠️ 安全网保存失败:', saveR.message);
  }
  return fixed;
}

// deprecated stubs kept for backward compat
function getColorGuide() { return buildColorGuide(); }

function makeImageValue(uploaded) {
  return {
    src: uploaded.path,
    alt: { text: '', lang_params: [] },
    width: uploaded.width,
    height: uploaded.height,
    ratio: uploaded.ratio,
    type: '',
  };
}


// ════════════════════════════════════════════════════════════════
// v5.3: 文本色自适应（按已填充图片明暗，rules #70）
// ════════════════════════════════════════════════════════════════
const { execFile: _execFile } = require('child_process');
const execFile = (cmd, args, opts, cb) => {
  if (typeof opts === 'function') { cb = opts; opts = {}; }
  return _execFile(cmd, args, Object.assign({ windowsHide: true }, opts || {}), cb);
};
function imageBrightness(filePath) {
  const python = require('../base/platform-tools').findPython(['PIL']);
  if (!python) return Promise.resolve(null);
  return new Promise((resolve) => {
    execFile(python, ['-c', "from PIL import Image; import sys; im=Image.open(sys.argv[1]).convert('L').resize((64,64)); d=list(im.getdata()); print(sum(d)/len(d))", filePath], { timeout: 20000 }, (err, stdout) => {
      if (err || !stdout) return resolve(null);
      const v = parseFloat(String(stdout).trim());
      resolve(Number.isFinite(v) ? v : null);
    });
  });
}
async function downloadToTemp(src, baseOrigin) {
  const u = /^https?:\/\//i.test(src) ? src : baseOrigin + src;
  const tmp = path.join(require('os').tmpdir(), 'deco-tc-' + Date.now() + '-' + Math.floor(Math.random() * 10000) + '.img');
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 15000);
    const r = await fetch(u, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!r.ok) { clearTimeout(t); return null; }
    const buf = Buffer.from(await r.arrayBuffer());
    clearTimeout(t);
    if (buf.length < 1024) return null;
    fs.writeFileSync(tmp, buf);
    return tmp;
  } catch { return null; }
}
async function autoTextColorForImageBlocks(themeId) {
  const api = require('../base/api-client');
  const { getCurrentConfig } = require('../base/site-config');
  const cfg = getCurrentConfig();
  const origin = cfg && cfg.url ? new URL(cfg.url).origin : '';
  const r = await api.post('/api/skill/theme-liquid/get-file-content', { theme_id: themeId, dir_name: 'templates', file_name: 'home.json' });
  if (r.code !== 200) return 0;
  const c = r.data && r.data.file_content;
  const home = JSON.parse(typeof c === 'string' ? c : c.content);
  let fixed = 0;
  for (const s of Object.values(home.sections || {})) {
    const blocks = (s && s.blocks) || {};
    for (const b of Object.values(blocks)) {
      if (!b || !b.settings || !('text_color' in b.settings)) continue;
      const img = b.settings.image || b.settings.background;
      const src = img && (img.src || (typeof img === 'string' ? img : ''));
      if (!src) continue;
      const tmp = await downloadToTemp(src, origin);
      if (!tmp) continue;
      try {
        const bri = await imageBrightness(tmp);
        if (bri !== null) {
          const want = bri < 128 ? 'white' : 'black';
          if (b.settings.text_color !== want) {
            b.settings.text_color = want;
            fixed++;
          }
        }
      } finally { try { fs.unlinkSync(tmp); } catch {} }
    }
  }
  if (fixed > 0) {
    await api.post('/api/skill/theme-liquid/save-file-content', { theme_id: themeId, dir_name: 'templates', file_name: 'home.json', file_content: JSON.stringify(home) });
  }
  return fixed;
}

// ════════════════════════════════════════════════════════════════
// v5.3: 装修图 AI 相关性校验清单（rules #71；--no-verify 跳过）
// ════════════════════════════════════════════════════════════════
function collectImageFields(home) {
  const out = [];
  for (const [sk, s] of Object.entries(home.sections || {})) {
    const walk = (obj, p) => {
      for (const [k, v] of Object.entries(obj || {})) {
        if (v && typeof v === 'object') walk(v, p + '.' + k);
        else if (typeof v === 'string' && /^(\/diy\/|https?:\/\/|\/uploads\/)/.test(v) && /\.(jpg|jpeg|png|webp|gif|avif)(\?|$)/i.test(v)) out.push({ path: p + '.' + k, src: v, section: sk });
      }
    };
    walk(s, sk);
  }
  return out.slice(0, 15);
}
async function verifyFilledImages(themeId, productDesc) {
  const api = require('../base/api-client');
  const r = await api.post('/api/skill/theme-liquid/get-file-content', { theme_id: themeId, dir_name: 'templates', file_name: 'home.json' });
  if (r.code !== 200) return;
  const c = r.data && r.data.file_content;
  const home = JSON.parse(typeof c === 'string' ? c : c.content);
  const imgs = collectImageFields(home);
  console.log('\n  --- 装修图相关性校验（rules #71）---');
  if (!imgs.length) { console.log('  ✅ 无图片字段'); return; }
  console.log('  🔍 关键装修图 ' + imgs.length + ' 张，请确认与「' + (productDesc || '行业') + '」相关性；不相关 → 在采集库换图后重跑。');
  imgs.forEach((i, n) => console.log('    ' + (n + 1) + '. [' + i.section + '] ' + i.src.slice(0, 80)));
  console.log('  ℹ️ 未配置 qwen 时以上为"待人工核对"清单（可在装修后运行 scripts/theme/verify-images.js --qwen）。');
}

// Run
main().catch(e => {
  console.error('FATAL:', e);
  process.exit(1);
});
