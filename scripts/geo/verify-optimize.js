#!/usr/bin/env node
/**
 * 商品优化工作流独立验收（v7.29）
 * 依次执行：
 *  1) check-description-similarity（合规/结构/禁词/长度/模板/相似度）——product-optimizations.json
 *  2) check-description-homogeneity（rules R14 同质化硬门禁）——product-optimizations.json 的 body_html
 *  3) check-ai-score（R15 AI 评分硬门禁）
 *  4) optimize-applied（product-optimization-report.json 存在且 success>0，即已写入商城）
 * 任一失败 → exit 2；报告落盘 temp/geo-workflow/optimize-verify-report.json
 * 用法: node verify-optimize.js [--report=<out.json>]
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const SKILL = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');
const args = process.argv.slice(2);
function getArg(n, d) { const a = args.find(x => x.startsWith('--' + n + '=')); return a ? a.split('=').slice(1).join('=') : d; }
const reportFile = getArg('report', path.join(TEMP, 'optimize-verify-report.json'));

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

async function main() {
  const steps = [];
  if (!fs.existsSync(path.join(TEMP, 'product-optimizations.json'))) {
    console.error('product-optimizations.json 缺失（先由 AI 生成商品优化内容）');
    process.exit(2);
  }

  // 1) 合规/结构/相似度
  const sim = await runNode(path.join(SKILL, 'scripts/geo/check-description-similarity.js'), [
    '--data=' + path.join(TEMP, 'product-optimizations.json'),
    '--report=' + path.join(TEMP, 'similarity-report.json')
  ]);
  steps.push({ name: 'similarity', code: sim.code, out: sim.out.slice(-400) });

  // 2) 同质化（body_html）
  const homo = await runNode(path.join(SKILL, 'scripts/geo/check-description-homogeneity.js'), [
    '--data=' + path.join(TEMP, 'product-optimizations.json'),
    '--field=body_html',
    '--categories=' + path.join(TEMP, 'geo-tasks.json'),
    '--titles=' + path.join(TEMP, 'products-array.json'),
    '--report=' + path.join(TEMP, 'homogeneity-report-optimize.json')
  ]);
  steps.push({ name: 'homogeneity-body_html', code: homo.code, out: homo.out.slice(-400) });

  // 3) AI 评分门禁（R15）
  const ai = await runNode(path.join(SKILL, 'scripts/geo/check-ai-score.js'), []);
  steps.push({ name: 'ai-score', code: ai.code, out: ai.out.slice(-300) });

  // 4) 已应用硬门禁（商品标题/描述/Meta 必须已写入商城）
  let applyCode = 0, applyOut = 'apply: 已应用（product-optimization-report.json 存在）';
  const applyReport = path.join(TEMP, 'product-optimization-report.json');
  if (!fs.existsSync(applyReport)) {
    applyCode = 2;
    applyOut = 'apply: 未应用——product-optimization-report.json 缺失（商品标题/描述/Meta 已生成但未写入商城；需先运行 node scripts/builder/apply-product-optimizations.js --data=temp/geo-workflow/product-optimizations.json）';
  } else {
    try {
      const ar = JSON.parse(fs.readFileSync(applyReport, 'utf8'));
      if (Number(ar.success) <= 0) { applyCode = 2; applyOut = 'apply: 报告存在但 success=0（疑似全部失败/未写入）'; }
      else applyOut = 'apply: 已应用 success=' + ar.success + ' failed=' + (ar.failed || 0);
    } catch (e) { applyCode = 2; applyOut = 'apply: product-optimization-report.json 解析失败'; }
  }
  steps.push({ name: 'optimize-applied', code: applyCode, out: applyOut });

  const failed = steps.filter(s => s.code !== 0);
  const report = {
    at: new Date().toISOString(),
    steps,
    pass: failed.length === 0,
    note: '商品优化工作流独立验收；任一 errors>0 即失败（R14 同质化 / R15 AI 评分 / 已应用硬门禁）'
  };
  fs.mkdirSync(path.dirname(reportFile), { recursive: true });
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2), 'utf8');
  console.log('商品优化验收: ' + steps.map(s => s.name + '=' + (s.code === 0 ? '通过' : '失败')).join(' / '));
  console.log('报告: ' + reportFile);
  process.exit(failed.length ? 2 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
