#!/usr/bin/env node
'use strict';

/**
 * AI 翻译硬门禁。
 *
 * 校验宿主 Agent 的 AI 模型生成声明、覆盖率和明显复制原文。来源声明不是密码学证明，
 * 但可让不同 Agent 遵循同一份可审计协议，并在 API 写入前拦截不合规产物。
 */

const REQUIRED_ENGINE = 'host_ai_model';
const providerPattern = /(?:google\s*translate|googletrans|deepl|百度翻译|baidu\s*translate|腾讯翻译|tencent\s*translate|阿里云翻译|aliyun\s*translate|azure\s*translator|amazon\s*translate|aws\s*translate|waimaoya\s*(?:system\s*)?translat|waimaoya系统翻译|系统自带翻译|machine_translation|third_party)/i;
const oldProvider = require('../base/legacy-compat').legacyPathParts().lower;
const FORBIDDEN_PROVIDER = new RegExp(providerPattern.source + '|' + oldProvider + '\\s*(?:system\\s*)?translat|' + oldProvider + '系统翻译', 'i');

function visibleText(value) {
  return String(value == null ? '' : value)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:nbsp|amp|quot|apos|lt|gt);/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasNaturalLanguage(value) {
  return /[A-Za-z\u00c0-\u024f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(visibleText(value));
}

function targetCodes(targetLanguages) {
  return (Array.isArray(targetLanguages) ? targetLanguages : []).map((item) => typeof item === 'string' ? item : item && item.code).filter(Boolean);
}

function assertAiTranslationArtifact(document, targetLanguages, label = '翻译产物') {
  const provenance = document && document._translation_provenance;
  const errors = [];
  if (!provenance || typeof provenance !== 'object' || Array.isArray(provenance)) {
    errors.push('缺少 _translation_provenance');
  } else {
    if (provenance.engine !== REQUIRED_ENGINE) errors.push(`engine 必须为 ${REQUIRED_ENGINE}`);
    if (!String(provenance.model || '').trim()) errors.push('model 不能为空');
    if (!provenance.generated_at || Number.isNaN(Date.parse(provenance.generated_at))) errors.push('generated_at 必须是有效时间');
    if (!Array.isArray(provenance.target_languages) || !provenance.target_languages.length) errors.push('target_languages 必须为非空语言数组');
    if (FORBIDDEN_PROVIDER.test(JSON.stringify(provenance))) errors.push('声明中出现被禁止的第三方或 WaiMaoYa 系统翻译来源');
    const declared = targetCodes(provenance.target_languages);
    for (const code of targetCodes(targetLanguages)) {
      if (!declared.includes(code)) errors.push(`target_languages 缺少 ${code}`);
    }
  }
  if (errors.length) {
    const error = new Error(`AI 翻译硬门禁拒绝 ${label}: ${errors.join('；')}`);
    error.code = 'AI_TRANSLATION_GATE';
    throw error;
  }
  return provenance;
}

function invariantReason(task, fieldPath) {
  const map = task && task._translation_invariants;
  if (!map || typeof map !== 'object' || Array.isArray(map)) return '';
  return String(map[fieldPath] || '').trim();
}

function assertTaskTranslations(task, langCodes, label = '翻译任务', groups = ['main', 'options', 'items']) {
  const errors = [];
  for (const group of groups) {
    const neededGroup = task && task.needed && task.needed[group];
    if (!neededGroup || typeof neededGroup !== 'object') continue;
    for (const lc of langCodes || []) {
      const needed = neededGroup[lc];
      if (!needed || typeof needed !== 'object') continue;
      const translated = task && task.translated && task.translated[group] && task.translated[group][lc];
      for (const [field, source] of Object.entries(needed)) {
        const fieldPath = `${group}.${lc}.${field}`;
        const value = translated && translated[field];
        if (value == null || String(value).trim() === '') {
          errors.push(`${fieldPath} 缺失`);
          continue;
        }
        if (hasNaturalLanguage(source) && visibleText(value) === visibleText(source)) {
          const reason = invariantReason(task, fieldPath);
          if (reason.length < 4) errors.push(`${fieldPath} 复制原文；若确属品牌/SKU/专名，需在 _translation_invariants 写明理由`);
        }
      }
    }
  }
  if (errors.length) {
    const shown = errors.slice(0, 12);
    if (errors.length > shown.length) shown.push(`另有 ${errors.length - shown.length} 项`);
    const error = new Error(`AI 翻译硬门禁拒绝 ${label}: ${shown.join('；')}`);
    error.code = 'AI_TRANSLATION_GATE';
    throw error;
  }
  return true;
}

function assertTranslationValue(source, translated, fieldPath, invariants = {}) {
  if (translated == null || String(translated).trim() === '') throw new Error(`AI 翻译硬门禁: ${fieldPath} 缺失`);
  if (hasNaturalLanguage(source) && visibleText(source) === visibleText(translated)) {
    const reason = String((invariants && invariants[fieldPath]) || '').trim();
    if (reason.length < 4) throw new Error(`AI 翻译硬门禁: ${fieldPath} 复制原文且没有不翻译理由`);
  }
  return translated;
}

module.exports = {
  REQUIRED_ENGINE,
  FORBIDDEN_PROVIDER,
  visibleText,
  assertAiTranslationArtifact,
  assertTaskTranslations,
  assertTranslationValue,
};
