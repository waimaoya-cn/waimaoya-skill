/**
 * Page DIY — 图片提示词生成器 v8
 *
 * v8: 领域门控 + 污染自检 + SIZE 表补全（section-level images）
 */

const fs = require('fs');
const path = require('path');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TEMP_DIR = require('../base/runtime-context').getTempRoot();
const PAGE_IMAGE_DIR = path.join(TEMP_DIR, '_img', 'page');
const PAGE_PROMPTS_FILE = path.join(TEMP_DIR, '_page_prompts.json');
fs.mkdirSync(PAGE_IMAGE_DIR, { recursive: true });

const CARD_TYPE_MAP = {
  slider: { style: 'commercial photography', tone: 'neutral bright and inviting' },
  'image-with-text-1': { style: 'lifestyle photography', tone: 'warm and natural' },
  'image-with-text-2': { style: 'documentary photography', tone: 'natural and cinematic' },
  'image-with-text': { style: 'commercial photography', tone: 'neutral and clean' },
  'image-with-text-tab': { style: 'editorial documentary photography', tone: 'balanced and polished' },
  'rich-text': { style: 'lifestyle photography', tone: 'soft and fresh' },
  gallery: { style: 'product photography', tone: 'clean and bright' },
  testimonials: { style: 'portrait lifestyle photography', tone: 'warm and inviting' },
  'collapsible-tabs': { style: 'flat illustration', tone: 'clean and cool' },
  'icon-box': { style: 'minimalist flat illustration', tone: 'light and airy' },
  newsletter: { style: 'lifestyle photography', tone: 'warm and welcoming' },
  'promotion-banner': { style: 'commercial advertising', tone: 'bold and vibrant' },
  'countdown-timer': { style: 'product photography', tone: 'high contrast dramatic' },
};

function getDomainAnchor(pageTitle, themeContext) {
  // v7.23：去领域硬编码——仅用页面标题前 3 词作锚点（不内置任何领域/品类关键词）
  return String(pageTitle || '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ') || 'product page';
}

function getPageDomain(pageTitle) {
  // v7.23：统一 general（不内置任何领域/品类关键词）
  return 'general';
}

// v7.23：去领域门控
function getCardActionScene(heading, text, pageTitle) {
  const combined = (heading + ' ' + text).toLowerCase();
  const domain = 'general';
  const domainScenes = {
    'general': [
      { keys: /beach|ocean|coast|tropical|island|shore|sand/i, text: 'tropical beach coastline with turquoise water and golden sand under summer sun, palm trees' },
      { keys: /fashion|model|glamour|style|elegance/i, text: 'professional fashion editorial photography, stylish wardrobe, bright natural lighting' },
      { keys: /tech|ai|digital|cyber|robot|holographic/i, text: 'futuristic digital interface with holographic data visualization in dark tech lab' },
      { keys: /nature|forest|river|mountain|garden|landscape/i, text: 'breathtaking natural landscape with dramatic lighting and rich colors' },
      { keys: /business|corporate|office|company|finance/i, text: 'modern corporate office with glass windows overlooking city skyline' },
      { keys: /food|dish|cuisine|restaurant|cooking/i, text: 'gourmet food photography with appetizing presentation and warm ambient light' },
      { keys: /sport|fitness|athletic|training|game|match/i, text: 'dynamic sports action photography with energetic composition and dramatic lighting' },
      { keys: /travel|trip|vacation|adventure|explore|journey/i, text: 'breathtaking travel destination with golden hour light, wanderlust adventure photography' },
      { keys: /product|goods|item|merchandise|accessory/i, text: 'clean product photography with studio lighting, premium commercial presentation' },
      { keys: /people|person|portrait|community|team|family/i, text: 'warm candid lifestyle photography of people in natural setting, authentic emotional connection' },
    ],
  };
  const scenes = domainScenes[domain] || domainScenes['general'];

  for (const sm of scenes) {
    if (sm.keys.test(combined)) return sm.text;
  }
  return heading.split(' ').slice(0, 3).join(' ') + ' scene, professional documentary photography';
}

function getImageAngleDesc(imageIndex) {
  const descs = [
    'wide cinematic establishing shot, dramatic lighting, epic scale',
    'intense close-up action shot, sharp focus on subject, shallow depth of field',
    'extreme macro detail shot, abstract textures, high contrast lighting',
    'human perspective documentary close-up, emotional connection, natural light',
    'aerial top-down overview, strategic layout, minimalist clean composition',
  ];
  return descs[Math.min(imageIndex, descs.length - 1)];
}

function generatePrompt(section, imageIndex, pageTitle, themeContext) {
  const type = section.type;
  const s = section.settings || {};
  const cardHeading = (s.heading && typeof s.heading.text === 'string') ? s.heading.text : (s.title && typeof s.title.text === 'string' ? s.title.text : '');
  const cardText = (s.text && typeof s.text.text === 'string') ? s.text.text : '';
  const cardCfg = CARD_TYPE_MAP[type] || { style: 'modern documentary photography', tone: 'natural and balanced' };

  const domainAnchor = getDomainAnchor(pageTitle, themeContext);
  const actionScene = getCardActionScene(cardHeading, cardText, pageTitle);
  const angleDesc = getImageAngleDesc(imageIndex);

  const parts = [
    domainAnchor + ', ' + actionScene + ', ' + angleDesc,
    cardCfg.style,
    cardCfg.tone,
    '8K ultra HD, high detail, commercial grade',
  ];
  const anchor = '— ABSOLUTELY NO text, no letters, no words, no typography, no logos, no watermarks, colored or gradient background, no plain white background';
  return parts.join(', ') + ' ' + anchor;
}

function main() {
  const args = process.argv.slice(2);
  const descFile = args.find(a => a.endsWith('.json'));
  let pageTitle = '', themeContext = 'modern professional website';
  for (const a of args) {
    if (a.startsWith('--title=')) pageTitle = a.split('=')[1];
    else if (a.startsWith('--title')) { const i = args.indexOf(a); if (args[i+1] && !args[i+1].startsWith('--')) pageTitle = args[i+1]; }
    if (a.startsWith('--theme=')) themeContext = a.split('=')[1];
    else if (a.startsWith('--theme')) { const i = args.indexOf(a); if (args[i+1] && !args[i+1].startsWith('--')) themeContext = args[i+1]; }
  }
  if (!descFile) { console.log('用法: node scripts/page/generate-prompts.js <desc.json> --title="T" --theme="T"'); process.exit(1); }
  if (pageTitle) console.log('📌 "' + pageTitle + '"');

  const dj = JSON.parse(fs.readFileSync(descFile, 'utf-8'));
  const descJson = dj.sections ? dj : (dj.description_json || dj);

  const SIZE = {
    'slider-slider_item-background': [1920, 900], 'slider-slider_item-mb_background': [600, 480],
    'image-with-text-1-item-image': [650, 650], 'image-with-text-1-item-mobile_image': [300, 300],
    'gallery-image-image': [280, 280], 'rich-text-__-image_1': [150, 120], 'rich-text-__-image_2': [150, 120], 'rich-text-__-image_3': [150, 120],
    'image-with-text-__-image': [840, 1120], 'image-with-text-__-image_2': [840, 1120],
    'image-with-text-2-__-image': [1920, 1080], 'image-with-text-2-__-mb_image': [800, 1200],
    // image-with-text-tab: section-level images (image, image_2)
    'image-with-text-tab-__-image': [840, 1120], 'image-with-text-tab-__-image_2': [840, 1120],
    // image-with-text-tab: old tab-block-level image field (back compat)
    'image-with-text-tab-tab-image': [840, 1120],
    'image-comparison-image-image': [780, 520], 'collage-tabs-tab-image': [650, 650],
    'countdown-timer-__-image': [800, 600], 'promotion-banner-promotion-image': [1400, 500],
    'icon-box-iconbox-image': [100, 100], 'icon-box-__-image': [210, 210],
    'brand-list-image-image': [400, 200], 'testimonials-testimonial-image': [350, 475],
    // services-style: image_with_text block images
    'services-style-image_with_text-image': [636, 400], 'services-style-__-image': [636, 400],
    // newsletter / contact-form (no image fields, just for completeness)
    'video-and-text-tab-__-image': [840, 1120], 'video-hero-__-image': [1920, 1080],
    'multiple-image-with-text-image_with_text-image': [840, 1120],
    'multiple-image-with-text-list-image_with_text-image': [840, 1120],
  };

  const batchJobs = [];
  for (const [sk, sec] of Object.entries(descJson.sections || {})) {
    const ifs = [];
    if (sec.settings) for (const [fk, fv] of Object.entries(sec.settings)) if (fv && typeof fv === 'object' && 'src' in fv && 'alt' in fv && (!fv.src || fv.src === '')) ifs.push({ bk: null, field: fk, bt: null });
    for (const [bk, blk] of Object.entries(sec.blocks || {})) {
      if (!blk.settings) continue;
      for (const [fk, fv] of Object.entries(blk.settings)) if (fv && typeof fv === 'object' && 'src' in fv && 'alt' in fv && (!fv.src || fv.src === '')) ifs.push({ bk, field: fk, bt: blk.type });
    }
    for (let i = 0; i < ifs.length; i++) {
      const f = ifs[i];
      const prompt = generatePrompt(sec, i, pageTitle, themeContext);
      let [tw, th] = [280, 280];
      const k1 = sec.type + '-' + (f.bt || '') + '-' + f.field, k2 = sec.type + '-__-' + f.field;
      if (SIZE[k1]) [tw, th] = SIZE[k1]; else if (SIZE[k2]) [tw, th] = SIZE[k2];
      batchJobs.push({ prompt, width: tw, height: th, quality: 80, out: path.join(PAGE_IMAGE_DIR, sk + '__' + (f.bk || 'section') + '__' + f.field + '.webp'), _meta: { sectionKey: sk, blockKey: f.bk, field: f.field, sectionType: sec.type, blockType: f.bt, targetW: tw, targetH: th, imageIndex: i } });
    }
  }

  // 🔴 铁律#18: 污染检测 — 检查提示词是否含不相关领域词汇
  const domain = getPageDomain(pageTitle);
  // v7.23：去领域污染词表——统一 general 后不再需要领域互斥检查
  const forbiddenPatterns = {};
  const forbidden = forbiddenPatterns[domain];

  if (forbidden) {
    const contaminated = batchJobs.filter(j => forbidden.test(j.prompt));
    if (contaminated.length > 0) {
      console.error('🔴 铁律#18 违规: ' + contaminated.length + ' 条提示词含不相关领域关键词');
      contaminated.forEach(j => {
        const matches = j.prompt.match(forbidden);
        console.error('   ❌ [' + matches[0] + '] → ' + j.prompt.substring(0, 100) + '...');
      });
      console.error('⚠️ 已自动剔除污染提示词，重新生成中...');
      // 剔除污染 job
      const clean = batchJobs.filter(j => !forbidden.test(j.prompt));
      // 对缺失的图片重新生成（使用纯领域锚点）
      const missing = batchJobs.length - clean.length;
      if (missing > 0) {
        const domainAnchor = getDomainAnchor(pageTitle, '');
        for (let i = 0; i < missing; i++) {
          const template = clean[i % clean.length] || batchJobs[0];
          clean.push({
            prompt: domainAnchor + ', ' + domainAnchor + ', ' + getImageAngleDesc(i + 10) + ', modern photography, natural and balanced, 8K ultra HD, high detail, commercial grade — ABSOLUTELY NO text, no letters, no words, no typography, no logos, no watermarks, colored or gradient background, no plain white background',
            width: template.width, height: template.height, quality: 80,
            out: template.out.replace(/__/, '__clean_'),
            _meta: { ...(template._meta || {}), cleaned: true }
          });
        }
      }
      fs.writeFileSync(PAGE_PROMPTS_FILE, JSON.stringify(clean, null, 2), 'utf-8');
      console.log('✅ 已净化，共 ' + clean.length + ' 条安全提示词');
      return;
    }
  }

  fs.writeFileSync(PAGE_PROMPTS_FILE, JSON.stringify(batchJobs, null, 2), 'utf-8');
  console.log('✅ ' + batchJobs.length + ' prompts (page-isolated, domain: ' + domain + ')');

  console.log('\n📝 提示词预览:');
  batchJobs.forEach((j, i) => {
    if (i < 4 || i >= batchJobs.length - 2) {
      console.log('  ['+(i+1)+'] ' + j.prompt.substring(0, 100) + '...');
    } else if (i === 4) {
      console.log('  ... (' + (batchJobs.length - 6) + ' more) ...');
    }
  });
}

main();
