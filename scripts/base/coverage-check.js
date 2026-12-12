/**
 * coverage-check.js — 官方 API 文档覆盖率自检
 *
 * 数据源: docs/coverage.json（从官方 API 文档生成的字段基线）
 * 校验:
 *   1) 每个官方 API path 均存在于 schema；
 *   2) 请求字段（顶层）存在于 schema params/params_query 或子文档中；
 *   3) 返回字段均出现在子文档中。
 * 用法: node scripts/base/coverage-check.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');

function run() {
  const covFile = path.join(ROOT, 'docs', 'coverage.json');
  if (!fs.existsSync(covFile)) return { ok: false, checked: 0, issues: ['coverage.json 缺失'] };
  const cov = JSON.parse(fs.readFileSync(covFile, 'utf8'));
  const schemas = {};
  for (const f of fs.readdirSync(path.join(ROOT, 'docs', 'schemas')).filter((x) => x.endsWith('.json'))) {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'schemas', f), 'utf8'));
    for (const a of j.apis || []) if (a.path) schemas[a.path] = a;
  }
  const issues = [];
  let checked = 0;
  for (const [p, meta] of Object.entries(cov.apis || {})) {
    const api = schemas[p];
    if (!api) { issues.push('NO-API ' + p); continue; }
    checked++;
    let subDoc = path.join(ROOT, 'docs', meta.module, meta.id + '.md');
    if (meta.module === 'products') subDoc = path.join(ROOT, 'docs', 'products', 'api', 'product-' + meta.id + '.md');
    else if (meta.module === 'page') subDoc = path.join(ROOT, 'docs', 'page', 'api', 'page-' + meta.id + '.md');
    else if (meta.module === 'theme') subDoc = path.join(ROOT, 'docs', 'theme', 'api', meta.id + '.md');
    const subText = fs.existsSync(subDoc) ? fs.readFileSync(subDoc, 'utf8') : '';
    const paramKeys = new Set([
      ...(api.params ? Object.keys(api.params) : []),
      ...(api.params_query ? Object.keys(api.params_query) : []),
    ]);
    for (const f of meta.reqFields || []) {
      if (f.includes('[') || f.includes('.')) continue;
      if (!paramKeys.has(f) && !subText.includes('`' + f + '`')) issues.push(p + ' req:' + f);
    }
    for (const f of meta.retFields || []) {
      if (!subText.includes('`' + f + '`')) issues.push(p + ' ret:' + f);
    }
  }
  return { ok: issues.length === 0, checked, issues };
}

module.exports = { run };

if (require.main === module) {
  const r = run();
  console.log(JSON.stringify({ ok: r.ok, checked: r.checked, missing: r.issues.length, sample: r.issues.slice(0, 25) }, null, 2));
  process.exit(r.ok ? 0 : 1);
}
