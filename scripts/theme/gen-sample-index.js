/* eslint-disable */
/**
 * gen-sample-index.js — 按 samples 族下每个示例模板的 templates/home.json 统计重建 _index.json（v6.96）
 * 用法:
 *   node scripts/theme/gen-sample-index.js [--family=new_default_theme] [--dry-run]
 * 字段: sections_count / section_types / section_sequence / used_colors /
 *       has_custom_css / has_heading_css / has_announcement / has_locales / has_sections / total_blocks
 * 生成器以 fs.writeFileSync UTF-8 写盘（rules #44）。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const sampleStore = require('./sample-store');

const args = process.argv.slice(2);
const family = (args.find((a) => a.startsWith('--family=')) || '').split('=')[1] || 'new_default_theme';
const dryRun = args.includes('--dry-run');
const OUT = sampleStore.familyMetaFile(family, '_index.json');

function collectColors(o, out) {
  if (!o || typeof o !== 'object') return;
  if (typeof o.color_scheme === 'string' && o.color_scheme.trim()) out.add(o.color_scheme.trim());
  for (const v of Object.values(o)) collectColors(v, out);
}

function statTpl(dir) {
  const home = JSON.parse(fs.readFileSync(path.join(dir, 'templates/home.json'), 'utf8'));
  const keys = Object.keys(home.sections || {});
  const order = Array.isArray(home.order) ? home.order : keys;
  const sectionTypes = [];
  for (const k of keys) { const t = home.sections[k] && home.sections[k].type; if (t && !sectionTypes.includes(t)) sectionTypes.push(t); }
  const sectionSequence = order.map((k) => (home.sections[k] && home.sections[k].type) || '').filter(Boolean);
  const colors = new Set();
  collectColors(home, colors);
  const raw = JSON.stringify(home);
  const cssTexts = [];
  for (const k of keys) {
    const s = home.sections[k] || {};
    if (s.settings && typeof s.settings.custom_css === 'string' && s.settings.custom_css.trim()) cssTexts.push(s.settings.custom_css);
    if (s.blocks) for (const b of Object.values(s.blocks)) {
      if (b && b.settings && typeof b.settings.custom_css === 'string' && b.settings.custom_css.trim()) cssTexts.push(b.settings.custom_css);
    }
  }
  const cssText = cssTexts.join('\n');
  let announce = /"type"\s*:\s*"(scrolling-promotion|annoucement)"/.test(raw);
  const hdr = path.join(dir, 'sections/header-group.json');
  if (fs.existsSync(hdr)) {
    try { const h = JSON.parse(fs.readFileSync(hdr, 'utf8')); const hr = JSON.stringify(h);
      if (/scrolling-promotion|annoucement|"type"\s*:\s*"announcement"/i.test(hr)) announce = true; } catch (_) {}
  }
  let totalBlocks = 0;
  for (const k of keys) { const s = home.sections[k] || {}; if (s.blocks) totalBlocks += Object.keys(s.blocks).length; }
  return {
    sections_count: keys.length,
    section_types: sectionTypes,
    section_sequence: sectionSequence,
    used_colors: [...colors],
    has_custom_css: cssText.length > 0,
    has_heading_css: /heading|h[123]|__title|-title/i.test(cssText),
    has_announcement: announce,
    has_locales: !!(home.locales && typeof home.locales === 'object' && Object.keys(home.locales).length),
    has_sections: keys.length > 0,
    total_blocks: totalBlocks,
  };
}

const themes = sampleStore.listTemplates(family);
const out = [];
const errs = [];
for (const t of themes) {
  try { const st = statTpl(sampleStore.materialize(family, t)); out.push({ theme: t, ...st }); }
  catch (e) { errs.push(t + ': ' + e.message); }
}
if (errs.length) { console.error('parse errors:', errs.join(' | ')); process.exit(1); }
if (dryRun) { console.log('(dry-run)', family, '->', out.length, 'themes'); return; }
fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log('✅ _index.json -> ' + out.length + ' themes (' + family + ')');
console.log(out.map((x) => x.theme).join(','));
