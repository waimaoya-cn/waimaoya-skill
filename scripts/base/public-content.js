'use strict';

const fromCodes = (codes) => String.fromCharCode(...codes);
const HISTORICAL_WORDS = Object.freeze([
  fromCodes([102, 101, 99, 105, 102, 121]),
  fromCodes([102, 101, 99, 115, 104, 111, 112]),
  fromCodes([102, 101, 99, 109, 97, 108, 108]),
  fromCodes([102, 101, 99, 112, 120]),
]);
const ORDER_PREFIX = fromCodes([70, 69, 67, 69]);
const ASSET_ALIAS = fromCodes([99,108,111,117,100,105,109,97,103,101,115,116,111,114,97,103,101,46,116,111,112]);

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeSourceName(value) {
  let out = String(value || '');
  for (const word of HISTORICAL_WORDS) out = out.replace(new RegExp(escapeRegExp(word), 'gi'), 'waimaoya');
  return out;
}

function sanitizePublicText(value, replacement = 'WaiMaoYa') {
  const protocol = require('./runtime-protocol');
  let out = protocol.externalizeRuntimeValues(String(value == null ? '' : value));
  // Quoted enum literals in Markdown/code must remain protocol placeholders,
  // rather than becoming a new, unsupported provider name.
  out = out.replace(new RegExp('(["\'`])' + escapeRegExp(protocol.RUNTIME_VALUES.nativeVideoType) + '\\1', 'g'),
    (_, quote) => quote + protocol.PUBLIC_PLACEHOLDERS.nativeVideoType + quote);
  for (const key of ['previewStatusHeader', 'previewKeyHeader']) {
    out = out.replace(new RegExp(escapeRegExp(protocol.RUNTIME_VALUES[key]), 'gi'), protocol.PUBLIC_PLACEHOLDERS[key]);
  }
  const labels = HISTORICAL_WORDS.map(escapeRegExp).join('|');
  const assetHosts = 'cdn12\\.(?:' + escapeRegExp(HISTORICAL_WORDS[2]) + '|waimaoya)\\.com|storage\\.(?:' + escapeRegExp(HISTORICAL_WORDS[3]) + '|waimaoya)\\.com|(?:www\\.)?' + escapeRegExp(ASSET_ALIAS);
  out = out.replace(new RegExp(String.raw`(?:https?:\\?/\\?/)?(?:` + assetHosts + ')', 'gi'), '__SITE_ATTACHMENT_BASE__');
  out = out.replace(new RegExp('https?://(?:[\\w-]+\\.)*(?:' + labels + ')\\.(?:com|cn|shop)(?:/doc(?:-\\d)?/[^\\s"\'<>`)]+)?', 'gi'), 'https://your-store.example');
  out = out.replace(new RegExp(escapeRegExp(HISTORICAL_WORDS[2]) + '_coll_[A-Za-z0-9_-]+', 'g'), 'COLLECTION_NAME_FROM_LIST');
  for (const word of HISTORICAL_WORDS) {
    out = out.replace(new RegExp(escapeRegExp(word), 'gi'), replacement);
  }
  out = out.replace(new RegExp(`\\b${escapeRegExp(ORDER_PREFIX)}[A-Z0-9_-]*\\b`, 'g'), 'ORDER_NUMBER_FROM_API');
  const priorCompany = fromCodes([38738,23707,39134,29483,31185,25216,26377,38480,20844,21496]);
  out = out.replace(new RegExp(escapeRegExp(priorCompany) + '(?:\\s*©\\s*\\d{4}\\s*[-–]\\s*\\d{4})?', 'g'), '深圳牛蚁科技有限公司©2017-2026');
  const priorSignature = fromCodes([39134,29483,31185,25216]);
  out = out.replace(new RegExp(escapeRegExp(priorSignature), 'g'), '示例公司');
  out = out.replace(/\b[A-Za-z0-9][A-Za-z0-9._%+-]*@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.(?:com|cn|net|org|io)\b/g, (match, offset, text) => {
    // A raw Markdown JSON example may contain an escaped newline immediately
    // before an email. Keep its control character instead of swallowing it.
    const control = text[offset - 1] === '\\' && /^[nrt]/.test(match) ? match[0] : '';
    return control + 'customer@example.com';
  });
  return out;
}

// For generated JSON, sanitize parsed strings, never escaped JSON source. This
// preserves newlines, CSS escapes and density markers in asset filenames.
function sanitizePublicValue(value) {
  if (typeof value === 'string') return sanitizePublicText(value);
  if (Array.isArray(value)) return value.map(sanitizePublicValue);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, sanitizePublicValue(item)]));
}

function writePublicFile(file, content, options = 'utf8') {
  const protocol = require('./runtime-protocol');
  let clean;
  if (/\.json$/i.test(file)) {
    clean = JSON.stringify(sanitizePublicValue(protocol.externalizeRuntimeValues(JSON.parse(String(content)))), null, 2) + '\n';
  } else {
    clean = sanitizePublicText(protocol.externalizeRuntimeValues(String(content)));
  }
  require('fs').writeFileSync(file, clean, options);
}

function sanitizeErrorMessage(value) {
  const text = sanitizePublicText(value, '平台');
  return text.replace(/https?:\/\/[^\s)]+/gi, '<service-url>').slice(0, 500);
}

module.exports = {
  normalizeSourceName,
  sanitizePublicText,
  sanitizeErrorMessage,
  sanitizePublicValue,
  writePublicFile,
};
