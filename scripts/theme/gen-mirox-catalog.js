/* eslint-disable */
/**
 * v6.45：从 mirox-sections.json 重新生成 docs/theme/sections/mirox.md（装修卡片特性目录）。
 * 根因教训：旧 md/json 生成时中文经 PowerShell 管道（us-ascii）变成 '?'（5,683+378 个）；
 * 本生成器一律 fs.writeFileSync(...,'utf8') 写盘，禁止任何管道传中文。
 * 用法：node scripts/theme/gen-mirox-catalog.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const JSON_FILE = path.join(SKILL_ROOT, 'docs', 'theme', 'sections', 'mirox-sections.json');
const MD_FILE = path.join(SKILL_ROOT, 'docs', 'theme', 'sections', 'mirox.md');

function fmt(o) {
  return String(o === undefined || o === null ? '' : o);
}

function main() {
  const j = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));
  const cards = Array.isArray(j.cards) ? j.cards : [];
  const theme = j.theme || {};
  const lines = [];
  lines.push('# ' + fmt(theme.display_name));
  lines.push('');
  lines.push('> Mirox（B2C，new_default_theme）全部装修卡片特性：渲染结构 / 适用场景 / 位置 / 子块 / 宽度模式 / SEO / GEO / 组合亲和 / 注意。');
  lines.push('> 本文件由 `scripts/theme/gen-mirox-catalog.js` 从 `mirox-sections.json` 生成（v6.45 重建，禁止 PowerShell 管道写中文，rules #44）。');
  lines.push('');

  const byCat = new Map();
  for (const c of cards) {
    // 空 category 的通用/基础卡归入「基础/组件」组（原 md 该 H2 已损坏，无法逐字恢复）
    const cat = fmt(c.category) || '基础/组件';
    if (!byCat.has(cat)) byCat.set(cat, []);
    byCat.get(cat).push(c);
  }
  for (const [cat, list] of byCat) {
    if (!cat) continue;
    lines.push('## ' + cat);
    lines.push('');
    for (const c of list) {
      const blocks = c.blocks || {};
      const wm = c.width_modes || {};
      const cb = c.combine || {};
      const blocksNote = fmt(blocks.note);
      const typesStr = (Array.isArray(blocks.types) && blocks.types.length) ? '（types: ' + blocks.types.join(' / ') + '）' : '';
      const wmNote = fmt(wm.note);
      const withStr = (Array.isArray(cb.with) && cb.with.length) ? cb.with.join(' / ') : '';
      const avoidStr = (Array.isArray(cb.avoid) && cb.avoid.length) ? cb.avoid.join(' / ') : '';
      lines.push('### ' + fmt(c.type) + '（' + fmt(c.name_zh) + ' / ' + fmt(c.name_en) + '）');
      lines.push('');
      lines.push('- **类型/来源**：' + fmt(c.card_type) + ' / ' + fmt(c.category));
      lines.push('- **渲染结构**：' + fmt(c.structure));
      lines.push('- **适用场景**：' + fmt(c.usage));
      lines.push('- **推荐位置**：' + fmt(c.position));
      lines.push('- **子块建议**：' + fmt(blocks.count) + typesStr + (blocksNote ? '；' + blocksNote : ''));
      lines.push('- **宽度模式**：default=' + fmt(wm.default) + '，recommend=' + fmt(wm.recommend) + (wmNote ? '；' + wmNote : ''));
      lines.push('- **SEO 要点**：' + fmt(c.seo));
      lines.push('- **GEO 要点**：' + fmt(c.geo));
      lines.push('- **组合亲和**：' + (withStr ? 'with=' + withStr : '') + (avoidStr ? '；avoid=' + avoidStr : '') + (fmt(cb.repeat) ? '；repeat=' + fmt(cb.repeat) : ''));
      lines.push('- **注意**：' + fmt(c.notes));
      lines.push('');
    }
  }
  fs.writeFileSync(MD_FILE, lines.join('\n'), 'utf8');
  console.log('mirox.md regenerated: ' + cards.length + ' cards, ' + byCat.size + ' categories');
}

main();
