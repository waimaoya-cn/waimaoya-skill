/* eslint-disable */
/**
 * 属性策略硬门禁（v6.72，rules #120）
 *
 * 铁律：价格禁止进入属性总表 / 商品 tag / 商品附加属性 / 专辑侧栏 tag 过滤；
 * 价格过滤一律使用系统原生 price filter（get-all-filter-attr -> get-current-filter-attr -> set-current-filter-attr）。
 *
 * 断言：
 *   ① 全部 attribute-master.*.json 与 merged 无价格类属性名；
 *   ② tag-plan.json（若存在）无价格类 tag 值（Under $100 / $100-$500 等）；
 *   ③ prodattr 回读（attr-list）无价格类属性；
 *   ④ 全部 collection 模板无价格类 filter 块（title 匹配 /price/i）；
 *   ⑤ 依据明确方案与真实价格呈现确定是否需要原生price；未知情况不豁免。
 *
 * 用法：node scripts/theme/check-attribute-policy.js <theme_id>
 * 退出码：0=通过 | 1=参数错误 | 2=存在违规
 */
'use strict';
const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');
const tf = require('./theme-file');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const SB = require('../base/runtime-context').tempPath('site-builder');
const PRICE_RE = /price|价格|price.?range/i;

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = (args.find((a) => !/^--/.test(a)) || '').trim();
  const scope = getArg(args, 'scope', 'all');
  if (!['data', 'all'].includes(scope)) { console.error('scope must be data or all'); process.exit(1); }
  if (scope === 'all' && !/^\d+$/.test(themeId)) {
    console.error('用法: node scripts/theme/check-attribute-policy.js <theme_id>');
    process.exit(1);
  }
  const problems = [];
  const warnings = [];
  let nativePriceEnabled = null;
  let priceFilterDecision = null;

  // ① masters
  let masterFiles = [];
  try { masterFiles = fs.readdirSync(SB).filter((f) => /^attribute-master(\.merged)?\.json$/.test(f) || /^attribute-master\..+\.json$/.test(f)); } catch (_) {}
  const priceAttrs = [];
  for (const f of masterFiles) {
    try {
      const m = JSON.parse(fs.readFileSync(path.join(SB, f), 'utf8'));
      for (const a of (m.attributes || [])) if (PRICE_RE.test(String(a.name || ''))) priceAttrs.push(f + '::' + a.name);
    } catch (_) {}
  }
  if (priceAttrs.length) problems.push('属性总表含价格类属性: ' + priceAttrs.join(', '));

  // ② tag-plan
  const tpPath = path.join(SB, 'tag-plan.json');
  if (fs.existsSync(tpPath)) {
    try {
      const tp = JSON.parse(fs.readFileSync(tpPath, 'utf8'));
      const priceTags = [];
      for (const pid of Object.keys(tp.byProduct || {})) {
        for (const t of (tp.byProduct[pid].tags || [])) if (PRICE_RE.test(String(t || ''))) priceTags.push(t);
      }
      if (priceTags.length) problems.push('tag-plan 含价格类 tag: ' + [...new Set(priceTags)].join(', '));
    } catch (_) {}
  }

  // ③ prodattr 回读
  try {
    const r = await api.request('GET', '/api/skill/addons-prodattr/attr-list?pageNum=1&pageSize=200');
    if (scope === 'data' && Number(r.code) !== 200) throw new Error('attr-list read failed');
    const attrs = (r.data && (r.data.list || r.data.records)) || [];
    const bad = attrs.filter((a) => PRICE_RE.test(String(a.name || '')));
    if (bad.length) problems.push('商品附加属性含价格类属性: ' + bad.map((a) => a.name).join(', '));
  } catch (e) {
    (scope === 'data' ? problems : warnings).push('prodattr 回读不可用: ' + String(e.message || e).slice(0, 100));
  }

  if (scope === 'all') {
  // ④ collection 模板 filter 块
  try {
    const tree = await api.get('/api/skill/theme-liquid/get-file-tree?theme_id=' + themeId);
    const dev = tree.data && tree.data.tree && tree.data.tree.develop_tree;
    const files = (dev && dev.templates || []).map((f) => typeof f === 'string' ? f : (f && (f.file_name || f.name))).filter((f) => f && /^collection(\.|\.json)/.test(f));
    for (const f of [...new Set(['collection.json', ...files])]) {
      if (!/^collection(\..+)?\.json$/.test(f)) continue;
      try {
        const c = JSON.parse(await tf.read(Number(themeId), 'templates', f));
        const blocks = (c.sections && c.sections.main && c.sections.main.blocks) || {};
        for (const [k, b] of Object.entries(blocks)) {
          const title = b.settings && b.settings.title && b.settings.title.text;
          if (title && PRICE_RE.test(String(title))) problems.push(f + ': filter 块含价格类标题 "' + title + '"（' + k + '）');
        }
      } catch (_) {}
    }
  } catch (e) {
    warnings.push('模板扫描不可用（跳过）: ' + String(e.message || e).slice(0, 100));
  }

  // ⑤ Plan-driven native price filter requirement; never enable a setting here.
  try {
    const r = await api.request('GET', '/api/skill/product-collection/get-current-filter-attr', null);
    if (Number(r.code) !== 200 || !Array.isArray(r.data)) throw Error('Invalid current native filter response');
    nativePriceEnabled = r.data.some(item => item && item.key === 'price');
    const policyPath = getArg(args, 'price-policy', path.join(SB, 'price-filter-policy.json'));
    priceFilterDecision = await require('./price-filter-policy').loadPriceDecision({ policyPath, themeId, request: (...args) => api.request(...args) });
    if (priceFilterDecision.required === true && !nativePriceEnabled) {
      problems.push('方案或实际价格呈现要求价格过滤，但系统原生price未启用；先核对已授权方案，需启用时仅用原生filter，见price-filter.md');
    } else if (priceFilterDecision.required === null) {
      const message = '价格筛选策略未明确：' + priceFilterDecision.reason;
      (nativePriceEnabled ? warnings : problems).push(message);
    }
  } catch (e) {
    problems.push('原生价格筛选状态无法核实: ' + String(e.message || e).slice(0, 200));
  }

  } // theme-dependent checks remain mandatory in the default/all scope

  const ok = problems.length === 0;
  const out = {
    themeId: themeId || null,
    scope,
    publishReady: false,
    deferredChecks: scope === 'data' ? ['collection-template-filter', 'native-price-filter'] : [],
    ok,
    masterFiles: masterFiles.length,
    priceInMasters: priceAttrs,
    nativePriceEnabled,
    priceFilterDecision,
    problems,
    warnings,
    note: 'rules #120：价格禁止进入属性总表/tag/附加属性/侧栏 tag 过滤；价格过滤一律走系统原生 price filter'
  };
  console.log(JSON.stringify(out, null, 2));
  process.exit(ok ? 0 : 2);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
