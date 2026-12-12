/* eslint-disable */
/**
 * check-content-quality.js — 装修内容质量硬门禁（v6.105，规范 docs/theme/content-quality.md）
 *
 * 检查：
 *   1. 营销词限制：禁止大量无事实支撑的泛化营销词（high quality / best / excellent / professional /
 *      leading / top / premium / amazing / world-leading / no.1 等）。
 *      规则：单字段出现 >=2 次 或 整页累计 >=8 次 → 违规。
 *   2. 同 section 去重：同一 section 内不同卡片文本相似度（Jaccard）> 0.7 且长度 >=20 → 违规。
 *
 * 用法: node scripts/theme/check-content-quality.js <theme_id>
 * 退出码: 0=通过 | 2=违规
 */
'use strict';
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const tf = require('./theme-file');

const FORBIDDEN = ['high quality', 'best', 'excellent', 'professional', 'leading', 'premium', 'amazing', 'world leading', 'world-leading', 'no.1', 'number one', '#1', 'unbeatable', 'perfect', 'top-tier'];
const EVIDENCE_RE = /\d|%|ISO|EN[0-9]|grade|tolerance|dimension|CNC|heat treat|forg|steel|inspect|test|batch|mm\b|MPa|OEM|supplier|export|press|die|sample/i;

const args = process.argv.slice(2);
const themeId = args.find((a) => !a.startsWith('--'));
if (!themeId) { console.error('用法: node scripts/theme/check-content-quality.js <theme_id>'); process.exit(2); }

function tokens(s) { return String(s).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2); }
function jaccard(a, b) {
  const sa = new Set(a), sb = new Set(b);
  let inter = 0;
  for (const t of sa) if (sb.has(t)) inter++;
  const union = sa.size + sb.size - inter;
  return union === 0 ? 0 : inter / union;
}

(async () => {
  const raw = await tf.read(themeId, 'templates', 'home.json');
  const home = JSON.parse(raw);
  const violations = [];
  let pageMarketing = 0;

  // 收集所有 {text} 字段（按 section 分组 + 是否 block 级）
  const sections = [];
  for (const [key, sec] of Object.entries(home.sections || {})) {
    const texts = [];
    const push = (o, isBlock, field) => {
      if (!o || typeof o !== 'object') return;
      if (typeof o.text === 'string' && o.lang_params !== undefined) { texts.push({ field, text: o.text, isBlock }); return; }
      for (const [k, v] of Object.entries(o)) push(v, isBlock, k);
    };
    if (sec.settings) push(sec.settings, false, '');
    for (const b of Object.values(sec.blocks || {})) if (b && b.settings) push(b.settings, true, '');
    sections.push({ key, type: sec.type, texts });
  }

  // 1) 营销词
  for (const sec of sections) {
    for (const t of sec.texts) {
      const lower = t.text.toLowerCase();
      let cnt = 0;
      for (const w of FORBIDDEN) {
        const re = new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
        const m = lower.match(re);
        if (m) { cnt++; if (!EVIDENCE_RE.test(t.text)) pageMarketing++; }
      }
      if (cnt >= 2) violations.push(sec.type + ' ' + t.field + ': 营销词密集（' + cnt + ' 个）: ' + t.text.slice(0, 60));
    }
  }
  if (pageMarketing >= 8) violations.push('整页无事实支撑营销词累计 ' + pageMarketing + ' 次（上限 7）');

  // 2) 同 section 去重（仅比 block 级文本，标题比标题、描述比描述）
  for (const sec of sections) {
    const blocks = sec.texts.filter((t) => t.isBlock);
    const byField = new Map();
    for (const t of blocks) { if (!byField.has(t.field)) byField.set(t.field, []); byField.get(t.field).push(t); }
    for (const [field, list] of byField) {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i].text, b = list[j].text;
          if (a.length < 20 || b.length < 20) continue;
          const sim = jaccard(tokens(a), tokens(b));
          if (sim > 0.7) violations.push(sec.type + ' block.' + field + ': 相似度过高 (' + sim.toFixed(2) + '): "' + a.slice(0, 40) + '" vs "' + b.slice(0, 40) + '"');
        }
      }
    }
  }

  console.log('内容质量检查 (theme ' + themeId + '): ' + (violations.length ? '❌ ' + violations.length + ' 处违规' : '✅ 通过'));
  violations.slice(0, 30).forEach((v) => console.log('  ⚠️ ' + v));
  if (violations.length > 30) console.log('  … 共 ' + violations.length + ' 处');
  process.exit(violations.length ? 2 : 0);
})().catch((e) => { console.error('FATAL: ' + e.message); process.exit(2); });