// ════════════════════════════════════════════════════════
// 文本设置工具 — v4 三函数设计（dt / st / auto）
// ════════════════════════════════════════════════════════

/**
 * dt() — 直接替换（Direct Text）
 * 完全替换文字内容，用于整个文本彻底改写的场景。
 * 新文本可以包含 HTML 标签，旧文本的 HTML 结构将完全丢弃。
 * 
 * 适用场景：
 *   - 模板库装修（内容从太阳能→无人机，全部替换）
 *   - 新文本自带 HTML（如 <span style="opacity:.3">text</span>）
 *   - 任何需要「全新内容」的场景
 *
 * @param {object} obj - 父对象
 * @param {string} key - 字段名
 * @param {string} text - 新的完整文本（可含HTML）
 */
function dt(obj, key, text) {
  if (!obj||!obj[key]||typeof obj[key]!=='object'||!('text' in obj[key])) return;
  obj[key].text = text;
  // 清除旧翻译，避免与新文本不匹配
  if (obj[key].lang_params && typeof obj[key].lang_params === 'object') {
    obj[key].lang_params = {};
  }
}

/**
 * st() — 结构保留替换（Structure-preserving Text）
 * 保留原始 HTML 标签结构，只替换标签之间的可见文字。
 * 
 * ⚠️ 仅适用于「HTML结构不变，仅换文字」的场景：
 *   - 旧: <span style="opacity:.3">Simple.</span>
 *   - 新文本: "in Every Frame."
 *   - 结果: <span style="opacity:.3">in Every Frame.</span>
 *
 * ❌ 不适用于：
 *   - 新旧都有HTML标签 → 请用 dt()
 *   - 新文本带HTML属性 → 请用 dt()
 *   - 完全不同的内容结构 → 请用 dt()
 *
 * @param {object} obj - 父对象
 * @param {string} key - 字段名
 * @param {string} text - 新纯文本（不含HTML标签）
 */
function st(obj, key, text) {
  if (!obj||!obj[key]||typeof obj[key]!=='object'||!('text' in obj[key])) return;
  const old = obj[key].text || '';
  if (old === text) return;
  
  // 🔑 如果新文本含 HTML 标签 → 降级为 dt()，并发出警告
  if (/<[^>]+>/.test(text)) {
    console.warn('[set-text] st() 收到含HTML的新文本，自动降级为 dt()。字段:', key, '| 原文本:', old.substring(0, 50));
    obj[key].text = text;
    if (obj[key].lang_params && typeof obj[key].lang_params === 'object') {
      obj[key].lang_params = {};
    }
    return;
  }

  // 原值含 HTML 标签 → 保留标签结构，只替换标签之间的可见文字
  if (/<[^>]+>/.test(old)) {
    let done = false;
    obj[key].text = old.replace(/>([^<]*)</g, (full, t) => {
      if (!done && t.trim()) { done = true; return '>' + text + '<'; }
      if (t.trim()) return '><';  // 后续文本段清空
      return full;
    });
    if (!done) obj[key].text = text;
  } else {
    // 纯文本 → 直接替换
    obj[key].text = text;
  }
  
  if (obj[key].lang_params && typeof obj[key].lang_params === 'object') {
    obj[key].lang_params = {};
  }
}

/**
 * 快速决策：该用 st() 还是 dt()？
 * 
 * 规则：
 *   - 新文本含HTML标签            → dt()
 *   - 旧文本含HTML，新文本纯文字   → st()（保留HTML结构）
 *   - 都是纯文本                   → dt()（性能更好）
 *   - 不确定                       → dt()（更安全）
 */
function auto(obj, key, text) {
  if (!obj||!obj[key]||typeof obj[key]!=='object'||!('text' in obj[key])) return;
  const old = obj[key].text || '';
  
  // 新文本含HTML → 必须 dt()
  if (/<[^>]+>/.test(text)) {
    dt(obj, key, text);
    return;
  }
  
  // 旧文本含HTML，新文本纯文字 → st() 保留HTML结构
  if (/<[^>]+>/.test(old)) {
    st(obj, key, text);
    return;
  }
  
  // 都是纯文本 → dt()
  dt(obj, key, text);
}

module.exports = { dt, st, auto };
