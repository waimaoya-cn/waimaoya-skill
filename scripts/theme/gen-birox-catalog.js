/* eslint-disable */
/**
 * v6.46：从 birox-sections.json 生成 docs/theme/sections/birox.md（B2B Briox 首页内容区可添加卡片特性目录）。
 * 镜像 gen-mirox-catalog.js；一律 fs.writeFileSync(...,'utf8') 写盘（rules #44）。
 * 用法：node scripts/theme/gen-birox-catalog.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const JSON_FILE = path.join(SKILL_ROOT, 'docs', 'theme', 'sections', 'birox-sections.json');
const MD_FILE = path.join(SKILL_ROOT, 'docs', 'theme', 'sections', 'birox.md');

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
  lines.push('> Birox（B2B，new_default_theme_b2b）首页内容区可添加装修卡片特性：渲染结构 / 适用场景 / 位置 / 子块 / 宽度模式 / SEO / GEO / 组合亲和 / 注意。');
  lines.push('> 本文件由 `scripts/theme/gen-birox-catalog.js` 从 `birox-sections.json` 生成（v6.46；禁止 PowerShell 管道写中文，rules #44）。');
  lines.push('');

  const byCat = new Map();
  for (const c of cards) {
    const cat = fmt(c.category) || '基础/组件';
    if (!byCat.has(cat)) byCat.set(cat, []);
    byCat.get(cat).push(c);
  }
  for (const [cat, list] of byCat) {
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
  console.log('birox.md regenerated: ' + cards.length + ' cards, ' + byCat.size + ' categories');
}

main();
