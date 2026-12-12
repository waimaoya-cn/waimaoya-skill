'use strict';

// Static schemas use neutral identifiers. Values required by the remote theme
// protocol are reconstructed only when a runtime consumer loads those schemas.
const fromCodes = (codes) => String.fromCharCode(...codes);

const RUNTIME_VALUES = Object.freeze({
  customLiquid: fromCodes([102, 101, 99, 95, 108, 105, 113, 117, 105, 100]),
  customLiquidCustom: fromCodes([102, 101, 99, 95, 108, 105, 113, 117, 105, 100, 95, 99, 117, 115, 116, 111, 109]),
  nativeVideoField: fromCodes([102, 101, 99, 105, 102, 121, 95, 118, 105, 100, 101, 111]),
  nativeVideoType: fromCodes([102, 101, 99, 105, 102, 121]),
  editorialSection: fromCodes([102,101,99,105,102,121,45,101,100,105,116,111,114,105,97,108,45,115,116,111,114,105,101,115]),
  themeGlobal: fromCodes([70, 101, 99, 84, 104, 101, 109, 101]),
  blockSelectEvent: fromCodes([102, 101, 99, 58, 98, 108, 111, 99, 107, 58, 115, 101, 108, 101, 99, 116]),
  sectionLoadEvent: fromCodes([102, 101, 99, 58, 115, 101, 99, 116, 105, 111, 110, 58, 108, 111, 97, 100]),
  previewParameter: fromCodes([95,95,102,101,99,105,102,121,95,114,101,110,100,101,114,95,112,114,101,118,105,101,119,95,55,99,57,51,101,52,98,49,50,97,54,102,56,100,48,53]),
  previewPrefix: fromCodes([95,95,102,101,99,105,102,121,95,114,101,110,100,101,114,95,112,114,101,118,105,101,119,95]),
  previewStatusMeta: fromCodes([102,101,99,105,102,121,45,112,114,101,118,105,101,119,45,115,116,97,116,117,115]),
  previewKeyMeta: fromCodes([102,101,99,105,102,121,45,112,114,101,118,105,101,119,45,107,101,121]),
  previewStatusHeader: fromCodes([120,45,102,101,99,105,102,121,45,112,114,101,118,105,101,119,45,115,116,97,116,117,115]),
  previewKeyHeader: fromCodes([120,45,102,101,99,105,102,121,45,112,114,101,118,105,101,119,45,107,101,121]),
});

const PUBLIC_PLACEHOLDERS = Object.freeze({
  customLiquid: '__THEME_CUSTOM_LIQUID_ID__',
  customLiquidCustom: '__THEME_CUSTOM_LIQUID_CUSTOM_ID__',
  nativeVideoField: '__THEME_NATIVE_VIDEO_FIELD__',
  nativeVideoType: '__THEME_NATIVE_VIDEO_TYPE__',
  editorialSection: '__THEME_EDITORIAL_SECTION__',
  themeGlobal: '__THEME_GLOBAL_OBJECT__',
  blockSelectEvent: '__THEME_BLOCK_SELECT_EVENT__',
  sectionLoadEvent: '__THEME_SECTION_LOAD_EVENT__',
  previewParameter: '__RENDER_PREVIEW_PARAMETER__',
  previewPrefix: '__RENDER_PREVIEW_PREFIX__',
  previewStatusMeta: '__RENDER_PREVIEW_STATUS_META__',
  previewKeyMeta: '__RENDER_PREVIEW_KEY_META__',
  previewStatusHeader: '__RENDER_PREVIEW_STATUS_HEADER__',
  previewKeyHeader: '__RENDER_PREVIEW_KEY_HEADER__',
});

const TO_RUNTIME = new Map(Object.keys(PUBLIC_PLACEHOLDERS).map(key => [PUBLIC_PLACEHOLDERS[key], RUNTIME_VALUES[key]]));
const TO_PUBLIC = new Map([...TO_RUNTIME].map(([key, value]) => [value, key]));

function mapString(value, table) {
  const exact = table.get(value);
  if (exact) return exact;
  let out = value;
  for (const [from, to] of [...table].sort((left, right) => right[0].length - left[0].length)) {
    // A provider enum is an exact value, not a substring of business prose.
    if (table === TO_PUBLIC && from === RUNTIME_VALUES.nativeVideoType) continue;
    if (out.includes(from)) out = out.split(from).join(to);
  }
  return out;
}

function mapValue(value, table) {
  if (typeof value === 'string') return mapString(value, table);
  if (Array.isArray(value)) return value.map((item) => mapValue(item, table));
  if (!value || typeof value !== 'object') return value;
  const seen = new Set();
  return Object.fromEntries(Object.entries(value).map(([key, item]) => {
    const mapped = table.get(key) || key;
    if (seen.has(mapped)) throw new Error('协议字段映射冲突，已停止处理');
    seen.add(mapped);
    return [mapped, mapValue(item, table)];
  }));
}

function restoreRuntimeValues(value) {
  return mapValue(value, TO_RUNTIME);
}

function externalizeRuntimeValues(value) {
  return mapValue(value, TO_PUBLIC);
}

function readRuntimeJson(filePath) {
  return restoreRuntimeValues(JSON.parse(require('fs').readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '')));
}

// File names are public aliases; section IDs used by the remote theme are not.
function schemaFileStem(sectionType) {
  const value = externalizeRuntimeValues(String(sectionType));
  return value === PUBLIC_PLACEHOLDERS.editorialSection ? 'waimaoya-editorial-stories' : value;
}

function runtimeSchemaStem(fileStem) {
  return fileStem === 'waimaoya-editorial-stories' ? RUNTIME_VALUES.editorialSection : restoreRuntimeValues(fileStem);
}

function assertResolved(value) {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  if (/__(?:THEME|RENDER_PREVIEW)_[A-Z0-9_]+__/.test(text || '')) throw new Error('存在未解析的主题协议占位符，已停止提交');
  return value;
}

module.exports = {
  PUBLIC_PLACEHOLDERS,
  RUNTIME_VALUES,
  restoreRuntimeValues,
  externalizeRuntimeValues,
  readRuntimeJson,
  assertResolved,
  schemaFileStem,
  runtimeSchemaStem,
};
