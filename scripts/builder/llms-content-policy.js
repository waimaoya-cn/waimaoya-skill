#!/usr/bin/env node
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const START_MARKER = '<!-- WAI_MAO_YA-GEO-ENDPOINTS:START -->';
const END_MARKER = '<!-- WAI_MAO_YA-GEO-ENDPOINTS:END -->';
const ALLOWED_DELETE_REASONS = new Set(['materially_false', 'wholly_unrelated']);
const REQUIRED_GEO_RECORDS = Object.freeze([
  { id: 'product_list', group: 'GEO', path: '/capi/geo/product/list' },
  { id: 'product_info', group: 'GEO', path: '/capi/geo/product/info?handle={handle}' },
  { id: 'collection_list', group: 'GEO', path: '/capi/geo/collection/list' },
  { id: 'collection_info', group: 'GEO', path: '/capi/geo/collection/info?handle={handle}' },
  { id: 'page_list', group: 'GEO', path: '/capi/geo/page/list' },
  { id: 'page_info', group: 'GEO', path: '/capi/geo/page/info?handle={handle}' },
  { id: 'blog_collection_list', group: 'GEO', path: '/capi/geo/blog-collection/list' },
  { id: 'blog_collection_info', group: 'GEO', path: '/capi/geo/blog-collection/info?handle={handle}' },
  { id: 'blog_article_list', group: 'GEO', path: '/capi/geo/blog-article/list' },
  { id: 'blog_article_info', group: 'GEO', path: '/capi/geo/blog-article/info?handle={handle}' },
]);

function sha256(value) {
  return crypto.createHash('sha256').update(String(value || '')).digest('hex');
}

function normalizeBaseUrl(value) {
  return String(value || '').trim().replace(/\/+$/, '');
}

function renderGeoBlock(baseUrl = '') {
  const base = normalizeBaseUrl(baseUrl);
  const lines = [
    START_MARKER,
    '## GEO Data',
    '',
    'Required public machine-readable GEO endpoints. Each record is identifier, group, and relative endpoint; `{handle}` must be replaced with the entity URL handle.',
    '',
  ];
  for (const record of REQUIRED_GEO_RECORDS) {
    lines.push(record.id, record.group, record.path);
    if (base) lines.push(`URL: ${base}${record.path}`);
    lines.push('');
  }
  lines.push(END_MARKER);
  return lines.join('\n');
}

function removeManagedBlock(text) {
  const old = require('../base/legacy-compat').legacyPathParts().lower.toUpperCase();
  const value = String(text || '').split(`<!-- ${old}-GEO-ENDPOINTS:START -->`).join(START_MARKER)
    .split(`<!-- ${old}-GEO-ENDPOINTS:END -->`).join(END_MARKER);
  const start = value.indexOf(START_MARKER);
  const end = value.indexOf(END_MARKER);
  if (start < 0 && end < 0) return value;
  if (start < 0 || end < start) throw new Error('llms.txt 的 WaiMaoYa GEO 管理标记不完整，拒绝自动覆盖');
  return value.slice(0, start) + value.slice(end + END_MARKER.length);
}

function removeLegacyEndpointLines(text) {
  const lines = String(text || '').split(/\r?\n/);
  const remove = new Set();
  let hasLegacyEndpoints = false;
  for (let index = 0; index < lines.length; index++) {
    const record = REQUIRED_GEO_RECORDS.find((item) => lines[index].includes(item.path));
    if (!record) continue;
    hasLegacyEndpoints = true;
    remove.add(index);

    // Migrate an earlier unmarked three-line identifier/GEO/path record as one
    // structural unit. This prevents duplicate identifiers after adding the
    // managed block while leaving unrelated user prose untouched.
    const previous = [];
    for (let cursor = index - 1; cursor >= 0 && previous.length < 2; cursor--) {
      const value = lines[cursor].trim();
      if (value) previous.push({ index: cursor, value });
    }
    if (previous.length === 2 && previous[0].value === record.group && previous[1].value === record.id) {
      remove.add(previous[0].index);
      remove.add(previous[1].index);
    }
  }
  return lines.filter((line, index) => {
    if (remove.has(index)) return false;
    if (hasLegacyEndpoints && line.trim() === '## GEO Data') return false;
    if (hasLegacyEndpoints && /^Public machine-readable endpoints\b/i.test(line.trim())) return false;
    return true;
  }).join('\n');
}

function mergeRequiredGeoRecords(existingText, generatedText, baseUrl = '') {
  const existing = String(existingText || '').trim();
  const fallback = String(generatedText || '').trim();
  let base = existing || fallback;
  base = removeManagedBlock(base);
  base = removeLegacyEndpointLines(base).trim();
  return `${base}${base ? '\n\n' : ''}${renderGeoBlock(baseUrl)}\n`;
}

function assertRequiredGeoRecords(text) {
  const value = String(text || '');
  const errors = [];
  if ((value.match(new RegExp(START_MARKER.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length !== 1) {
    errors.push('WaiMaoYa GEO 起始标记必须且只能出现一次');
  }
  if ((value.match(new RegExp(END_MARKER.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length !== 1) {
    errors.push('WaiMaoYa GEO 结束标记必须且只能出现一次');
  }
  const lines = value.split(/\r?\n/).map((line) => line.trim());
  for (const record of REQUIRED_GEO_RECORDS) {
    const idIndexes = lines.map((line, index) => line === record.id ? index : -1).filter((index) => index >= 0);
    if (idIndexes.length !== 1) {
      errors.push(`${record.id} 必须且只能出现一次`);
      continue;
    }
    const following = lines.slice(idIndexes[0] + 1, idIndexes[0] + 5).filter(Boolean);
    if (following[0] !== record.group || following[1] !== record.path) {
      errors.push(`${record.id} 必须按 identifier / GEO / endpoint 三行记录`);
    }
  }
  if (errors.length) throw new Error(`llms.txt GEO 契约失败:\n- ${errors.join('\n- ')}`);
  return true;
}

function substantiveLines(text) {
  const withoutManaged = removeManagedBlock(String(text || ''));
  return withoutManaged.split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !/^<!--.*-->$/.test(line));
}

function lineCounts(lines) {
  const counts = new Map();
  for (const line of lines) counts.set(line, (counts.get(line) || 0) + 1);
  return counts;
}

function deletedLines(baseline, candidate) {
  const before = lineCounts(substantiveLines(baseline));
  const after = lineCounts(substantiveLines(candidate));
  const deleted = [];
  for (const [line, count] of before) {
    const missing = count - (after.get(line) || 0);
    for (let index = 0; index < missing; index++) deleted.push(line);
  }
  return deleted;
}

function createReviewTask(baseline, context = {}) {
  return {
    version: 1,
    task: 'llms_semantic_review',
    baseline_sha256: sha256(baseline),
    required_engine: 'host_ai_model',
    policy: {
      default_action: 'preserve',
      delete_only_when: ['materially_false', 'wholly_unrelated'],
      instructions: '基于当前商城数据核验；不确定、可讨论、营销表达或暂时无法验证的内容保留。只有被商城事实直接否定，或与网站完全无关的内容才允许删除，并逐行记录证据。',
    },
    context,
  };
}

function assertSemanticReview({ baseline, candidate, review }) {
  assertRequiredGeoRecords(candidate);
  if (!review || typeof review !== 'object') throw new Error('缺少 llms AI 语义核验记录');
  const provenance = review._review_provenance || {};
  if (provenance.engine !== 'host_ai_model' || !String(provenance.model || '').trim()) {
    throw new Error('llms 核验必须由当前宿主 Agent 的 AI 模型完成并记录实际 model');
  }
  if (review.approved !== true) throw new Error('llms AI 语义核验尚未批准');
  if (review.baseline_sha256 !== sha256(baseline)) throw new Error('llms 核验记录与基线哈希不一致');
  const deletions = Array.isArray(review.deletions) ? review.deletions : [];
  const approvedCounts = new Map();
  for (const item of deletions) {
    const line = String(item && item.line || '').trim();
    if (!line) throw new Error('llms 删除记录缺少 line');
    if (!ALLOWED_DELETE_REASONS.has(item.reason)) throw new Error(`llms 删除理由不允许: ${item.reason || '(empty)'}`);
    if (!String(item.evidence || '').trim()) throw new Error(`llms 删除记录缺少商城事实证据: ${line}`);
    approvedCounts.set(line, (approvedCounts.get(line) || 0) + 1);
  }
  for (const line of deletedLines(baseline, candidate)) {
    const remaining = approvedCounts.get(line) || 0;
    if (remaining < 1) throw new Error(`llms 内容被删除但没有合规理由与证据: ${line}`);
    approvedCounts.set(line, remaining - 1);
  }
  return { ok: true, requiredGeoRecords: REQUIRED_GEO_RECORDS.length, deletedLines: deletedLines(baseline, candidate).length };
}

function arg(name) {
  const value = process.argv.find((item) => item.startsWith(`--${name}=`));
  return value ? value.slice(name.length + 3) : '';
}

if (require.main === module) {
  try {
    const file = arg('file');
    if (!file) throw new Error('用法: node scripts/builder/llms-content-policy.js --file=<llms.txt> [--baseline=<baseline.txt> --review=<review.json>]');
    const candidate = fs.readFileSync(path.resolve(file), 'utf8');
    if (arg('baseline') || arg('review')) {
      if (!arg('baseline') || !arg('review')) throw new Error('--baseline 与 --review 必须同时提供');
      const baseline = fs.readFileSync(path.resolve(arg('baseline')), 'utf8');
      const review = JSON.parse(fs.readFileSync(path.resolve(arg('review')), 'utf8'));
      console.log(JSON.stringify(assertSemanticReview({ baseline, candidate, review }), null, 2));
    } else {
      assertRequiredGeoRecords(candidate);
      console.log(JSON.stringify({ ok: true, requiredGeoRecords: REQUIRED_GEO_RECORDS.length }, null, 2));
    }
  } catch (error) {
    console.error(error.message || error);
    process.exit(2);
  }
}

module.exports = {
  START_MARKER,
  END_MARKER,
  REQUIRED_GEO_RECORDS,
  ALLOWED_DELETE_REASONS,
  sha256,
  renderGeoBlock,
  mergeRequiredGeoRecords,
  assertRequiredGeoRecords,
  createReviewTask,
  assertSemanticReview,
};
