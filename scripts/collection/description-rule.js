/* eslint-disable */
/**
 * description-rule.js — 商品专辑描述格式校验（rules #114，v6.67）
 *
 * 强制要求（用户规定）：
 *   - body_html 仅允许 <div> / <p> 段落标签
 *   - 剥离全部标签后的文字长度 <= 500（含空格/标点）
 *   - 禁止 ul/li/h2/h3/span/a 等其他标签；描述非空
 *
 * 用法：
 *   node scripts/collection/description-rule.js <collection_id...>   # 从 API 读取并校验
 *   node scripts/collection/description-rule.js --html="<div><p>x</p></div>"  # 直接校验 HTML
 *   const { validateDescription } = require('./description-rule');
 *
 * 退出码：0=通过 | 1=参数错误 | 2=存在违规
 */
'use strict';
const api = require('../base/api-client');
const ALLOWED = ['div', 'p'];

function extractTags(html) {
  const tags = [];
  let m;
  const re = /<\/?([a-zA-Z0-9]+)(?:\s[^>]*)?\/?>/g;
  while ((m = re.exec(html || ''))) {
    const t = m[1].toLowerCase();
    if (!tags.includes(t)) tags.push(t);
  }
  return tags;
}

function textLength(html) {
  return String(html || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').replace(/&[a-z]+;/gi, ' ').length;
}

function validateDescription(html) {
  const problems = [];
  const tags = extractTags(html);
  const bad = tags.filter((t) => !ALLOWED.includes(t));
  if (bad.length) problems.push('存在非 div/p 标签: ' + bad.join(', '));
  const len = textLength(html);
  if (len > 500) problems.push('描述文字长度 ' + len + ' > 500（不含标签）');
  if (!String(html || '').trim()) problems.push('描述为空');
  return { ok: problems.length === 0, problems, tags, textLength: len };
}

async function main() {
  const args = process.argv.slice(2);
  const htmlArg = args.find((a) => a.startsWith('--html='));
  const results = [];
  if (htmlArg) {
    const html = htmlArg.split('=').slice(1).join('=');
    results.push({ id: 'html', title: 'html', v: validateDescription(html) });
  } else {
    const ids = args.filter((a) => /^\d+$/.test(a));
    if (!ids.length) { console.error('用法: node scripts/collection/description-rule.js <collection_id...> 或 --html="..."'); process.exit(1); }
    for (const id of ids) {
      const r = await api.request('GET', '/api/skill/product-collection/info?id=' + id);
      const d = r.data || {};
      results.push({ id, title: d.title || id, v: validateDescription(d.body_html) });
    }
  }
  console.log(JSON.stringify(results, null, 2));
  process.exitCode = results.some((x) => !x.v.ok) ? 2 : 0;
}

module.exports = { validateDescription, ALLOWED };

if (require.main === module) {
  main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
}
