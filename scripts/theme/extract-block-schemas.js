require('../base/legacy-compat').importLegacyEnvironment();
/**
 * 从 section.liquid 文件提取所有 section 的 block settings 的图片字段映射
 * 运行: node scripts/theme/extract-block-schemas.js
 */
const fs = require('fs');
const path = require('path');

const SECTIONS_DIR = process.env.WAI_MAO_YA_THEME_SECTIONS || '';
const OUT_PATH = __dirname + '/block-image-fields.js';

if (!fs.existsSync(SECTIONS_DIR)) {
  console.error('❌ Theme sections directory not found.');
  console.error('   Set WAI_MAO_YA_THEME_SECTIONS env var to your theme sections/ folder.');
  console.error('   Example: set/export WAI_MAO_YA_THEME_SECTIONS=<你的主题 sections 目录>（Windows: set ...；macOS/Linux: export ...）');
  console.error('   Example (Mac/Linux): export WAI_MAO_YA_THEME_SECTIONS=./path/to/theme/sections');
  process.exit(1);
}

const SKIP_TYPES = new Set([
  'main-product', 'main-product-details-tabs', 'main-collection-page-header',
  'main-collection-product-grid', 'main-blog-article', 'main-blog-collection',
  'main-cart', 'main-contact', 'main-customer-account', 'main-customer-addresses',
  'main-customer-login', 'main-customer-register', 'main-customer-reset-password',
  'main-customer-order', 'main-customer-order-info', 'main-customer-order-checkout',
  'main-customer-order-query', 'main-page', 'main-search', 'main-pay-success',
  'main-customer-wechat-bind', 'main-customer-resetpw', 'main-customer-favorite',
  'main-customer-favorite-products', 'main-customer-b2c-inquire', 'main-customer-b2c-inquire-info',
  'main-review-page', 'not-found', 'breadcrumb', 'page-about-us', 'page-faqs', 'page-find-a-store',
  'header', 'footer', 'annoucement', 'custom-code', 'empty-space',
  // addons / special sections without image blocks
  'addons-group', 'page_bottom', 'product-recommendations', 'product-reviews',
  'ajax-cart-drawer', 'ajax-search-template', 'ajax-coupon-template',
  'ajax-collections-product-list-template', 'ajax-collections-product-quick-view',
  'ajax-customer-favorite', 'ajax-customer-favorite-products', 'ajax-customer-inquires',
  'ajax-customer-inquire-info', 'ajax-customer-orders',
  'ajax-product-review-list', 'ajax-pagination', 'ajax-rebate-template',
  'ajax-affiliate-balance-history', 'ajax-affiliate-commission', 'ajax-affiliate-withdraw-history',
  'ajax-seckill-template', 'ajax-storefront-filters-searchengines',
  'aliylbb-recommend-collections', 'aliylbb-recommend-common', 'aliylbb-recommend-product',
  'cart-template', 'collection-list-template', 'customer-addresses', 'customer-order-info',
  'affiliate-apply', 'affiliate-apply-waiting', 'affiliate-balance', 'affiliate-banner-card',
  'affiliate-commission', 'affiliate-dashboard', 'affiliate-guide', 'affiliate-help',
  'affiliate-level', 'affiliate-link', 'affiliate-login-card', 'affiliate-login-2-card',
  'affiliate-payment', 'affiliate-questions-card', 'affiliate-report',
  'affiliate-step-icon-card', 'affiliate-text-content-card',
  'coupon-page', 'rebate-page', 'seckill-page',
]);

function extractSectionType(filename) {
  return filename.replace('.liquid', '');
}

function findBlocks(schema) {
  if (!schema || !schema.blocks) return [];
  const results = [];
  for (const block of schema.blocks) {
    const blockType = block.type;
    const imageFields = [];
    if (block.settings) {
      for (const s of block.settings) {
        if (s.type === 'image_picker' || s.type === 'image_picker_mobile' || s.type === 'video') {
          imageFields.push(s.id);
        }
      }
    }
    if (imageFields.length > 0) {
      results.push({ blockType, imageFields });
    }
  }
  return results;
}

function main() {
  const files = fs.readdirSync(SECTIONS_DIR).filter(f => f.endsWith('.liquid'));
  const result = {};

  for (const file of files) {
    const sectionType = extractSectionType(file);
    if (SKIP_TYPES.has(sectionType)) continue;

    const content = fs.readFileSync(path.join(SECTIONS_DIR, file), 'utf8');
    const schemaMatch = content.match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/);
    if (!schemaMatch) continue;

    try {
      const schema = JSON.parse(schemaMatch[1].trim());
      const blocks = findBlocks(schema);
      if (blocks.length > 0) {
        const blockMap = {};
        for (const b of blocks) {
          blockMap[b.blockType] = b.imageFields;
        }
        result[sectionType] = blockMap;
      }
    } catch (e) {
      console.error(`Parse error: ${file}: ${e.message}`);
    }
  }

  // Generate output
  const output = `/**
 * WaiMaoYa 模版装修 — Block 图片字段映射表
 * 
 * ⚠️ 铁律：block settings 的字段名必须与 section.liquid 的 {% schema %} 中 
 *    blocks[].settings[].id 完全一致，不能凭想象猜测。
 * 
 * 错误示例：icon-box 的 block iconbox 的图片字段 id 是 "image"，不能写成 "icon"
 * 
 * 本文件由 scripts/theme/extract-block-schemas.js 从实际 section.liquid 生成，是权威参考。
 * 重新生成: node scripts/theme/extract-block-schemas.js
 */

const BLOCK_IMAGE_FIELDS = require('../base/runtime-protocol').restoreRuntimeValues(${JSON.stringify(require('../base/runtime-protocol').externalizeRuntimeValues(result), null, 2)});

module.exports = { BLOCK_IMAGE_FIELDS };
`;

  fs.writeFileSync(OUT_PATH, output, 'utf8');
  console.log(`Generated: ${OUT_PATH}`);
  console.log(`Sections with image blocks: ${Object.keys(result).length}`);
  for (const [k, v] of Object.entries(result)) {
    const blocks = Object.entries(v).map(([bt, fs]) => `${bt}: [${fs.join(', ')}]`).join(' | ');
    console.log(`  ${k}: ${blocks}`);
  }
}

main();
