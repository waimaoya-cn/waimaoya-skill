/* eslint-disable */
/**
 * 智能建站-全量商品覆盖门禁（rules #105 铁律）
 *
 * 对比接口最新 total 与 site-data.json 去重商品数：
 *   - site-data.json 缺失 -> ok:false + missing:true（正式阶段禁止执行）
 *   - 基线不完整（已采集 < 采集时 productTotal 或 < 接口最新 total）-> 退出码 2
 *   - 商品总数 > 阈值（默认 5000，LARGE_PRODUCT_THRESHOLD 可覆盖）-> 输出耗时软提示（不阻断）
 *
 * 用法：node scripts/builder/check-product-coverage.js
 * 退出码：0=通过 | 1=参数错误 | 2=基线不完整
 */
'use strict';
const fs = require('fs');
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const SB = require('../base/runtime-context').tempPath('site-builder');

async function checkCoverage() {
  const threshold = parseInt(process.env.LARGE_PRODUCT_THRESHOLD || '5000', 10) || 5000;
  const api = require(path.join(SKILL_ROOT, 'scripts/base/api-client'));

  let latestTotal = null;
  try {
    const r = await api.request('GET', '/api/skill/product/list?pageNum=1&pageSize=1');
    const d = r.data || {};
    if (d.total != null) latestTotal = Number(d.total);
  } catch (_) { latestTotal = null; }

  let raw = null;
  let productTotal = null;
  let collected = 0;
  try {
    raw = JSON.parse(fs.readFileSync(path.join(SB, 'site-data.json'), 'utf8'));
    if (raw.productTotal != null) productTotal = Number(raw.productTotal);
    const ids = (raw.products || []).map((p) => p.id).filter((x) => x != null);
    collected = new Set(ids).size;
  } catch (_) { raw = null; }

  const problems = [];
  let missing = false;
  if (!raw) {
    missing = true;
    problems.push('缺少 site-data.json，请先运行全量 collect-site-data.js');
  } else if (collected < 1) {
    problems.push('site-data.json 商品基线为 0，请先运行全量 collect-site-data.js');
  } else {
    if (productTotal != null && collected < productTotal) {
      problems.push('商品基线不完整：已采集 ' + collected + ' / 采集时总数 ' + productTotal + '，请重跑全量 collect-site-data.js');
    }
    if (latestTotal != null && collected < latestTotal) {
      problems.push('商品基线不完整：已采集 ' + collected + ' / 接口最新总数 ' + latestTotal + '（商品可能仍在导入），请重跑全量 collect-site-data.js');
    }
  }

  const total = latestTotal != null ? latestTotal : (productTotal != null ? productTotal : collected);
  const largeScale = total > threshold;
  return { ok: problems.length === 0, missing, collected, productTotal, latestTotal, threshold, largeScale, problems };
}

async function main() {
  const out = await checkCoverage();
  if (out.largeScale) {
    console.warn('\u26a0\ufe0f 商品数量非常多（共 ' + (out.latestTotal != null ? out.latestTotal : out.productTotal) + ' 个），商品加 tag、商品加入专辑、商品附加属性等操作耗时较长，请耐心等待。');
  }
  console.log(JSON.stringify(out, null, 2));
  process.exit(out.ok ? 0 : 2);
}

if (require.main === module) {
  main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
}

module.exports = { checkCoverage };
