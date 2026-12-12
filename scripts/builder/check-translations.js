/* eslint-disable */
/**
 * 智能建站-翻译键机械校验（rules #96，v6.37；v6.37.3 修复：语言以 get-shop-languages 实际返回为准）
 * 对各大类 master 与汇总商品属性表（attribute-master.merged.json）的全部属性名/值，
 * 校验 attribute-translations.json 存在精确键且包含**实际启用且非基础语言**的全部翻译（值另要求实际基础语言键=显示值原文）。
 * 缺失/大小写漂移输出清单 exit 2（防止键与 master 值不一致导致翻译回填失败）。
 * 用法：node scripts/builder/check-translations.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const SB = require('../base/runtime-context').tempPath('site-builder');
const api = require(path.join(SKILL_ROOT, 'scripts/base/api-client'));
const { getBaseLanguage } = require('../base/shop-language');

async function getTargetLangs(baseLang) {
  // Use only languages actually enabled on this shop; failures must not invent languages.
  const r = await api.request('POST', '/api/skill/base/get-shop-languages');
  if (!r || r.code !== 200) throw new Error('Cannot read enabled shop languages (code=' + (r && r.code) + '); no language fallback was applied');
  const d = r.data;
  if (!d || !Array.isArray(d.shop_language_list)) throw new Error('shop_language_list is missing or invalid; enabled languages are unverified');
  if (d.shop_base_language_code && d.shop_base_language_code !== baseLang) throw new Error('Shop language sources disagree: basic-get=' + baseLang + ', get-shop-languages=' + d.shop_base_language_code);
  const codes = d.shop_language_list.map((l) => l && l.code);
  if (codes.some((c) => typeof c !== 'string' || !/^[a-z]{2,3}(?:[-_][a-z0-9]{2,8})*$/i.test(c))) throw new Error('Enabled shop language code is missing or invalid');
  return [...new Set(codes.filter((c) => c !== baseLang))];
}

async function main() {
  const baseLanguage = await getBaseLanguage();
  const baseLang = baseLanguage && baseLanguage.code;
  if (typeof baseLang !== 'string' || !/^[a-z]{2,3}(?:[-_][a-z0-9]{2,8})*$/i.test(baseLang)) throw new Error('Shop default language is unverified; no language fallback was applied');
  const targetLangs = await getTargetLangs(baseLang);
  if (targetLangs.length === 0) {
    console.log(JSON.stringify({ ok: true, baseLang, targetLangs, skipped: true, reason: 'No additional shop languages are enabled; attribute translations are not required.' }, null, 2));
    return;
  }
  const cj = JSON.parse(fs.readFileSync(path.join(SB, 'categories.json'), 'utf8'));
  const cats = cj.categories || [];
  const tf = path.join(SB, 'attribute-translations.json');
  if (!fs.existsSync(tf)) { console.error('缺少 attribute-translations.json'); process.exit(2); }
  const tr = JSON.parse(fs.readFileSync(tf, 'utf8'));
  const attrMap = tr.attributes || {};
  const valMap = tr.values || {};
  const missing = [];
  const names = new Set();
  const valueKeys = new Set();
  const checkName = (name) => {
    names.add(name);
    const a = attrMap[name];
    if (!a) { missing.push('attr::' + name); return; }
    for (const lang of targetLangs) if (!a[lang]) missing.push('attr::' + name + '::' + lang);
  };
  const checkValue = (name, value) => {
    const key = String(value);
    valueKeys.add(key);
    const v = valMap[key];
    if (!v) { missing.push('value::' + key); return; }
    for (const lang of targetLangs) if (!v[lang]) missing.push('value::' + key + '::' + lang);
    if (v && v[baseLang] !== key) missing.push('value-base-mismatch::' + key + ' (' + baseLang + '=' + v[baseLang] + ')');
  };
  const scan = (m) => {
    for (const a of m.attributes || []) {
      checkName(a.name);
      for (const v of a.values || []) checkValue(a.name, v.value);
    }
  };
  for (const cat of cats) {
    const mf = path.join(SB, 'attribute-master.' + cat.key + '.json');
    if (!fs.existsSync(mf)) continue;
    scan(JSON.parse(fs.readFileSync(mf, 'utf8')));
  }
  const mergedFile = path.join(SB, 'attribute-master.merged.json');
  if (fs.existsSync(mergedFile)) scan(JSON.parse(fs.readFileSync(mergedFile, 'utf8')));
  const uniq = [...new Set(missing)];
  console.log(JSON.stringify({ ok: uniq.length === 0, baseLang, targetLangs, attrNames: names.size, valueKeys: valueKeys.size, missing: uniq.slice(0, 120) }, null, 2));
  process.exit(uniq.length ? 2 : 0);
}
main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
