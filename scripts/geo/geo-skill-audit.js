#!/usr/bin/env node
/**
 * GEO skill 独立审计（v7.32）——优化度量/回归基线（不改生成与评分逻辑）
 * 用法: node scripts/geo/geo-skill-audit.js [--report=<out.json>]  或  geo-runner.js --audit
 * 输出 temp/geo-workflow/geo-skill-audit-report.json：
 *   gates: geo-quality / homogeneity-body_html / homogeneity-semantic / similarity / ai-score（退出码+摘要）
 *   artifacts: 每商品 GEO/优化/评分产物计数（AI 产物断言，基线 3/商品）
 *   state: geo-processed.json 的 scope / target 数 / 失败清单
 *   recommendations: 门禁失败/产物缺失/失败商品 → 对应优化入口（L1 生成层 / L2 门禁层 / L3 评分层 / L4 运行层）
 * 任一 gate 失败 → exit 2；否则 exit 0。
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const SKILL = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');
const args = process.argv.slice(2);
function getArg(n, d) { const a = args.find(x => x.startsWith('--' + n + '=')); return a ? a.split('=').slice(1).join('=') : d; }
const reportFile = getArg('report', path.join(TEMP, 'geo-skill-audit-report.json'));

function runNode(script, argv) {
  return new Promise(resolve => {
    const c = spawn(process.execPath, [script, ...argv], { cwd: SKILL, shell: false, windowsHide: true });
    let out = '', err = '';
    c.stdout.on('data', d => out += d);
    c.stderr.on('data', d => err += d);
    c.on('close', code => resolve({ code, out, err }));
    c.on('error', e => resolve({ code: -1, out, err: String(e.message || e) }));
  });
}
function load(p, fb) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return fb; } }
function optimizationRequested() {
  const c = load(path.join(TEMP, 'geo-confirm.json'), null);
  if (!c) return true;
  if ([c.title_level, c.body_level, c.meta_level].every(v => [1, 2, 3, 4, 5].includes(Number(v)))) {
    return [c.title_level, c.body_level, c.meta_level].some(v => Number(v) > 1);
  }
  if (c.field_levels && typeof c.field_levels === 'object') return Object.values(c.field_levels).some(v => Number(v) > 1);
  return Number(c.product_optimization_level || 1) > 1;
}

async function main() {
  const gates = [];
  const steps = [];
  const shouldOptimize = optimizationRequested();

  // 1) geo-quality（GEO 数据处理）
  const dataFiles = [path.join(TEMP, 'geo-tasks.json')];
  if (fs.existsSync(path.join(TEMP, 'entity-geo-tasks.json'))) dataFiles.push(path.join(TEMP, 'entity-geo-tasks.json'));
  if (fs.existsSync(dataFiles[0])) {
    const q = await runNode(path.join(SKILL, 'scripts/geo/geo-quality.js'), [
      '--data=' + dataFiles.join(','),
      '--products=' + path.join(TEMP, 'products-array.json'),
      '--knowledge=' + path.join(TEMP, 'category-knowledge.json'),
      '--trust=' + path.join(TEMP, 'trust-data.json'),
      '--report=' + path.join(TEMP, 'audit-quality.json')
    ]);
    steps.push({ name: 'geo-quality', code: q.code, out: q.out.slice(-300) });
  } else {
    steps.push({ name: 'geo-quality', code: 2, out: 'geo-tasks.json 缺失' });
  }

  // 2) homogeneity：GEO 语义 semantic_content
  if (fs.existsSync(path.join(TEMP, 'geo-tasks.json'))) {
    const h2 = await runNode(path.join(SKILL, 'scripts/geo/check-description-homogeneity.js'), [
      '--data=' + path.join(TEMP, 'geo-tasks.json'), '--field=semantic_content',
      '--categories=' + path.join(TEMP, 'geo-tasks.json'), '--titles=' + path.join(TEMP, 'products-array.json'),
      '--report=' + path.join(TEMP, 'audit-homogeneity-geo.json')
    ]);
    steps.push({ name: 'homogeneity-semantic', code: h2.code, out: h2.out.slice(-300) });
  }

  // 3) similarity + homogeneity(body_html) + ai-score（商品优化）
  if (!shouldOptimize) {
    steps.push({ name: 'similarity', code: 0, out: 'skipped: protected fields are all level 1' });
    steps.push({ name: 'homogeneity-body_html', code: 0, out: 'skipped: protected fields are all level 1' });
    steps.push({ name: 'ai-score', code: 0, out: 'skipped: protected fields are all level 1' });
  } else if (fs.existsSync(path.join(TEMP, 'product-optimizations.json'))) {
    const sim = await runNode(path.join(SKILL, 'scripts/geo/check-description-similarity.js'), [
      '--data=' + path.join(TEMP, 'product-optimizations.json'), '--report=' + path.join(TEMP, 'audit-similarity.json')
    ]);
    steps.push({ name: 'similarity', code: sim.code, out: sim.out.slice(-300) });
    const h1 = await runNode(path.join(SKILL, 'scripts/geo/check-description-homogeneity.js'), [
      '--data=' + path.join(TEMP, 'product-optimizations.json'), '--field=body_html',
      '--categories=' + path.join(TEMP, 'geo-tasks.json'), '--titles=' + path.join(TEMP, 'products-array.json'),
      '--report=' + path.join(TEMP, 'audit-homogeneity-opt.json')
    ]);
    steps.push({ name: 'homogeneity-body_html', code: h1.code, out: h1.out.slice(-300) });
    const ai = await runNode(path.join(SKILL, 'scripts/geo/check-ai-score.js'), []);
    steps.push({ name: 'ai-score', code: ai.code, out: ai.out.slice(-300) });
  } else {
    steps.push({ name: 'similarity', code: 2, out: 'product-optimizations.json 缺失' });
    steps.push({ name: 'homogeneity-body_html', code: 2, out: 'product-optimizations.json 缺失' });
    steps.push({ name: 'ai-score', code: 2, out: 'product-optimizations.json 缺失' });
  }

  // 4) 产物完整性（等级 1 只要求 GEO；发生商品优化时要求 GEO/优化/评分各 1）
  const products = load(path.join(TEMP, 'products-array.json'), []);
  const plist = Array.isArray(products) ? products : (products.products || []);
  const geo = load(path.join(TEMP, 'geo-tasks.json'), []);
  const opt = load(path.join(TEMP, 'product-optimizations.json'), []);
  const rubric = load(path.join(TEMP, 'ai-rubric-report.json'), { byId: {} });
  const geoBy = new Map((Array.isArray(geo) ? geo : []).map(x => [String(x.product_id), x]));
  const optBy = new Map((Array.isArray(opt) ? opt : []).map(x => [String(x.id), x]));
  const rubricBy = rubric.byId || {};
  const missing = [];
  let aiProducts = 0, covered = 0;
  for (const p of plist) {
    const k = String(p.id);
    const g = geoBy.has(k) ? 1 : 0;
    const o = optBy.has(k) ? 1 : 0;
    const r = rubricBy[k] ? 1 : 0;
    if (shouldOptimize ? (g && o && r) : g) covered++;
    else missing.push({ id: k, geo: g, opt: o, score: r });
    aiProducts += g + (shouldOptimize ? (o + r) : 0);
  }
  const perProduct = plist.length ? Math.round((aiProducts / plist.length) * 100) / 100 : 0;

  // 5) geo-processed 状态
  const state = load(path.join(TEMP, 'geo-processed.json'), null);
  const failedIds = state && state.products ? Object.entries(state.products).filter(([, r]) => r.geo_status === 'failed' || r.opt_status === 'failed').map(([id]) => Number(id)) : [];
  const stateSummary = state ? { scope: state.scope || 'unknown', target: Array.isArray(state.targetIds) ? state.targetIds.length : null, failed: failedIds.length } : null;

  // 6) 建议
  const recs = [];
  for (const s of steps) if (s.code !== 0) recs.push(s.name + ' 失败：' + s.out.split('\n').pop().slice(0, 120));
  if (missing.length) recs.push('产物缺失 ' + missing.length + ' 商品（当前确认基线=' + (shouldOptimize ? 'GEO/优化/评分各 1' : '仅 GEO 1') + '）');
  if (stateSummary && stateSummary.failed > 0) recs.push('geo-processed 失败 ' + stateSummary.failed + ' 商品，可用 --scope=repair 重试');
  if (!recs.length) recs.push('健康：当前确认基线=' + (shouldOptimize ? '3 AI/商品' : '仅 GEO 1/商品') + '，门禁全绿');

  const failedGates = steps.filter(s => s.code !== 0);
  const report = {
    at: new Date().toISOString(),
    gates: steps,
    artifacts: { productTotal: plist.length, expectedPerProduct: shouldOptimize ? 3 : 1, aiProductsPerProduct: perProduct, fullyCovered: covered, missing: missing.slice(0, 50) },
    state: stateSummary,
    recommendations: recs,
    pass: failedGates.length === 0
  };
  fs.mkdirSync(path.dirname(reportFile), { recursive: true });
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2), 'utf8');
  console.log('GEO skill 审计: gates=' + steps.map(s => s.name + '=' + (s.code === 0 ? 'ok' : 'FAIL')).join(' ') + ' | AI产物/商品=' + perProduct);
  console.log('报告: ' + reportFile);
  process.exit(failedGates.length ? 2 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
