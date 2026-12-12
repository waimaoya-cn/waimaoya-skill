#!/usr/bin/env node
/**
 * GEO 验收总门禁（v1，店铺无关）
 * 依次执行：
 *  1) geo-quality（语言/hash/黑名单/类目一致性/重复句/trust 溯源）——商品 GEO + 实体 GEO（存在则跑）
 *  2) check-description-homogeneity（rules R14 同质化硬门禁）——product-optimizations.json 的 body_html + geo-tasks.json 的 semantic_content
 *  3) ai-score（R15 AI 评分硬门禁）
 *  4) geo-coverage-verify（当前商品 ID 与线上 GEO product_id 全量一致）
 *  5) geo-public-view-audit（AI 实际读取的公开合并响应逐商品一致性与分类语义）
 * v7.29：GEO 数据处理验收职责；商品优化验收独立走 node scripts/geo/verify-optimize.js（含 optimize-applied）
 * 任一 errors>0 → exit 2；报告落盘 temp/geo-workflow/verify-report.json
 * 用法: node verify-all.js [--report=<out.json>]
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const SKILL = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');
const args = process.argv.slice(2);
function getArg(n, d) { const a = args.find(x => x.startsWith('--' + n + '=')); return a ? a.split('=').slice(1).join('=') : d; }
const reportFile = getArg('report', path.join(TEMP, 'verify-report.json'));

function runNode(script, argv) {
  return new Promise(resolve => {
    const c = spawn(process.execPath, [script, ...argv], { cwd: SKILL, shell: false, windowsHide: true });
    let out = '', err = '';
    c.stdout.on('data', d => out = (out+d).slice(-16000));
    c.stderr.on('data', d => err = (err+d).slice(-16000));
    const timer = setTimeout(()=>c.kill(),180000);
    c.on('close', code => { clearTimeout(timer); resolve({ code:code==null ? -1 : code, out, err }); });
    c.on('error', e => resolve({ code: -1, out, err: String(e.message || e) }));
  });
}

function optimizationRequested() {
  try {
    const c = JSON.parse(fs.readFileSync(path.join(TEMP, 'geo-confirm.json'), 'utf8'));
    if ([c.title_level, c.body_level, c.meta_level].every(v => [1, 2, 3, 4, 5].includes(Number(v)))) {
      return [c.title_level, c.body_level, c.meta_level].some(v => Number(v) > 1);
    }
    if (c.field_levels && typeof c.field_levels === 'object') {
      return Object.values(c.field_levels).some(v => Number(v) > 1);
    }
    return Number(c.product_optimization_level || 1) > 1;
  } catch (_) {
    return true;
  }
}

async function main() {
  const steps = [];
  const contract = require('./workflow-contract');
  const confirmation = contract.readConfirm();
  const productScope = confirmation.scope !== 'entities';
  const entityScope = ['all', 'entities'].includes(confirmation.scope);
  // 1) geo-quality
  const dataFiles = [];
  if (productScope) dataFiles.push(path.join(TEMP, 'geo-tasks.json'));
  if (entityScope) dataFiles.push(path.join(TEMP, 'entity-geo-tasks.json'));
  for (const file of dataFiles) {
    if (!fs.existsSync(file)) throw new Error('范围内 GEO 数据文件缺失: '+file);
    contract.assertItems(confirmation,JSON.parse(fs.readFileSync(file,'utf8')));
  }
  const q = await runNode(path.join(SKILL, 'scripts/geo/geo-quality.js'), [
    '--data=' + dataFiles.join(','),
    '--products=' + path.join(TEMP, 'products-array.json'),
    '--knowledge=' + path.join(TEMP, 'category-knowledge.json'),
    '--trust=' + path.join(TEMP, 'trust-data.json'),
    '--report=' + path.join(TEMP, 'quality-report-final.json')
  ]);
  steps.push({ name: 'geo-quality', code: q.code, out: q.out.slice(-400) });
  // 2) 同质化：商品描述 body_html
  let h1 = { code: 0 };
  const shouldOptimize = contract.optimizationRequested(confirmation);
  if (shouldOptimize && fs.existsSync(path.join(TEMP, 'product-optimizations.json'))) {
    h1 = await runNode(path.join(SKILL, 'scripts/geo/check-description-homogeneity.js'), [
      '--data=' + path.join(TEMP, 'product-optimizations.json'),
      '--field=body_html',
      '--categories=' + path.join(TEMP, 'geo-tasks.json'),
      '--titles=' + path.join(TEMP, 'products-array.json'),
      '--report=' + path.join(TEMP, 'homogeneity-report-final-opt.json')
    ]);
  }
  steps.push({ name: 'homogeneity-body_html', code: h1.code, out: (h1.out || '').slice(-400) });
  // Product GEO: evidence and buyer-query review replace mechanical sentence variation.
  const knowledge = productScope ? await runNode(path.join(SKILL, 'scripts/geo/geo-knowledge-gate.js'), []) : {code:0,out:'not applicable: entities only'};
  steps.push({ name: 'product-knowledge', code: knowledge.code, out: knowledge.out.slice(-400) });

  // 4) AI 评分门禁（rules R15）
  const ai = shouldOptimize
    ? await runNode(path.join(SKILL, 'scripts/geo/check-ai-score.js'), [])
    : { code: 0, out: 'skipped: title/body/meta levels are all 1 (protected fields unchanged)' };
  steps.push({ name: 'ai-score', code: ai.code, out: ai.out.slice(-300) });

  // 4) 线上全量覆盖：抽样回读不能证明全站完成
  const coverage = await runNode(path.join(SKILL, 'scripts/geo/geo-coverage-verify.js'), []);
  steps.push({ name: 'online-product-geo-coverage', code: coverage.code, out: coverage.out.slice(-500) });

  // 5) 最终公开知识视图：平台合并 category/vendor/动态交易字段后的 AI 可见结果
  const publicView = productScope ? await runNode(path.join(SKILL, 'scripts/geo/geo-public-view-audit.js'), []) : {code:0,out:'not applicable: entities only'};
  steps.push({ name: 'public-product-geo-view', code: publicView.code, out: publicView.out.slice(-500) });

  const failed = steps.filter(s => s.code !== 0);
  let storeName = '';
  try { const t = JSON.parse(fs.readFileSync(path.join(TEMP, 'trust-data.json'), 'utf8')); storeName = t.store_name || ''; } catch (e) {}
  const report = {
    at: new Date().toISOString(),
    store: storeName || 'store',
    steps,
    pass: failed.length === 0,
    note: '任一 errors>0 即失败；商品还必须通过最终公开 GEO 合并视图语义验收'
  };
  fs.mkdirSync(path.dirname(reportFile), { recursive: true });
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2), 'utf8');
  console.log('验收总门禁: ' + steps.map(s => s.name + '=' + (s.code === 0 ? '通过' : '失败')).join(' / '));
  console.log('报告: ' + reportFile);
  process.exit(failed.length ? 2 : 0);
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });

module.exports = { optimizationRequested };
