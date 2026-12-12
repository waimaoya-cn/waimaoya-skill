/**
 * WaiMaoYa — Block settings 字段类型映射表（从 schemas 动态加载）
 *
 * 数据源：docs/theme/schemas/{identity}/*.json（extract-theme-schemas.js 从 liquid 生成）。
 * 结构：sectionType > blockType|'section' > { fieldId: type }，
 *       字段类型为 schema settings[].type（language_input / image_picker / select / checkbox / url / text / number / range / color / textarea / data_select 等）。
 *
 * ⚠️ 字段名必须与 section.liquid 的 {% schema %} 中 settings[].id 严格一致。
 * 更新 schema 后无需改本文件。
 */

const fs = require('fs');
const path = require('path');

const SCHEMAS_ROOT = path.join(__dirname, '..', '..', 'docs', 'theme', 'schemas');
const DEFAULT_IDENTITY = 'new_default_theme';
const IDENTITIES = ['new_default_theme', 'new_default_theme_b2b'];

// 🚨 模板 schema 支持的全部字段类型（含 WaiMaoYa 自定义类型）
// 来源：2026-08 深度检查两个 schemas 目录汇总。校验字段 type 是否合法时用此集合。
const KNOWN_TYPES = new Set([
  // 标准类型
  'checkbox', 'color', 'color_scheme', 'header', 'image_picker', 'image_picker_mobile',
  'language_input', 'number', 'paragraph', 'radio', 'range', 'select', 'text',
  'textarea', 'url', 'video',
  // WaiMaoYa 自定义类型（模板 schema 特有）
  'currency', 'language', 'link_list', 'time_picker', 'video_url',
  'selector_contact_us', 'collection', 'collection_tag_select',
  // section_item_type 系列（数据选择器）
  'section_item_type:blog_article', 'section_item_type:blog_collection_articles',
  'section_item_type:custom_page', 'section_item_type:custom_review',
  'section_item_type:menu', 'section_item_type:product',
  'section_item_type:product_collection', 'section_item_type:product_collection_products',
  'section_item_type:short_video',
]);

const _cache = {};

function loadIdentity(identity) {
  if (_cache[identity]) return _cache[identity];
  const dir = path.join(SCHEMAS_ROOT, identity);
  const db = {};
  if (!fs.existsSync(dir)) {
    _cache[identity] = db;
    return db;
  }
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json') || f.startsWith('_')) continue;
    const sectionType = require('../base/runtime-protocol').runtimeSchemaStem(f.replace(/\.json$/, ''));
    let schema;
    try {
      schema = require('../base/runtime-protocol').readRuntimeJson(path.join(dir, f));
    } catch (e) {
      continue;
    }

    const section = {};

    // Section 级字段
    if (Array.isArray(schema.settings)) {
      const secFields = {};
      for (const s of schema.settings) {
        if (s && s.id && s.type) secFields[s.id] = s.type;
      }
      if (Object.keys(secFields).length > 0) section['section'] = secFields;
    }

    // Block 级字段
    if (Array.isArray(schema.blocks)) {
      for (const b of schema.blocks) {
        if (!b || !b.type || !Array.isArray(b.settings)) continue;
        const blockFields = {};
        for (const s of b.settings) {
          if (s && s.id && s.type) blockFields[s.id] = s.type;
        }
        if (Object.keys(blockFields).length > 0) section[b.type] = blockFields;
      }
    }

    if (Object.keys(section).length > 0) db[sectionType] = section;
  }
  _cache[identity] = db;
  return db;
}

loadIdentity(DEFAULT_IDENTITY);
loadIdentity('new_default_theme_b2b');

// 向后兼容：默认 B2C 的映射（BLOCK_SETTINGS_SCHEMA 原为 B2C 数据）
const BLOCK_SETTINGS_SCHEMA = _cache[DEFAULT_IDENTITY];

// 常见错误经验（手工维护，供 Agent 参考）
const COMMON_MISTAKES = {
  'icon-box iconbox title': 'image field is "image" NOT "icon"',
  'collection-list collection_block title': 'field for collection link is "collection" (data_select), not "link" or "url"',
  'product-tabs tab collection': 'field is "collection" (data_select: product_collection_products)',
  'custom-content text title': 'first custom-content uses "title", second uses "title" with different content',
};

module.exports = {
  BLOCK_SETTINGS_SCHEMA,
  COMMON_MISTAKES,
  KNOWN_TYPES,
  getSchemaByIdentity: (id) => _cache[id] || _cache[DEFAULT_IDENTITY],
  IDENTITIES,
};
