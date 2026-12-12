/* eslint-disable */
/**
 * 模版装修-页头子卡片净化（rules #69 落地，v5.3）
 * 删除 header-group 中 type=header 的 section 下除 topbar 外的所有 blocks（banner/product-list/collection-list/bloglist/custom_html 等巨型菜单子卡片）
 * 用法: node scripts/theme/sanitize-header-blocks.js <theme_id>
 * 导出: sanitizeHeaderBlocks(themeId) → 移除数量
 */
const path = require('path');
const api = require('../base/api-client');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');

const ALLOWED = new Set(['topbar']);

async function getFile(themeId, dir, file) {
  const r = await api.post('/api/skill/theme-liquid/get-file-content', { theme_id: themeId, dir_name: dir, file_name: file });
  if (r.code !== 200) throw new Error('get-file-content: ' + r.message);
  const c = r.data && r.data.file_content;
  return typeof c === 'string' ? c : (c && c.content);
}
async function saveFile(themeId, dir, file, content) {
  const r = await api.post('/api/skill/theme-liquid/save-file-content', { theme_id: themeId, dir_name: dir, file_name: file, file_content: content });
  if (r.code !== 200) throw new Error('save-file-content: ' + r.message);
}

async function sanitizeHeaderBlocks(themeId) {
  const raw = await getFile(themeId, 'sections', 'header-group.json');
  const hg = JSON.parse(raw);
  let removed = 0;
  for (const sec of Object.values(hg.sections || {})) {
    if (sec.type !== 'header' || !sec.blocks) continue;
    for (const bk of Object.keys(sec.blocks)) {
      if (!ALLOWED.has(String(sec.blocks[bk].type || ''))) {
        delete sec.blocks[bk];
        removed++;
      }
    }
  }
  if (removed > 0) {
    await saveFile(themeId, 'sections', 'header-group.json', JSON.stringify(hg));
    const back = JSON.parse(await getFile(themeId, 'sections', 'header-group.json'));
    let bad = 0, top = 0;
    for (const sec of Object.values(back.sections || {})) {
      if (sec.type !== 'header' || !sec.blocks) continue;
      for (const b of Object.values(sec.blocks)) {
        if (ALLOWED.has(String(b.type || ''))) top++; else bad++;
      }
    }
    if (bad > 0) throw new Error('净化回读失败: 仍有 ' + bad + ' 个非 topbar 子卡片');
    console.log('🧹 header 子卡片净化: 移除 ' + removed + ' 个巨型菜单子卡片, 剩余 ' + top + ' 个 topbar');
  } else {
    console.log('✅ header 子卡片: 仅 topbar, 无需净化');
  }
  return removed;
}

if (require.main === module) {
  const themeId = process.argv[2];
  if (!themeId) { console.error('用法: node scripts/theme/sanitize-header-blocks.js <theme_id>'); process.exit(1); }
  sanitizeHeaderBlocks(themeId).then(() => process.exit(0)).catch((e) => { console.error('ERROR: ' + e.message); process.exit(1); });
}
module.exports = { sanitizeHeaderBlocks, ALLOWED };
