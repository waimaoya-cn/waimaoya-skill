/**
 * WaiMaoYa 电商 prompt 增强器 — 业务层
 *
 * 这是业务代码，不属于通用 AI 图片生成封装。
 * 如果需要不同的增强逻辑，可以修改这里或创建新的 enhancer 文件。
 *
 * 用法:
 *   const { enhancePrompt } = require('./prompt-enhancer');
 *   const finalPrompt = enhancePrompt('夏季沙滩裙', 'banner');
 *   // → "Professional e-commerce website hero banner..., 夏季沙滩裙, flowing dress..., no text..."
 */

const ECOMMERCE_ANCHOR =
  '-- designed for cross-border e-commerce store, ABSOLUTELY NO text, no letters, no words, no typography, no logos, no watermarks, no brand names, no slogans — the image must be text-free, colored or gradient background, no plain white background';

const PROMPT_TEMPLATES = {
  banner: {
    prefix: 'Professional e-commerce website hero banner for cross-border online store, ',
    suffix: ', wide landscape composition, clean layout, high-end fashion photography style, soft lighting, commercial product photography',
  },
  ad: {
    prefix: 'E-commerce product advertisement for cross-border online store, ',
    suffix: ', eye-catching composition, commercial photography, warm inviting atmosphere, high-end marketing material',
  },
  product: {
    prefix: 'Professional product photography for e-commerce, ',
    suffix: ', clean white or gradient background, studio lighting, high detail, suitable for product detail page',
  },
  carousel: {
    prefix: 'Website carousel slider image for e-commerce store, ',
    suffix: ', wide format, engaging visual, modern aesthetic, promotional style',
  },
};

const SCENE_KEYWORDS = {
  '连衣裙': 'flowing dress, elegant silhouette, fashion photography',
  '裙': 'flowing dress, elegant silhouette, fashion photography',
  '沙滩': 'beach scene, ocean waves, golden sand, sunset lighting',
  '夏季': 'summer collection, bright colors, light fabrics, vacation vibe',
  '冬季': 'winter collection, cozy warm tones, seasonal style',
  '春季': 'spring collection, fresh pastel colors, blooming aesthetic',
  '秋季': 'autumn collection, warm earthy tones, seasonal fashion',
  '新品': 'new arrival, fresh design, trending style, modern aesthetic',
  '促销': 'sale promotion, special offer, eye-catching badge, urgency feel',
  '折扣': 'discount sale, special price offer, limited time promotion',
  '走马灯': 'carousel banner, sliding hero image, e-commerce homepage',
  '首页': 'homepage hero, store front, main banner, brand showcase',
  '广告': 'advertisement, promotional material, commercial appeal',
  '项链': 'elegant necklace, jewelry photography, luxury accessory',
  '戒指': 'diamond ring, fine jewelry, luxury accessory',
  '鞋': 'fashionable shoes, footwear photography, studio lighting',
  '包': 'handbag, designer bag, fashion accessory',
  '手表': 'luxury watch, timepiece photography, elegant accessory',
  '衬衫': 'fashion shirt, clothing photography, apparel style',
  '裤子': 'fashion pants, clothing photography, apparel style',
  '外套': 'fashion jacket, outerwear photography, apparel style',
  '运动': 'sportswear, athletic style, dynamic energy',
};

/**
 * 根据中文关键词和用途模板增强 prompt
 * @param {string} userText - 用户原始输入（中文/英文均可）
 * @param {string} [imageType='general'] - banner|ad|product|carousel|general
 * @param {string} [provider=''] - provider name（如 doubao-seedream-5 / gpt-image-2）
 * @returns {string} 增强后的 prompt
 */
function enhancePrompt(userText, imageType = 'general', provider = '') {
  let enhanced = userText;
  // 豆包 Seedream 原生支持中文，保留用户中文原文；非豆包 provider 强制英文化
  const isDoubao = provider && provider.includes('doubao');
  if (!isDoubao) {
    for (const [cn, en] of Object.entries(SCENE_KEYWORDS)) {
      if (userText.includes(cn)) enhanced += ', ' + en;
    }
  }
  const tpl = PROMPT_TEMPLATES[imageType];
  if (tpl) enhanced = tpl.prefix + enhanced + tpl.suffix;
  enhanced += ' ' + ECOMMERCE_ANCHOR;
  return enhanced;
}

module.exports = { enhancePrompt, SCENE_KEYWORDS, PROMPT_TEMPLATES, ECOMMERCE_ANCHOR };
