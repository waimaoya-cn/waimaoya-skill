/**
 * WaiMaoYa 模版装修 — Block/Section 图片字段映射表（从 schemas 动态加载）
 *
 * ⚠️ 铁律：block settings 的字段名必须与 section.liquid 的 {% schema %} 中
 *    blocks[].settings[].id 完全一致，不能凭想象猜测。
 *
 * 本文件不再硬编码数据，而是从 docs/theme/schemas/{identity}/*.json
 * （extract-theme-schemas.js 从 liquid 生成的权威总结）动态提取。
 * 更新 schema 后无需改本文件。
 *
 * 用法:
 *   const { getBlockImageFields, getSectionImageFields } = require('./block-image-fields');
 *   const fields = getBlockImageFields('new_default_theme_b2b');
 */

const fs = require('fs');
const path = require('path');

const SCHEMAS_ROOT = path.join(__dirname, '..', '..', 'docs', 'theme', 'schemas');
const DEFAULT_IDENTITY = 'new_default_theme';
const IDENTITIES = ['new_default_theme', 'new_default_theme_b2b'];

// 图片字段类型集合（schema settings 中视为"图片"的类型）
const IMAGE_TYPES = new Set(['image_picker', 'image_picker_mobile', 'video']);

// ════════════════════════════════════════════════════════════
// 从 schemas JSON 提取（模块加载时执行一次 + 内存缓存）
// ════════════════════════════════════════════════════════════

const _cache = {};

function loadIdentity(identity) {
  if (_cache[identity]) return _cache[identity];
  const dir = path.join(SCHEMAS_ROOT, identity);
  const db = { block: {}, section: {}, iconSkip: {} };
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
      continue; // 跳过损坏文件
    }

    // 1. Block 级图片字段：blocks[].settings[].type ∈ IMAGE_TYPES
    const blockMap = {};
    if (Array.isArray(schema.blocks)) {
      for (const b of schema.blocks) {
        if (!b || !b.type || !Array.isArray(b.settings)) continue;
        const imgFields = [];
        for (const s of b.settings) {
          if (s && s.id && IMAGE_TYPES.has(s.type)) imgFields.push(s.id);
        }
        if (imgFields.length > 0) blockMap[b.type] = imgFields;
      }
    }
    if (Object.keys(blockMap).length > 0) db.block[sectionType] = blockMap;

    // 2. Section 级图片字段：settings[].type ∈ IMAGE_TYPES
    const secFields = [];
    if (Array.isArray(schema.settings)) {
      for (const s of schema.settings) {
        if (s && s.id && IMAGE_TYPES.has(s.type)) secFields.push(s.id);
      }
    }
    if (secFields.length > 0) db.section[sectionType] = secFields;
  }
  _cache[identity] = db;
  return db;
}

// 预加载两个 identity（保持 BLOCK_IMAGE_FIELDS 等向后兼容导出可用）
loadIdentity(DEFAULT_IDENTITY);
loadIdentity('new_default_theme_b2b');

const B2C_BLOCK_IMAGE_FIELDS = _cache[DEFAULT_IDENTITY].block;
const B2B_BLOCK_IMAGE_FIELDS = _cache['new_default_theme_b2b'].block;
const B2C_SECTION_IMAGE_FIELDS = _cache[DEFAULT_IDENTITY].section;
const B2B_SECTION_IMAGE_FIELDS = _cache['new_default_theme_b2b'].section;
const B2C_BLOCK_ICON_SKIP = _cache[DEFAULT_IDENTITY].iconSkip;
const B2B_BLOCK_ICON_SKIP = _cache['new_default_theme_b2b'].iconSkip;

// ════════════════════════════════════════════════════════════
// Identity-aware 查询函数
// ════════════════════════════════════════════════════════════
function getDb(identity) {
  return _cache[identity] || _cache[DEFAULT_IDENTITY];
}

function getBlockImageFields(identity) {
  return getDb(identity).block;
}
function getSectionImageFields(identity) {
  return getDb(identity).section;
}
function getBlockIconSkip(identity) {
  return getDb(identity).iconSkip;
}

// ════════════════════════════════════════════════════════════
// 向后兼容导出（默认 B2C）
// ════════════════════════════════════════════════════════════
const BLOCK_IMAGE_FIELDS = B2C_BLOCK_IMAGE_FIELDS;
const SECTION_IMAGE_FIELDS = B2C_SECTION_IMAGE_FIELDS;
const BLOCK_ICON_SKIP = B2C_BLOCK_ICON_SKIP;

module.exports = {
  BLOCK_IMAGE_FIELDS,
  SECTION_IMAGE_FIELDS,
  BLOCK_ICON_SKIP,
  getBlockImageFields,
  getSectionImageFields,
  getBlockIconSkip,
  B2C_BLOCK_IMAGE_FIELDS,
  B2B_BLOCK_IMAGE_FIELDS,
  B2C_SECTION_IMAGE_FIELDS,
  B2B_SECTION_IMAGE_FIELDS,
  DEFAULT_IDENTITY,
  IDENTITIES,
};
