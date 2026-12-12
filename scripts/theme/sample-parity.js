/* eslint-disable */
/**
 * sample-parity.js — 默认装修模式「与示例模版保持一致」共享校验模块（v6.103）
 *
 * 规则（铁律，rules #110）：
 *   1. 图片：示例模版某图片配置项未配置图 → 装修后也必须为空（禁止乱加图）；
 *      示例已配置图 → 必须被替换为 AI/本地图（或本地化的示例原图），不得为空、不得引用三方域名。
 *   2. 文字：示例模版文本配置项有值 → 必须更换文字（且长度落在示例字长 0.5x~2.0x）；
 *      示例模版文本配置项为空/不存在 → 不得新增文字（保持为空）。
 *
 * ⚠️ 匹配基准 = 「section 类型 + 字段」，不能用完整路径（主题与示例的 section key 是随机后缀，路径比对会被绕过）。
 */
'use strict';
const sampleStore = require('./sample-store');

function familyFolder(identity) {
  return sampleStore.familyFolder(identity);
}

function resolveSampleHome(identity, template) {
  const layoutArg=process.argv.find(v=>v.startsWith('--layout-plan='));
  if(layoutArg){
    const fs=require('fs'),W=require('../builder/workflow-state');
    const plan=JSON.parse(fs.readFileSync(require('../base/runtime-context').resolveRuntimePath(layoutArg.slice(14)),'utf8'));
    if(plan.version!==1||plan.identity!==identity||plan.template!==template||!plan.authorization_ref||!plan.reason||
       !Array.isArray(plan.changes)||!plan.changes.length||!plan.baseline?.sections||!Array.isArray(plan.baseline.order)||
       W.digest(plan.baseline)!==plan.baseline_sha256)throw Error('Invalid authorized capacity/layout baseline');
    if(plan.baseline.order.some(id=>!plan.baseline.sections[id])||new Set(plan.baseline.order).size!==plan.baseline.order.length)throw Error('Invalid layout order');
    return plan.baseline;
  }
  if (!template) return null;
  try { return sampleStore.readJson(identity, template, 'templates/home.json'); } catch (_) { return null; }
}

function isImgObj(o) { return o && typeof o === 'object' && typeof o.src === 'string'; }
function isImgUrlStr(s) { return typeof s === 'string' && (/^https?:\/\//i.test(s) || s.startsWith('__SITE_ATTACHMENT_BASE__/')) && /\.(png|jpe?g|webp|gif|avif|svg)([?#]|$)/i.test(s); }

/** 示例允许图映射：type -> { sect: Set<field>, block: Set<field> } */
function buildImageAllowMap(sampleHome) {
  const map = new Map();
  const ensure = (type) => { if (!map.has(type)) map.set(type, { sect: new Set(), block: new Set() }); return map.get(type); };
  for (const sec of Object.values((sampleHome && sampleHome.sections) || {})) {
    const t = sec.type;
    const m = ensure(t);
    if (sec.settings) {
      for (const [k, v] of Object.entries(sec.settings)) {
        if ((isImgObj(v) && v.src) || isImgUrlStr(v)) m.sect.add(k);
      }
    }
    for (const b of Object.values(sec.blocks || {})) {
      if (!b.settings) continue;
      for (const [k, v] of Object.entries(b.settings)) {
        if ((isImgObj(v) && v.src) || isImgUrlStr(v)) m.block.add(k);
      }
    }
  }
  return map;
}

function imageAllowed(allowMap, type, isBlock, field) {
  const m = allowMap && allowMap.get(type);
  if (!m) return null;
  return isBlock ? m.block.has(field) : m.sect.has(field);
}

/**
 * 示例文字基准：type -> { sect: Map<field,{len, has}>, block: Map<field,{len, has}> }
 * has = 示例该字段是否配置了文字（text 非空）；len = 首个非空长度
 */
function buildTextBase(sampleHome) {
  const map = new Map();
  const ensure = (type) => { if (!map.has(type)) map.set(type, { sect: new Map(), block: new Map() }); return map.get(type); };
  const setIfAbsent = (m, k, v) => {
    const has = !!(v && v.text && v.text.trim().length > 0);
    const len = (v && v.text && v.text.length) || 0;
    const ex = m.get(k);
    if (!ex) { m.set(k, { has, len }); return; }
    // 任一示例实例有值 → has=true；长度取首个非空值（避免先遇到空值覆盖后遇到的有效值）
    if (has && !ex.has) m.set(k, { has: true, len: ex.len || len });
  };
  for (const sec of Object.values((sampleHome && sampleHome.sections) || {})) {
    const t = sec.type;
    const m = ensure(t);
    if (sec.settings) for (const [k, v] of Object.entries(sec.settings)) if (v && typeof v.text === 'string') setIfAbsent(m.sect, k, v);
    for (const b of Object.values(sec.blocks || {})) {
      if (!b.settings) continue;
      for (const [k, v] of Object.entries(b.settings)) if (v && typeof v.text === 'string') setIfAbsent(m.block, k, v);
    }
  }
  return map;
}

/** 图片一致性检查（按类型+字段） */
function imageParity(sampleHome, themeHome) {
  const allow = buildImageAllowMap(sampleHome);
  const violations = [];
  for (const [key, sec] of Object.entries((themeHome && themeHome.sections) || {})) {
    const type = sec.type;
    const check = (o, isBlock, where) => {
      if (!o || typeof o !== 'object') return;
      if (isImgObj(o)) {
        const allowed = imageAllowed(allow, type, isBlock, where);
        if (allowed === false && o.src) violations.push('示例未配置该图却新增了图: ' + key + ' ' + (isBlock ? 'block' : 'section') + '.' + where);
        else if (allowed === true && !o.src) violations.push('示例已配置图但为空: ' + key + ' ' + (isBlock ? 'block' : 'section') + '.' + where);
        return;
      }
      for (const [k, v] of Object.entries(o)) {
        if (isImgUrlStr(v)) {
          const allowed = imageAllowed(allow, type, isBlock, k);
          if (allowed === false) violations.push('示例未配置该图却新增了图(url): ' + key + ' ' + (isBlock ? 'block' : 'section') + '.' + k);
        } else if (v && typeof v === 'object') check(v, isBlock, k);
      }
    };
    if (sec.settings) check(sec.settings, false, '');
    for (const [bk, b] of Object.entries(sec.blocks || {})) {
      if (b && b.settings) check(b.settings, true, bk);
    }
  }
  return violations;
}

/** 文字一致性检查：存在性（示例有→必须有；示例无→必须无）+ 长度 0.5x~2.0x */
function textParity(sampleHome, themeHome) {
  const base = buildTextBase(sampleHome);
  const violations = [];
  const check = (type, isBlock, field, text) => {
    const m = base.get(type);
    if (!m) return;
    const ref = isBlock ? m.block.get(field) : m.sect.get(field);
    const hasTheme = !!(text && text.trim().length > 0);
    if (!ref) {
      // 示例该类型无此字段 → 默认模式不得新增文字
      if (hasTheme) violations.push('示例未配置该文字却新增了文字: ' + type + ' ' + (isBlock ? 'block' : 'section') + '.' + field);
      return;
    }
    if (ref.has && !hasTheme) {
      violations.push('示例已配置文字但为空（默认模式需更换文字）: ' + type + ' ' + (isBlock ? 'block' : 'section') + '.' + field);
      return;
    }
    if (!ref.has && hasTheme) {
      violations.push('示例该文字为空却新增了文字: ' + type + ' ' + (isBlock ? 'block' : 'section') + '.' + field);
      return;
    }
    if (ref.has && hasTheme && ref.len >= 8) {
      const ratio = text.length / ref.len;
      if (ratio < 0.5 || ratio > 2.0) violations.push(type + ' ' + (isBlock ? 'block' : 'section') + '.' + field + ': 主题 ' + text.length + ' 字符 / 示例 ' + ref.len + ' 字符 (ratio ' + ratio.toFixed(2) + ')，需落在 0.5~2.0');
    }
  };
  for (const [key, sec] of Object.entries((themeHome && themeHome.sections) || {})) {
    const type = sec.type;
    if (sec.settings) for (const [k, v] of Object.entries(sec.settings)) if (v && typeof v.text === 'string') check(type, false, k, v.text);
    for (const b of Object.values(sec.blocks || {})) {
      if (!b.settings) continue;
      for (const [k, v] of Object.entries(b.settings)) if (v && typeof v.text === 'string') check(type, true, k, v.text);
    }
  }
  return violations;
}

/** 收集 home.json 中所有图片字段（供三方域名检查） */
function collectImagePaths(home) {
  const out = [];
  const walk = (o, p) => {
    if (!o || typeof o !== 'object') return;
    if (isImgObj(o)) { out.push({ path: p, src: o.src }); return; }
    if (Array.isArray(o)) { o.forEach((v, i) => walk(v, p + '[' + i + ']')); return; }
    for (const [k, v] of Object.entries(o)) {
      if (isImgUrlStr(v)) out.push({ path: p + '.' + k, src: v });
      else walk(v, p + '.' + k);
    }
  };
  for (const [k, s] of Object.entries((home && home.sections) || {})) {
    if (s.settings) walk(s.settings, 'sections.' + k + '.settings');
    if (s.blocks) Object.entries(s.blocks).forEach(([bk, b]) => { if (b && b.settings) walk(b.settings, 'sections.' + k + '.blocks.' + bk + '.settings'); });
  }
  return out;
}

module.exports = { familyFolder, resolveSampleHome, buildImageAllowMap, imageAllowed, imageParity, textParity, collectImagePaths };
