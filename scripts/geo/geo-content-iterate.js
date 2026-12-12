#!/usr/bin/env node
/**
 * GEO 内容迭代执行器（闭环）：AI 生成 → JS 合规门禁 + AI 评分硬门禁 → 不达标由 AI 重生成（≤N 轮）
 * 用法:
 *   node scripts/geo/geo-content-iterate.js [--ids=1,2] [--out=temp/geo-workflow/xxx.json] [--meta-out=...] [--max-rounds=2]
 * 通过阈值: 门禁 errors=0 且每商品 描述≥90 / 标题≥80 / Meta≥85 / 长度≥8
 * 输出: --out 文件 + temp/geo-workflow/iterate-report.json（attempts/评分/抽样复核/版本）
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');
// v7.18：JS 内容生成器已废弃（R16），内容必须由 AI 产出；本执行器仅做合规门禁
const GATE = path.join(SKILL_ROOT, 'scripts', 'geo', 'check-description-similarity.js');
const AI_SCORE = path.join(SKILL_ROOT, 'scripts', 'geo', 'check-ai-score.js');
const HOMO = path.join(SKILL_ROOT, 'scripts', 'geo', 'check-description-homogeneity.js');

function getArg(a, n, d) { const x = a.find(v => v.startsWith('--' + n + '=')); return x ? x.split('=').slice(1).join('=') : d; }
function runNode(script, args) {
  return new Promise(resolve => {
    const c = spawn(process.execPath, [script, ...args], { cwd: SKILL_ROOT, shell: false, windowsHide: true });
    let out = '', err = '';
    c.stdout.on('data', d => out += d);
    c.stderr.on('data', d => err += d);
    c.on('close', code => resolve({ code, out, err }));
    c.on('error', e => resolve({ code: -1, out, err: String(e.message || e) }));
  });
}

async function main() {
  const args = process.argv.slice(2);
  const ids = getArg(args, 'ids', '');
  const outFile = getArg(args, 'out', path.join(TEMP, 'product-optimizations.json'));
  const metaOut = getArg(args, 'meta-out', path.join(TEMP, 'descriptions-meta.json'));
  const maxRounds = parseInt(getArg(args, 'max-rounds', '2'), 10) || 2;
  const rounds = [];
  let pass = false;
  for (let r = 0; r <= maxRounds; r++) {
    const genArgs = ['--out=' + outFile, '--meta-out=' + metaOut];
    if (ids) genArgs.push('--ids=' + ids);
    if (r > 0) genArgs.push('--seed-offset=' + r);
    // v7.16（R16）：内容必须由 AI 生成，本执行器不再调用 JS 生成器，仅对 AI 产物做合规门禁
    let g = { code: 0 };
    let existingArr = [];
    try { existingArr = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : []; } catch (e) { existingArr = []; }
    if (!Array.isArray(existingArr) || !existingArr.length) { console.error('缺少 AI 生成内容 ' + outFile + '（R16：必须由 AI 生成，禁止 JS 生成器）'); process.exit(2); }
    const q = await runNode(GATE, ['--data=' + outFile, '--report=' + path.join(TEMP, 'description-quality-report.json')]);
    const a = await runNode(AI_SCORE, []);
    const h = await runNode(HOMO, ['--data=' + outFile, '--field=body_html', '--categories=' + path.join(TEMP, 'geo-tasks.json'), '--titles=' + path.join(TEMP, 'products-array.json'), '--report=' + path.join(TEMP, 'homogeneity-report.json')]);
    if (h.code !== 0) { console.error('同质化门禁失败 round ' + r + '（rules R14，需重新生成）'); }
    let aiReport = null, quality = null;
    try { aiReport = JSON.parse(fs.readFileSync(path.join(TEMP, 'ai-rubric-report.json'), 'utf8')); } catch (e) {}
    try { quality = JSON.parse(fs.readFileSync(path.join(TEMP, 'description-quality-report.json'), 'utf8')); } catch (e) {}
    // v7.21（R15）：pass 由 AI 评分报告 + JS 合规门禁共同判定，JS 不再计算质量分
    const gateOk = q.code === 0 && h.code === 0 && a.code === 0;
    const items = aiReport && aiReport.byId ? Object.values(aiReport.byId) : [];
    pass = gateOk && items.length > 0 && items.every(x => Number(x.desc) >= 90 && Number(x.title) >= 80 && Number(x.meta) >= 85 && Number(x.length) >= 8);
    rounds.push({ round: r, seed_offset: r, gate: gateOk, gateErrors: quality ? quality.errors : -1, pass,
      scores: items.map(x => ({ id: x.id, desc: Number(x.desc), title: Number(x.title), meta: Number(x.meta), length: Number(x.length) })) });
    if (pass) break;
  }
  const lastScores = rounds.length ? rounds[rounds.length - 1].scores : [];
  const reportOut = {
    at: new Date().toISOString(),
    generator_version: 'v7.21-AI',
    homogeneity_gate: true,
    max_rounds: maxRounds,
    pass,
    attempts: rounds.length,
    rounds,
    sample_review: lastScores.slice(0, 3).map(x => x.id),
    note: 'AI 评分（R15）来自 ai-rubric-report.json；JS 仅做合规门禁与阈值校验（check-ai-score.js）。'
  };
  fs.writeFileSync(path.join(TEMP, 'iterate-report.json'), JSON.stringify(reportOut, null, 2), 'utf8');
  console.log('iterate: pass=' + pass + ' attempts=' + rounds.length);
  rounds.forEach(rr => {
    const avgDesc = rr.scores.length ? Math.round(rr.scores.reduce((a, b) => a + b.desc, 0) / rr.scores.length) : 0;
    console.log('  round ' + rr.round + ': gate=' + rr.gate + ' errors=' + rr.gateErrors + ' pass=' + rr.pass + ' avgDesc=' + avgDesc);
  });
  process.exit(pass ? 0 : 2);
}
main().catch(e => { console.error('ERROR: ' + e.message); process.exit(1); });
