/* eslint-disable */
/**
 * 主题模版族参考集与 identity 探测（v6.55）
 * B2C(new_default_theme) / B2B(new_default_theme_b2b) 装修卡片与默认文案严格按族隔离，
 * 禁止跨族使用卡片或词表（B2C 卡片不可用于 B2B，反之亦然）。
 */
'use strict';
const sampleStore = require('./sample-store');

function familyFolder(identity) {
  return sampleStore.familyFolder(identity);
}

/**
 * 加载指定 identity 下全部示例模板的默认文案并集（按族，禁止跨族）
 * @returns {Set<string>|null} null=同族样例缺失
 */
function loadAllTemplateReferences(identity) {
  const refs = new Set();
  function collect(obj, keyName) {
    if (!obj || typeof obj !== 'object') return;
    if (keyName !== 'name' && typeof obj.text === 'string' && obj.text.trim()) refs.add(obj.text.trim());
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'object' && v !== null) collect(v, k);
    }
  }
  let loaded = 0;
  for (const tpl of sampleStore.listTemplates(identity)) {
    try { const home = sampleStore.readJson(identity, tpl, 'templates/home.json'); if (home) { collect(home, ''); loaded++; } } catch (_) {}
    try { const header = sampleStore.readJson(identity, tpl, 'sections/header-group.json'); if (header) collect(header, ''); } catch (_) {}
  }
  return loaded > 0 ? refs : null;
}

/**
 * 按 theme_id 自动探测模版 identity（theme/get-shop-theme-list）
 * @returns {Promise<string|null>}
 */
async function resolveIdentity(themeId, api) {
  try {
    const r = await api.get('/api/skill/theme/get-shop-theme-list');
    const list = r.data || [];
    const t = list.find((x) => String(x.id) === String(themeId));
    if (t && /^new_/.test(String(t.identity || ''))) return t.identity;
  } catch (_) {}
  return null;
}

module.exports = { familyFolder, loadAllTemplateReferences, resolveIdentity };
