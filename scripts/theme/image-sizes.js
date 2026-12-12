/**
 * 图片推荐尺寸 — 按模版 identity 区分（从 schemas 动态加载）
 *
 * 两个模版（new_default_theme / new_default_theme_b2b）的装修卡片建议尺寸可能不同。
 * 数据源：docs/theme/schemas/{identity}/*.json（extract-theme-schemas.js 从 liquid 生成），
 *         提取 image_picker 的 recommended_image_size。
 * 不再硬编码，schema 更新后无需改本文件。
 *
 * 用法:
 *   const { getRecommendedSize } = require('./image-sizes');
 *   const size = getRecommendedSize('new_default_theme_b2b', 'icon-box', 'iconbox', 'image');
 *   // → { width: 400, height: 400 } 或 null
 */

const fs = require('fs');
const path = require('path');

const SCHEMAS_ROOT = path.join(__dirname, '..', '..', 'docs', 'theme', 'schemas');
const DEFAULT_IDENTITY = 'new_default_theme';
const IDENTITIES = ['new_default_theme', 'new_default_theme_b2b'];

// ════════════════════════════════════════════════════════════
// 从 schemas JSON 提取（模块加载时执行一次 + 内存缓存）
// 结构：{ sectionType: { blockType|'.section': { fieldId: {w,h} } } }
// ════════════════════════════════════════════════════════════

const _cache = {};

function loadIdentity(identity) {
  if (_cache[identity]) return _cache[identity];
  const dir = path.join(SCHEMAS_ROOT, identity);
  const db = { section: {}, block: {} };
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

    // Section 级 image_picker 尺寸
    if (Array.isArray(schema.settings)) {
      const secSizes = {};
      for (const s of schema.settings) {
        if (s && s.id && s.type === 'image_picker' && s.recommended_image_size && s.recommended_image_size.width && s.recommended_image_size.height) {
          secSizes[s.id] = { w: s.recommended_image_size.width, h: s.recommended_image_size.height };
        }
      }
      if (Object.keys(secSizes).length > 0) db.section[sectionType] = secSizes;
    }

    // Block 级 image_picker 尺寸（按 blockType 分组，'.section' 表示 section 级字段存于 block 上下文）
    if (Array.isArray(schema.blocks)) {
      const blockSizes = {};
      for (const b of schema.blocks) {
        if (!b || !b.type || !Array.isArray(b.settings)) continue;
        const sizes = {};
        for (const s of b.settings) {
          if (s && s.id && s.type === 'image_picker' && s.recommended_image_size && s.recommended_image_size.width && s.recommended_image_size.height) {
            sizes[s.id] = { w: s.recommended_image_size.width, h: s.recommended_image_size.height };
          }
        }
        if (Object.keys(sizes).length > 0) blockSizes[b.type] = sizes;
      }
      if (Object.keys(blockSizes).length > 0) db.block[sectionType] = blockSizes;
    }
  }
  _cache[identity] = db;
  return db;
}

loadIdentity(DEFAULT_IDENTITY);
loadIdentity('new_default_theme_b2b');

// ════════════════════════════════════════════════════════════
// 获取推荐尺寸 — identity 感知
// ════════════════════════════════════════════════════════════
const IDENTITY_MAP = {
  'new_default_theme': _cache[DEFAULT_IDENTITY],
  'new_default_theme_b2b': _cache['new_default_theme_b2b'],
};

function getRecommendedSize(identity, sectionType, blockType, fieldKey) {
  const db = IDENTITY_MAP[identity] || IDENTITY_MAP[DEFAULT_IDENTITY];
  if (!db) return null;

  // 1. Try block-level
  if (db.block[sectionType]) {
    const blockEntry = db.block[sectionType];
    if (blockType && blockEntry[blockType] && blockEntry[blockType][fieldKey] !== undefined) {
      return blockEntry[blockType][fieldKey];
    }
    if (blockEntry['.section'] && blockEntry['.section'][fieldKey] !== undefined) {
      return blockEntry['.section'][fieldKey];
    }
  }

  // 2. Try section-level
  if (db.section[sectionType] && db.section[sectionType][fieldKey] !== undefined) {
    return db.section[sectionType][fieldKey];
  }

  return null;
}

/**
 * 兼容旧版：直接从字段名判断是否应该用 section 级查找
 */
function getSizeByIdentity(identity, sectionType, blockType, fieldKey) {
  const sz = getRecommendedSize(identity, sectionType, blockType, fieldKey);
  if (sz) return sz;
  return null;
}

// 向后兼容导出（原始数据引用）
const B2C = IDENTITY_MAP[DEFAULT_IDENTITY];
const B2B = IDENTITY_MAP['new_default_theme_b2b'];

module.exports = {
  getRecommendedSize,
  getSizeByIdentity,
  B2C,
  B2B,
  IDENTITY_MAP,
  IDENTITIES,
};
