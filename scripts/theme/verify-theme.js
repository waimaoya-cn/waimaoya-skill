/**
 * verify-theme.js — 模版装修验证 + 自动修复
 *
 * 检查内容:
 *   1. 是否残留示例模板的默认文案 → 模板对比 + 模式匹配双检测
 *   2. 是否存在空的 image_picker 字段 → 仅警告
 *
 * 用法:
 *   node scripts/theme/verify-theme.js <theme_id>                              # 仅检查(模式匹配)
 *   node scripts/theme/verify-theme.js <theme_id> --template="<示例模板名>"    # 检查(模板对比)
 *   node scripts/theme/verify-theme.js <theme_id> --strict                      # 有问题 exit 2
 *   node scripts/theme/verify-theme.js <theme_id> --fix --product="船模" --template="bags" # 自动修复文案
 *
 * 退出码: 0=通过 | 1=参数错误 | 2=有问题(仅 --strict 或 --fix 失败部分)
 */

const path = require('path');
const fs = require('fs');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const { checkHeaderMenu } = require('./check-header-menu');
const { analyze: analyzeIconBuffer, analyzeFile: analyzeIconFile } = require('./icon-geometry');
const sampleRefs = require('./sample-refs');
const sampleStore = require('./sample-store');


// v6.8：示例文案短语兜底清扫（覆盖 fill 映射未处理的字段，如 countdown 按钮等）
const SAMPLE_SWEEP = [
  // v7.23：去除品牌/品类演示文案；仅保留通用占位文案清扫
  [/Shop The Sale/gi, 'Shop Now'],
  [/Featured in Press/gi, 'As Seen In'],
  [/Hand-picked/gi, 'Selected for You'],
  [/Free Shipping for orders over/gi, 'Free shipping on qualifying orders'],
  [/Discover our premium collection|Crafted with premium materials/gi, ''],
  [/Amazing quality!|Love it!|Highly recommend!/gi, ''],
];
function sweepSamplePhrases(obj) {

  let n = 0;
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'string') {
        let out = v;
        for (const [re, to] of SAMPLE_SWEEP) { const m = out.match(re); if (m) { out = out.replace(re, to); n += m.length; } }
        if (out !== v) o[k] = out;
      } else walk(v);
    }
  };
  walk(obj);
  if (n) console.log('  🧹 示例短语兜底替换 ' + n + ' 处');
}

// 通用无害文本，模板对比时跳过（这些文本在产品间合理复用）
const GENERIC_TEXTS = new Set([
  'shop now', 'shop now!', 'shop more', 'view all', 'buy now',
  'new collection', 'new arrivals', 'best sellers',
  'featured items', 'subscribe', 'contact us', 'learn more',
  'shop collection', 'new in', 'instagram', 'sign up',
  'shop all', 'shop all products', 'read more', 'get started', 'get a quote', 'request a quote', 'view services', 'view products',
  'your email address', 'sign in', 'create account', 'back to top',
  'free shipping', 'free returns', 'secure checkout', 'add to cart',
]);

// ─── 硬编码模式匹配（兜底：当 --template 未指定或模板文件不存在时使用）───
const DEFAULT_PATTERNS = [
  // v7.23：去除品牌/品类演示文案；仅保留通用占位文案
  'Talk about your brand',
  'Add details on availability, style, or even provide a review',
  'Add a tagline', 'Add your heading',
];


// ─── 模板默认图特征 URL（图片字段非空但仍是模板自带图 → 未替换）───
const TEMPLATE_IMAGE_HINTS = [
  'skins.minimog.co', 'cdn.shopify.com', '/s/files/', 'minimog',
  'fashion.minimog.co', 'next.minimog.co',
  'demo.minimog.co', 'niches.minimog.co',
];

/**
 * 从模板样本数据中提取所有文本值作为参考集
 * 如果当前 home.json 的文本仍在参考集中 → 未填充
 */
function loadTemplateReferences(templateName, identity) {
  const sample = sampleStore.readJson(identity, templateName, 'templates/home.json');
  if (!sample) return null;
  const refs = new Set();

  function collect(obj, keyName) {
    if (!obj || typeof obj !== 'object') return;
    // 跳过管理标签(name/label 等中文后台名)，只收页面可见文案
    if (keyName !== 'name' && typeof obj.text === 'string' && obj.text.trim()) {
      refs.add(obj.text.trim());
    }
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'object' && v !== null) collect(v, k);
    }
  }
  collect(sample, '');
  try { const header = sampleStore.readJson(identity, templateName, 'sections/header-group.json'); if (header) collect(header, ''); } catch (_) {}
  return refs;
}

/**
 * 加载指定 identity 下全部示例模板的默认文案并集（动态 refs）
 * 覆盖所有 section 类型/所有模板的默认文案，避免硬编码模式表遗漏
 */
function loadAllTemplateReferences(identity) {
  return sampleRefs.loadAllTemplateReferences(identity);
}

/**
 * 检测未填充的默认文案
 * 优先使用模板对比（更精确），回退到模式匹配
 */
function hasDefaultText(home, templateName, identity) {
  // 指定 --template 用精确对比；未指定时用全部示例模板的默认文案并集（动态覆盖所有模板）
  const refs = templateName
    ? loadTemplateReferences(templateName, identity)
    : loadAllTemplateReferences(identity);
  const found = [];

  function check(sectionKey, blockKey, fieldKey, fv) {
    if (!fv || typeof fv.text !== 'string' || !fv.text.trim()) return;

    const raw = fv.text.trim();
    // 纯 HTML 装饰（无可见文本，如 <img>/图标）→ 跳过，不算模板默认文案
    if (!raw.replace(/<[^>]+>/g, '').trim()) return;
    const normalized = raw.replace(/<br\s*\/?>/gi, '').replace(/\s+/g, ' ').trim().toLowerCase();

    // 优先：模板对比（更精确）
    if (refs) {
      // 直接匹配样本中的完整文本
      if (refs.has(raw) || refs.has(raw.replace(/\s+/g, ' '))) {
        // 跳过通用无害文本
        if (GENERIC_TEXTS.has(normalized)) { return; }
        found.push({
          path: blockKey
            ? `sections.${sectionKey}.blocks.${blockKey}.settings.${fieldKey}`
            : `sections.${sectionKey}.settings.${fieldKey}`,
          text: raw.substring(0, 60),
        });
        return;
      }
    }

    // 回退：模式匹配（只用于 refs 不存在或 refs 为空的情况）
    // v6.55: same-family samples missing -> no cross-family DEFAULT_PATTERNS fallback (B2C wordlist), warning emitted in main
  }

  for (const [sk, section] of Object.entries(home.sections || {})) {
    for (const [fk, fv] of Object.entries(section.settings || {})) {
      check(sk, null, fk, fv);
    }
    for (const [bk, block] of Object.entries(section.blocks || {})) {
      for (const [fk, fv] of Object.entries(block.settings || {})) {
        check(sk, bk, fk, fv);
      }
    }
  }
  return found;
}


const HEADER_PLACEHOLDER_RE = /^(new collection in town|welcome to our store|shop name|shopname)$/i;

/**
 * ???? header-group.json ??????????v6.46??
 *  - {text} ??????????????????? header-group.json ???/?????
 *  - ????????? logo_text??????????SHOP NAME / SHOPNAME / New Collection in Town ??
 */
function hasHeaderDefaultText(headerGroup, templateName, identity) {
  const refs = templateName
    ? loadTemplateReferences(templateName, identity)
    : loadAllTemplateReferences(identity);
  const found = [];

  function check(sectionKey, blockKey, fieldKey, rawText) {
    if (!rawText || !rawText.trim()) return;
    const raw = rawText.trim();
    if (!raw.replace(/<[^>]+>/g, '').trim()) return;
    const normalized = raw.replace(/<br\s*\/?>/gi, '').replace(/\s+/g, ' ').trim().toLowerCase();
    const pathLabel = ['header.sections.' + sectionKey, blockKey ? 'blocks.' + blockKey : '', 'settings.' + fieldKey].filter(Boolean).join('.');
    if (HEADER_PLACEHOLDER_RE.test(normalized)) {
      found.push({ path: pathLabel, text: raw.substring(0, 60) });
      return;
    }
    if (refs && (refs.has(raw) || refs.has(raw.replace(/\s+/g, ' ')))) {
      if (GENERIC_TEXTS.has(normalized)) return;
      found.push({ path: pathLabel, text: raw.substring(0, 60) });
    }
  }

  for (const [sk, section] of Object.entries(headerGroup.sections || {})) {
    for (const [fk, fv] of Object.entries(section.settings || {})) {
      if (fv && typeof fv === 'object' && 'text' in fv) check(sk, null, fk, fv.text);
      else if (typeof fv === 'string' && /logo_text|text|message/i.test(fk)) check(sk, null, fk, fv);
    }
    for (const [bk, block] of Object.entries(section.blocks || {})) {
      for (const [fk, fv] of Object.entries(block.settings || {})) {
        if (fv && typeof fv === 'object' && 'text' in fv) check(sk, bk, fk, fv.text);
        else if (typeof fv === 'string' && /logo_text|text|message/i.test(fk)) check(sk, bk, fk, fv);
      }
    }
  }
  return found;
}

function findEmptyImages(home) {
  const BLOCK_IMAGE_FIELDS = require(path.join(SKILL_ROOT, 'scripts/theme/block-image-fields')).BLOCK_IMAGE_FIELDS;
  const SECTION_IMAGE_KEYS = ['image','image_2','mobile_image','mb_image','background','poster','logo','favicon','image_1','image_3'];
  const found = [];
  for (const [sk, section] of Object.entries(home.sections || {})) {
    for (const key of SECTION_IMAGE_KEYS) {
      const val = section.settings?.[key];
      if (val && typeof val === 'object' && val.src !== undefined && (!val.src || val.src === '')) {
        found.push(`sections.${sk}.settings.${key}`);
      }
    }
    const secMap = BLOCK_IMAGE_FIELDS[section.type];
    if (secMap && section.blocks) {
      for (const [bk, block] of Object.entries(section.blocks)) {
        const fields = secMap[block.type];
        if (!fields) continue;
        for (const f of fields) {
          const val = block.settings?.[f];
          if (val && typeof val === 'object' && val.src !== undefined && (!val.src || val.src === '')) {
            found.push(`sections.${sk}.blocks.${bk}.settings.${f}`);
          }
        }
      }
    }
  }
  return found;
}

/**
 * 检测空的 data-select 数据选择器（专辑/商品/博客等）
 * 任何含 section_item_type 且 section_item_param.id 为空的字段
 * 典型场景: featured-collection / collection-list 未选专辑 → 卡片无商品显示
 */
function findEmptyDataSelects(home) {
  const found = [];
  const walk = (obj, path) => {
    if (!obj || typeof obj !== 'object') return;
    if (obj.section_item_type && obj.section_item_param) {
      const id = obj.section_item_param.id;
      if (id === '' || id === null || id === undefined) {
        found.push({ path, itemType: obj.section_item_type });
      }
      return;
    }
    for (const [k, v] of Object.entries(obj)) walk(v, path ? `${path}.${k}` : k);
  };
  for (const [sk, section] of Object.entries(home.sections || {})) {
    walk(section.settings || {}, `sections.${sk}.settings`);
    for (const [bk, block] of Object.entries(section.blocks || {})) {
      walk(block.settings || {}, `sections.${sk}.blocks.${bk}.settings`);
    }
  }
  return found;
}

/**
 * 检测"模板默认图未替换"：src 非空但 URL 命中模板特征（minimog/shopify 等）
 * slider / banner 等卡片的背景图通常有默认值，装修时必须替换
 */
// v6.30: 商品图白名单（商品数据里的 cdn 图片是真实商品图，不是模板默认图）
function loadProductImageUrls() {
  const set = new Set();
  // 优先原始备份（含完整 images）；site-data 可能不含 images 字段
  const candidates = [
    require('../base/runtime-context').tempPath('site-builder', 'backup', 'products.json'),
    require('../base/runtime-context').tempPath('site-builder', 'site-data.json')
  ];
  for (const cf of candidates) {
    try {
      const sd = JSON.parse(fs.readFileSync(cf, 'utf8'));
      const list = sd.products || (Array.isArray(sd) ? sd : []);
      for (const p of list) {
        for (const im of (p.images || [])) { const src = im && (im.src || im.url); if (src) set.add(String(src).replace(/[?#].*$/, '').toLowerCase()); }
        if (p.image && typeof p.image === 'object' && p.image.src) set.add(String(p.image.src).replace(/[?#].*$/, '').toLowerCase());
      }
    } catch (_) {}
  }
  return set;
}
function findTemplateDefaultImages(home, productImages, attachmentBase) {
  const found = [];
  const walk = (obj, path) => {
    if (!obj || typeof obj !== 'object') return;
    if (typeof obj.src === 'string' && obj.src.trim()) {
      const s = obj.src.toLowerCase();
      const norm = s.replace(/[?#].*$/, '');
      if ((productImages && productImages.has(norm)) || norm.endsWith('.svg')) return;
      if (TEMPLATE_IMAGE_HINTS.some(h => s.includes(h)) || require('./sample-asset-policy').isUnchangedSampleAsset(obj.src, attachmentBase)) {
        found.push({ path, src: require('../base/site-assets').displayAssetRef(obj.src) });
      }
      return;
    }
    for (const [k, v] of Object.entries(obj)) walk(v, path ? `${path}.${k}` : k);
  };
  for (const [sk, section] of Object.entries(home.sections || {})) {
    walk(section.settings || {}, `sections.${sk}.settings`);
    for (const [bk, block] of Object.entries(section.blocks || {})) {
      walk(block.settings || {}, `sections.${sk}.blocks.${bk}.settings`);
    }
  }
  return found;
}

/**
 * 检测非拉丁字符（CJK、阿拉伯文、西里尔文等）
 * 店铺 base language 是英文时，不应出现这些字符
 */
function findNonLatinText(home) {
  const NON_LATIN = /[\u4e00-\u9fff\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af\u0600-\u06ff\u0400-\u04ff\u0e00-\u0e7f]/;
  const found = [];

  function scan(sectionKey, blockKey, fieldKey, fv) {
    if (!fv || typeof fv.text !== 'string' || !fv.text.trim()) return;
    if (NON_LATIN.test(fv.text)) {
      found.push({
        path: blockKey
          ? `sections.${sectionKey}.blocks.${blockKey}.settings.${fieldKey}`
          : `sections.${sectionKey}.settings.${fieldKey}`,
        text: fv.text.substring(0, 60),
      });
    }
  }

  for (const [sk, section] of Object.entries(home.sections || {})) {
    for (const [fk, fv] of Object.entries(section.settings || {})) scan(sk, null, fk, fv);
    for (const [bk, block] of Object.entries(section.blocks || {})) {
      for (const [fk, fv] of Object.entries(block.settings || {})) scan(sk, bk, fk, fv);
    }
  }
  return found;
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = args[0];
  const strict = args.includes('--strict');
  const brandArg = args.find((x) => x.startsWith('--brand=')) ? args.find((x) => x.startsWith('--brand=')).split('=').slice(1).join('=') : '';
  const fix = args.includes('--fix');
  const allowEmptyImages = args.includes('--allow-empty-images'); // 无 AI 配置 + 无本地图时跳过图片生成（合法状态）
  const product = args.find(a => a.startsWith('--product='))?.split('=').slice(1).join('=') || '';
  const template = args.find(a => a.startsWith('--template='))?.split('=')[1] || '';
  const promosRaw = args.find(a => a.startsWith('--promos='))?.split('=').slice(1).join('=') || '';
  const promos = promosRaw ? promosRaw.split('|').map(s => s.trim()).filter(Boolean) : [];
    let identity = args.find(a => a.startsWith('--identity='))?.split('=')[1] || '';
  if (!identity) {
    try {
      const apiDetect = require(path.join(SKILL_ROOT, 'scripts/base/api-client'));
      const detected = await sampleRefs.resolveIdentity(themeId, apiDetect);
      if (detected) identity = detected;
    } catch (_) {}
    if (!identity) { identity = 'new_default_theme'; console.warn('WARN: --identity missing and auto-detect failed, fallback new_default_theme (B2C)'); }
  }
  console.log('identity: ' + identity);
  const refsAvailable = (() => {
    try {
      if (template) {
        return sampleStore.listTemplates(identity).includes(template);
      }
      const refs = sampleRefs.loadAllTemplateReferences(identity);
      return !!(refs && refs.size);
    } catch (_) { return false; }
  })();
  if (!refsAvailable) console.warn('WARN: same-family samples missing (identity=' + identity + '), skip template text sweep/fallback to prevent B2C/B2B wordlist mixing');

  if (!themeId) {
    console.log('用法: node scripts/theme/verify-theme.js <theme_id> [--strict] [--fix --product="描述" --template="<示例模板名>"]');
    process.exit(1);
  }

  const api = require(path.join(SKILL_ROOT, 'scripts/base/api-client'));
  const fileCache = require(path.join(SKILL_ROOT, 'scripts/base/file-cache'));
  const r = await fileCache.getFresh(themeId, 'templates', 'home.json');
  if (!r || !r.content) { console.log('❌ 无法读取 home.json'); process.exit(1); }
  const home = JSON.parse(r.content);
  let headerGroup = null;
  try {
    const tf = require(path.join(SKILL_ROOT, 'scripts/theme/theme-file'));
    headerGroup = JSON.parse(await tf.read(Number(themeId), 'sections', 'header-group.json'));
  } catch (_) {}

  // 获取店铺基础语言以判断是否需要拉丁字符检查
  const { getBaseLanguage } = require(path.join(SKILL_ROOT, 'scripts/base/shop-language'));
  const baseLang = await getBaseLanguage(); // Unknown language must not silently become English.

  const textIssues = hasDefaultText(home, template, identity);
  const headerTextIssues = headerGroup ? hasHeaderDefaultText(headerGroup, template, identity) : [];
  const allTextIssues = [...textIssues, ...headerTextIssues];
  let imgIssues = findEmptyImages(home);
  // v6.103：--template 时，示例未配置的图字段为空属合规（默认模式与示例保持一致），不报空图
  if (template) {
    try {
      const sp = require(path.join(SKILL_ROOT, 'scripts/theme/sample-parity'));
      const sample = sp.resolveSampleHome(identity, template);
      if (sample) {
        const allow = sp.buildImageAllowMap(sample);
        imgIssues = imgIssues.filter((pathStr) => {
          const m = /^sections\.([^.]+)(?:\.blocks\.([^.]+))?\.settings\.([^.]+)$/.exec(pathStr);
          if (!m) return true;
          const sec = home.sections[m[1]];
          if (!sec) return true;
          const isBlock = !!m[2];
          return sp.imageAllowed(allow, sec.type, isBlock, m[3]) !== false;
        });
      }
    } catch (_) {}
  }
  const attachmentBase = await require('../base/site-assets').resolveAttachmentBase(api);
  const tplImgIssues = findTemplateDefaultImages(home, loadProductImageUrls(), attachmentBase);
  const selectIssues = findEmptyDataSelects(home);
  let issued = false;

  // ─── 文案修复 ───
  if (allTextIssues.length > 0) {
    console.log(`⚠️ 发现 ${allTextIssues.length} 处模板默认文案:`);
    allTextIssues.forEach(t => console.log(`  ${t.path} = "${t.text}..."`));

    if (fix && product) {
      console.log(`\n🔧 自动修复文案 (商品: ${product})...`);
            const { fillProductText, fillHeaderText, buildProductInfo } = require(path.join(SKILL_ROOT, 'scripts/theme/fill-text'));
      const info = buildProductInfo(product, null, null, baseLang.code, brandArg);
      const tf = require(path.join(SKILL_ROOT, 'scripts/theme/theme-file'));
      if (textIssues.length > 0) {
        fillProductText(home, info, identity);
        if (refsAvailable) sweepSamplePhrases(home);
        await tf.write(Number(themeId), 'templates', 'home.json', JSON.stringify(home));
      }
      if (headerGroup && headerTextIssues.length > 0) {
        fillHeaderText(headerGroup, info, promos);
        if (refsAvailable) sweepSamplePhrases(headerGroup);
        await tf.write(Number(themeId), 'sections', 'header-group.json', JSON.stringify(headerGroup));
      }
      console.log('? ??????????');
    } else if (fix && !product) {
      console.log('❌ --fix 需要 --product="商品描述"');
      issued = true;
    } else {
      console.log('💡 加 --fix --product="商品描述" 可自动修复');
      issued = true;
    }
  } else {
    console.log('✅ 文案: 无模板默认文案残留');
  }

  // ─── 图片检查(仅警告,不自动修复) ───
  if (imgIssues.length > 0) {
    if (allowEmptyImages) {
      console.log(`\nℹ️ 发现 ${imgIssues.length} 处空图片字段（用户未提供 AI 生图/本地图，跳过图片生成属合法状态）`);
      imgIssues.forEach(l => console.log(`  ${l}`));
    } else {
      console.log(`\n⚠️ 发现 ${imgIssues.length} 处空图片字段:`);
      imgIssues.forEach(l => console.log(`  ${l}`));
      console.log('💡 运行 decorate-images.js 修复');
      issued = true;
    }
  } else {
    console.log('✅ 图片: 无空字段');
  }

  // ─── 模板默认图检查（src 非空但仍是模板自带图）───
  if (tplImgIssues.length > 0) {
    console.log(`\n⚠️ 发现 ${tplImgIssues.length} 处模板默认图未替换（子卡片/背景图仍是模板自带图）:`);
    tplImgIssues.forEach(t => console.log(`  ${t.path} = ${t.src}`));
    console.log('💡 修复: 替换为商品/装修图（本地图需满足目标尺寸，不足则 AI 生图）');
    issued = true;
  } else {
    console.log('✅ 图片: 无模板默认图残留');
  }

  // ─── 数据选择器检查（专辑/商品等，仅警告，不自动修复）───
  if (selectIssues.length > 0) {
    console.log(`\n⚠️ 发现 ${selectIssues.length} 处空数据选择器（专辑/商品未选择，卡片将无内容显示）:`);
    selectIssues.forEach(s => console.log(`  ${s.path} (${s.itemType})`));
    console.log('💡 修复: 为这些字段选择专辑/商品（可用 decorate-images.js 自动分配或手动填写 section_item_param.id）');
    issued = true;
  } else {
    console.log('✅ 数据选择器: 均已填充');
  }

  // ─── 非拉丁字符检查（仅店铺基础语言为拉丁语言时）───
  if (baseLang.isLatin) {
    const nonLatinIssues = findNonLatinText(home);
    if (nonLatinIssues.length > 0) {
      console.log(`\n⚠️ 发现 ${nonLatinIssues.length} 处非拉丁字符（店铺语言: ${baseLang.name}）:`);
      nonLatinIssues.forEach(t => console.log(`  ${t.path} = "${t.text}..."`));
      console.log('💡 请用店铺基础语言重新填写这些文案');
    }
  }

  // ─── v5.3: 内容门槛检查（featured 专辑商品≥6 / 博客选择器勾选且文章≥4）───
  try {
    const gateIssues = await checkContentGates(themeId);
    if (gateIssues.length) {
      console.log('\n⚠️ 内容门槛未达标（v5.3）:');
      gateIssues.forEach((g) => console.log('  ' + g));
      issued = true;
    } else {
      console.log('✅ 内容门槛: featured 专辑商品≥6、博客文章≥4 且选择器已勾选');
    }
  } catch (e) { console.log('  ⚠️ 内容门槛检查异常: ' + (e.message || '').slice(0, 100)); }

  // ─── v6.11: 顶部菜单错位检查（rules #79 护栏）───
  try {
    const hdr = await checkHeaderMenu(themeId, { fix: false });
    hdr.issues.forEach(i => console.log('[' + i.level + '] ' + i.msg));
    if (!hdr.ok) issued = true;
  } catch (e) { console.log('  ⚠️ 页眉菜单检查异常: ' + (e.message || '').slice(0, 100)); }

  // ─── v6.11: 图标质量检查（rules #80：几何占位图标）───
  try {
    const iconIssues = await checkIconQuality(home, themeId);
    if (iconIssues.length) {
      console.log('\n⚠️ 发现疑似几何占位图标（rules #80，应替换为 Iconify/AI/本地图）:');
      iconIssues.forEach(s => console.log('  ' + s));
      issued = true;
    } else {
      console.log('✅ 图标: 无几何占位图标');
    }
  } catch (e) { console.log('  ⚠️ 图标质量检查异常: ' + (e.message || '').slice(0, 100)); }

  if (issued && strict) process.exit(2);
  if (issued && !fix) process.exit(0);
}

// ════════════════════════════════════════════════════════════════
// v5.3: 内容门槛检查（featured 专辑商品≥6 / 博客选择器勾选且文章≥4）
// ════════════════════════════════════════════════════════════════
/**
 * v6.11: 图标质量检查 — 下载 PNG 图标并识别"自生成几何占位图标"（rules #80）
 * 几何特征：单色 + 单连通块 + 无镂空 + 高填充率（icon-geometry.js 判别）
 */
function httpGetBuffer(url, timeoutMs) {
  return new Promise((resolve, reject) => {
    const mod = url.indexOf('https:') === 0 ? require('https') : require('http');
    const req = mod.get(url, { agent: false }, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ ok: res.statusCode === 200, buf: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
    req.setTimeout(timeoutMs, () => req.destroy(new Error('timeout')));
  });
}

async function checkIconQuality(home, themeId) {
  const api = require('../base/api-client');
  const { getCurrentConfig } = require('../base/site-config');
  const { getRecommendedSize } = require('./image-sizes');
  const iconCandidates = [];
  const scan = (obj, sectionType, pathLabel) => {
    for (const [k, v] of Object.entries(obj || {})) {
      if (v && typeof v === 'object') {
        if (v.src && typeof v.src === 'string') {
          const w = Number(v.width) || 0, h = Number(v.height) || 0;
          let small = (w > 0 && w <= 210) || (h > 0 && h <= 210);
          if (!small && (!w || !h)) {
            try {
              const rs = getRecommendedSize(sectionType, k);
              small = rs && rs.width <= 210 && rs.height <= 210;
            } catch (_) {}
          }
          if (small) iconCandidates.push({ path: pathLabel + '.' + k, src: v.src });
        } else {
          scan(v, sectionType, pathLabel + '.' + k);
        }
      }
    }
  };
  for (const [sk, sec] of Object.entries(home.sections || {})) {
    scan(sec.settings, sec.type, 'sections.' + sk + '.settings');
    scan(sec.blocks, sec.type, 'sections.' + sk + '.blocks');
  }
  let origin = '';
  try {
    const cfg = getCurrentConfig();
    if (cfg && cfg.url) origin = new URL(cfg.url).origin;
  } catch (_) {}
  const os = require('os');
  const issues = [];
  const limit = Math.min(iconCandidates.length, 20);
  for (let i = 0; i < limit; i++) {
    const c = iconCandidates[i];
    const isWebp = /\.webp(\?|$)/i.test(c.src);
    if (!/\.(png|webp)(\?|$)/i.test(c.src)) continue;
    const url = /^https?:\/\//.test(c.src) ? c.src : origin + c.src;
    try {
      const res = await httpGetBuffer(url, 8000);
      if (!res.ok) continue;
      const buf = res.buf;
      if (buf.length > 300 * 1024) continue;
      let a = null;
      if (isWebp) {
        const tmp = path.join(os.tmpdir(), 'icon-probe-' + Date.now() + '-' + i + '.webp');
        try {
          fs.writeFileSync(tmp, buf);
          a = analyzeIconFile(tmp);
        } finally {
          try { fs.unlinkSync(tmp); } catch (_) {}
        }
      } else {
        a = analyzeIconBuffer(buf);
      }
      if (a && a.geometric) {
        issues.push(c.path + ' = ' + c.src + '（疑似自生成几何占位图标：单色=' + a.distinctColors + ' 填充率=' + a.bboxFilledRatio.toFixed(2) + '）');
      }
    } catch (_) {}
  }
  return issues;
}

async function checkContentGates(themeId) {
  const api = require('../base/api-client');
  const issues = [];
  const r = await api.post('/api/skill/theme-liquid/get-file-content', { theme_id: themeId, dir_name: 'templates', file_name: 'home.json' });
  if (r.code !== 200) return ['无法读取 home.json: ' + r.message];
  const c = r.data && r.data.file_content;
  const home = JSON.parse(typeof c === 'string' ? c : c.content);
  const collIds = new Set();
  let blogIds = [];
  for (const s of Object.values(home.sections || {})) {
    const scan = (obj) => {
      for (const v of Object.values(obj || {})) {
        if (v && typeof v === 'object') {
          if (v.section_item_type && v.section_item_param && v.section_item_param.id) {
            if (String(v.section_item_type).includes('product_collection')) collIds.add(Number(v.section_item_param.id));
            if (String(v.section_item_type).includes('blog_collection')) blogIds.push(Number(v.section_item_param.id));
          }
          scan(v);
        }
      }
    };
    scan(s);
  }
  for (const id of collIds) {
    try {
      const cnt = await api.request('GET', '/api/skill/product-collection/get-collect-product-list?collection_id=' + id + '&pageNum=1&pageSize=1').then((r) => (r.data && r.data.total) != null ? r.data.total : 0);
      if (cnt < 6) issues.push('featured/collection-list 专辑 id=' + id + ' 商品数 ' + cnt + ' < 6（请先 ensure-collection-products 补齐或换绑达标专辑）');
    } catch (e) { issues.push('专辑 id=' + id + ' 查询失败: ' + (e.message || '').slice(0, 60)); }
  }
  blogIds = [...new Set(blogIds)];
  if (!blogIds.length) {
    issues.push('首页未绑定博客专辑选择器（blog_collection_articles 必须勾选）');
  } else {
    try {
      const art = await api.post('/api/skill/blog-article/list', { pageNum: 1, pageSize: 100 });
      const arts = (art.code === 200 ? (art.data?.list || []) : []).filter((a) => String(a.is_published || a.is_publish || a.status || '') === '1');
      const perBlog = {};
      for (const a of arts) {
        try {
          const info = await api.request('POST', '/api/skill/blog-article/info?id=' + a.id);
          const cols = (info.data && (info.data.collection_ids || (info.data.blog_collections || []).map((x) => x.id || x))) || [];
          for (const cid of cols) perBlog[String(cid)] = (perBlog[String(cid)] || 0) + 1;
        } catch (_) {}
      }
      for (const bid of blogIds) {
        const cnt = perBlog[String(bid)] || 0;
        if (cnt < 4) issues.push('博客专辑 id=' + bid + ' 已发布文章 ' + cnt + ' 篇 < 4（请补文至 ≥4）');
      }
    } catch (e) { issues.push('博客文章数校验失败: ' + (e.message || '').slice(0, 60)); }
  }
  return issues;
}

main().catch(e => { console.error(e); process.exit(1); });
