/**
 * Product Description DIY — 图片 Prompt 生成器 (v4)
 *
 * 三级关键词 + 两级差异化（跨卡片 + 卡片内）
 *
 * Prompt = Title Keywords + Section Keywords + [CARD_SCENE] + [IMAGE_ANCHOR]
 *        + View + Style + Scene + Tone + Lighting + Quality + Safety
 *
 * CARD_SCENE  — 每个卡片不同的场景/用途/环境 (cardIndex 驱动轮换)
 * IMAGE_ANCHOR — 同一卡片内每张图不同的视觉锚点 (sectionImgCount 驱动轮换)
 *
 * 用法:
 *   node scripts/products/generate-prompts.js <desc_file> --product="<商品描述>"
 *   node scripts/products/generate-prompts.js <desc_file> --product="<商品描述>" --dispersion="<角度1>,<角度2>"
 */

const fs = require('fs');
const path = require('path');
const { ensureTempDir } = require('../base/exec-helper');
ensureTempDir();

// ═══════════════════════════════════════════════════════════════
// IMAGE_ANCHOR — 同一卡片内每张图不同的具象视觉锚点
// ═══════════════════════════════════════════════════════════════
const IMAGE_ANCHORS = [
  'front angle hero shot, product centered dominating frame',
  'side profile silhouette against dramatic backdrop',
  'quarter angle elevated perspective from above',
  'bottom-up low angle shot looking upward, imposing presence',
  'top-down bird eye view, product on surface with surrounding elements',
  'diagonal composition product off-center with negative space',
  'extreme close-up focusing on a single distinctive feature or texture',
  'product in motion mid-action dynamic pose with motion blur hint',
];

// ═══════════════════════════════════════════════════════════════
// CARD_SCENE_POOL — 按卡片类型，每个卡片轮换不同的场景描述
// ═══════════════════════════════════════════════════════════════
const CARD_SCENE_POOL = {
  default: [
    'modern showroom display with ambient lighting',
    'urban outdoor environment with natural backdrop',
    'industrial warehouse setting with concrete floors',
    'luxury boutique interior with warm golden accents',
    'minimalist white studio with soft shadows',
    'nature outdoor setting with greenery and sunlight',
  ],
  'image-with-text': [
    'modern living room setting practical use context',
    'outdoor adventure scenario real-world application',
    'high-tech laboratory environment precise testing',
    'cozy home office workspace professional setup',
    'rooftop terrace city skyline background',
    'kitchen counter setting daily use scenario',
  ],
  'image-with-text-1': [
    'product lineup comparison on white surface grid arrangement',
    'variant showcase three color options side by side',
    'accessory kit spread flat lay all components visible',
    'size comparison small medium large versions',
    'material swatch display texture focus close arrangement',
    'feature callout each item highlighted individually',
  ],
  'slider': [
    'hero shot product floating center stage dramatic spotlight',
    'product in action dynamic usage scenario full scene',
    'close-up detail shot premium craftsmanship showcase',
    'lifestyle context product integrated in aspirational setting',
    'silhouette shot product outline against sunset sky',
  ],
  'rich-text': [
    'open book with annotations and highlight marks scattered around',
    'creative workspace with sketches notes and tools organized',
    'abstract geometric shapes in soft focus background',
    'warm ambient interior reading nook with lamps and cushions',
  ],
  'icon-box': [
    'single icon isolated on colored circle clean vector style',
    'icon grid pattern repeating motif abstract background',
    'minimalist icon on gradient background with soft glow',
  ],
};

function getCardScene(sectionType, cardIndex) {
  const pool = CARD_SCENE_POOL[sectionType] || CARD_SCENE_POOL.default;
  return pool[cardIndex % pool.length];
}

// ═══════════════════════════════════════════════════════════════
// 视角矩阵（已包含差异化，保留）
// ═══════════════════════════════════════════════════════════════
const VIEW_MATRIX = [
  { view: 'wide environmental', comp: 'panoramic establishing shot', light: 'bright diffused daylight', dispersion: 'grand overview, atmospheric mood' },
  { view: 'centered mid-shot', comp: 'focused subject composition', light: 'soft studio side lighting', dispersion: 'clear subject, professional presentation' },
  { view: 'extreme close-up macro', comp: 'detailed texture close-up', light: 'focused spotlight', dispersion: 'intricate detail, tactile quality' },
  { view: 'handheld lifestyle', comp: 'natural eye-level', light: 'soft golden hour natural light', dispersion: 'authentic use, human connection' },
  { view: 'overhead flat lay', comp: 'top-down arrangement', light: 'uniform bright lighting', dispersion: 'organized layout, product showcase' },
];

// ═══════════════════════════════════════════════════════════════
// 卡片类型 → 风格/场景/色调
// ═══════════════════════════════════════════════════════════════
const STYLE_MAP = {
  'slider': { style: 'product photography', scene: 'studio backdrop', tone: 'neutral and bright' },
  'image-with-text': { style: 'product photography', scene: 'contextual environment', tone: 'neutral and warm' },
  'image-with-text-1': { style: 'product photography', scene: 'clean studio', tone: 'neutral and bright' },
  'image-with-text-2': { style: 'cinematic photography', scene: 'dramatic backdrop', tone: 'moody and warm' },
  'rich-text': { style: 'lifestyle photography', scene: 'natural setting', tone: 'soft and fresh' },
  'icon-box': { style: 'flat illustration', scene: 'abstract background', tone: 'clean and minimal' },
  'collapsible-tabs': { style: 'flat illustration', scene: 'abstract background', tone: 'cool and clean' },
  'specifications': { style: 'technical photography', scene: 'clean studio', tone: 'neutral and precise' },
  'compare-highlight': { style: 'product comparison', scene: 'studio setup', tone: 'neutral and balanced' },
  'custom-content': { style: 'commercial photography', scene: 'studio', tone: 'neutral and professional' },
  'hotspots-image': { style: 'product photography', scene: 'contextual environment', tone: 'natural and bright' },
  'collection-tabs': { style: 'lifestyle photography', scene: 'curated setting', tone: 'warm and inviting' },
  'gallery': { style: 'product photography', scene: 'studio backdrop', tone: 'neutral and bright' },
  'video': { style: 'cinematic photography', scene: 'dynamic environment', tone: 'dramatic and warm' },
  'specifications_image': { style: 'technical infographic', scene: 'white background', tone: 'neutral and precise' },
  'image-and-text-tab': { style: 'product photography', scene: 'contextual', tone: 'neutral and warm' },
  'video-and-text-tab': { style: 'cinematic photography', scene: 'dynamic', tone: 'dramatic and warm' },
  'multiple-image-with-text-list': { style: 'product photography', scene: 'clean studio', tone: 'neutral and bright' },
};

// ═══════════════════════════════════════════════════════════════
// 关键词函数
// ═══════════════════════════════════════════════════════════════
function analyzeTitleKeywords(title) {
  if (!title || typeof title !== 'string') return '';
  const words = title.split(/[\s\-_]+/).filter(w => w.length > 1);
  const meaningful = words.filter(w => !/^(the|and|for|with|of|in|on|a|an|is|are|to)$/i.test(w));
  const seen = new Set();
  return meaningful.filter(w => { const l = w.toLowerCase(); if (seen.has(l)) return false; seen.add(l); return true; }).join(', ');
}

function extractSectionKeywords(heading, description) {
  const text = [heading, description].filter(Boolean).join(' ');
  if (!text) return '';
  const clean = text.replace(/<[^>]*>/g, ' ').replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const words = clean.split(' ').filter(w => w.length > 2 && !/^(the|and|for|with|that|this|from|your|have|been|will|each|more|can|its|not|but|are|all|has|our|who|how|what|when|where|which)$/i.test(w));
  const seen = new Set();
  return words.filter(w => { const l = w.toLowerCase(); if (seen.has(l)) return false; seen.add(l); return true; }).join(', ');
}

// ═══════════════════════════════════════════════════════════════
// generatePrompts — 主函数
// ═══════════════════════════════════════════════════════════════
function generatePrompts(descFile, options = {}) {
  const productKeywords = analyzeTitleKeywords(options.product || '') || options.product || '';
  const titleKeywords = analyzeTitleKeywords(options.title || '') || '';
  const titleKwUse = titleKeywords && titleKeywords !== productKeywords ? titleKeywords : '';
  const allTitleKw = [productKeywords, titleKwUse].filter(Boolean).join(', ');

  const dispersionItems = (options.dispersion || '').split(/[,;，；]/).map(s => s.trim()).filter(Boolean);
  
  const desc = JSON.parse(fs.readFileSync(descFile, 'utf8'));
  const prompts = [];
  const sectionImgCount = {};
  let globalIdx = 0;

  // cardIndex: position in order[] for cross-card scene variation
  const orderMap = {};
  (desc.order || []).forEach((k, i) => { orderMap[k] = i; });

  for (const [sectionKey, section] of Object.entries(desc.sections || {})) {
    const st = section.type || 'unknown';
    const styleInfo = STYLE_MAP[st] || { style: 'product photography', scene: 'studio environment', tone: 'neutral' };
    const cardIndex = orderMap[sectionKey] !== undefined ? orderMap[sectionKey] : 0;

    // Section-level text
    const heading = (section.settings?.heading?.text || section.settings?.title?.text || '').trim();
    const descText = (section.settings?.description?.text || section.settings?.text?.text || '').trim();
    const sectionKw = extractSectionKeywords(heading, descText);
    if (!sectionImgCount[sectionKey]) sectionImgCount[sectionKey] = 0;

    function buildPrompt() {
      const seq = sectionImgCount[sectionKey];
      const view = VIEW_MATRIX[seq % VIEW_MATRIX.length];
      const anchor = IMAGE_ANCHORS[seq % IMAGE_ANCHORS.length];
      sectionImgCount[sectionKey]++;

      const parts = [];
      // Layer 1: Title Keywords (全局不变)
      if (allTitleKw) parts.push(allTitleKw);
      // Layer 2: Section Keywords (同卡片不变)
      if (sectionKw) parts.push(sectionKw);
      // Layer 3: Card Scene (每卡片不同 — 解决跨卡片相似)
      const cardScene = getCardScene(st, cardIndex);
      parts.push(cardScene);
      // Layer 4: Image Anchor (每图不同 — 解决卡片内相似)
      parts.push(anchor);
      // Layer 5: Dispersion (每图轮换)
      const dispItem = dispersionItems[seq % Math.max(dispersionItems.length, 1)] || view.dispersion;
      parts.push(dispItem);
      // Layer 6: Visual attributes
      parts.push(`${view.view} ${view.comp}`);
      parts.push(styleInfo.scene);
      parts.push(styleInfo.style);
      parts.push(`${styleInfo.tone} tones`);
      parts.push(view.light);
      parts.push('8K ultra HD, commercial grade');
      parts.push('no text, no logos, no watermarks, no letters');
      return parts.join(', ');
    }

    // Section-level images
    for (const [fn, fv] of Object.entries(section.settings || {})) {
      if (fv && typeof fv === 'object' && 'src' in fv && !fv.src) {
        prompts.push({ index: globalIdx, prompt: buildPrompt(), sectionKey, sectionType: st, blockKey: '__section__', blockType: '__section__', fieldName: fn, width: fv.width || 0, height: fv.height || 0 });
        globalIdx++;
      }
    }
    // Block-level images
    for (const [bk, block] of Object.entries(section.blocks || {})) {
      for (const [fn, fv] of Object.entries(block.settings || {})) {
        if (fv && typeof fv === 'object' && 'src' in fv && !fv.src) {
          prompts.push({ index: globalIdx, prompt: buildPrompt(), sectionKey, sectionType: st, blockKey: bk, blockType: block.type || '?', fieldName: fn, width: fv.width || 0, height: fv.height || 0 });
          globalIdx++;
        }
      }
    }
  }
  return prompts;
}

// ═══════════════════════════════════════════════════════════════
// CLI
// ═══════════════════════════════════════════════════════════════
function main() {
  const args = process.argv.slice(2);
  if (args.length < 1) {
    console.log('用法: node scripts/products/generate-prompts.js <desc_file> [options]');
    console.log('  --product=   产品标题（自动拆分关键词）');
    console.log('  --dispersion= 发散关键词（逗号分隔）');
    process.exit(1);
  }
  const filePath = args[0];
  const opts = {};
  for (const a of args.slice(1)) {
    const m = a.match(/^--(\w+)=(.+)$/);
    if (m) opts[m[1]] = m[2];
  }
  if (!fs.existsSync(filePath)) { console.error('File not found:', filePath); process.exit(1); }

  const prompts = generatePrompts(filePath, opts);
  const outPath = require('../base/runtime-context').tempPath('_product_prompts.json');
  fs.writeFileSync(outPath, JSON.stringify(prompts, null, 2));
  console.log(`[generate-prompts v4] ${prompts.length} prompts → ${outPath}`);
  prompts.forEach((p, i) => {
    console.log(`  ${i + 1}. [${p.sectionType}#${p.sectionKey.slice(-4)}] "${p.prompt.substring(0, 90)}..."`);
  });
}
main();
