'use strict';

const { URL } = require('url');
const { getCurrentInitData } = require('./site-config');

// Bundled samples keep only this neutral marker. It is resolved immediately
// before a sample is sent to a site.
const SITE_ATTACHMENT_MARKER = '__SITE_ATTACHMENT_BASE__';

function normalizeBaseUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  let parsed;
  try { parsed = new URL(value.trim()); } catch (_) { return ''; }
  if (!/^https?:$/.test(parsed.protocol)) return '';
  parsed.hash = '';
  parsed.search = '';
  parsed.pathname = parsed.pathname.replace(/\/+$/, '') || '/';
  return parsed.toString().replace(/\/$/, '');
}

function isAbsoluteHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
}

function resolveAssetUrl(baseUrl, value) {
  if (typeof value !== 'string' || !value.trim()) return value;
  const raw = value.trim();
  if (isAbsoluteHttpUrl(raw)) return raw;
  const base = normalizeBaseUrl(baseUrl);
  if (!base) throw new Error('站点附件地址无效，无法拼接图片或文件路径');
  return base + '/' + raw.replace(/^\/+/, '');
}

function displayAssetRef(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const parsed = new URL(value.trim());
    return parsed.pathname + parsed.search;
  } catch (_) {
    return value.trim().slice(0, 120);
  }
}

function hostOf(value) {
  try { return new URL(value).hostname; } catch (_) { return ''; }
}

async function resolveAttachmentBase(api, fallbackData = null) {
  if (api && typeof api.get === 'function') {
    try {
      const response = await api.get('/api/skill/base/get-site-base-url');
      const base = normalizeBaseUrl(response && response.data && response.data.attachment_url);
      if (response && response.code === 200 && base) return base;
    } catch (_) {}
  }

  let data = fallbackData;
  if (!data && api && typeof api.get === 'function') {
    try {
      const response = await api.get('/api/skill/base/init');
      if (response && response.code === 200) data = response.data;
    } catch (_) {}
  }
  try {
    if (!data) {
      const init = getCurrentInitData();
      data = init && init.data;
    }
    const fallback = normalizeBaseUrl(data && (data.base_image_url || data.attachment_url));
    if (fallback) return fallback;
  } catch (_) {}

  throw new Error('无法获取站点附件地址，请检查站点配置或附件服务');
}

function materializeSampleAssets(value, baseUrl) {
  if (typeof value === 'string') {
    if (!value.includes(SITE_ATTACHMENT_MARKER)) return value;
    const base = normalizeBaseUrl(baseUrl);
    if (!base) throw new Error('站点附件地址无效，无法恢复样例资源');
    return value.split(SITE_ATTACHMENT_MARKER).join(base);
  }
  if (Array.isArray(value)) return value.map((item) => materializeSampleAssets(item, baseUrl));
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [key, item] of Object.entries(value)) out[key] = materializeSampleAssets(item, baseUrl);
  return out;
}

function materializeSampleFile(raw, baseUrl) {
  if (typeof raw !== 'string' || !raw.includes(SITE_ATTACHMENT_MARKER)) return raw;
  return JSON.stringify(materializeSampleAssets(JSON.parse(raw), baseUrl), null, 2);
}

function isSampleAsset(value) {
  return typeof value === 'string' && value.startsWith(SITE_ATTACHMENT_MARKER);
}

module.exports = {
  SITE_ATTACHMENT_MARKER,
  normalizeBaseUrl,
  isAbsoluteHttpUrl,
  resolveAssetUrl,
  displayAssetRef,
  hostOf,
  resolveAttachmentBase,
  materializeSampleAssets,
  materializeSampleFile,
  isSampleAsset,
};
