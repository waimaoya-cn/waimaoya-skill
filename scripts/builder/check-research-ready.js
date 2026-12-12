/* eslint-disable */
/**
 * 智能建站-研究先行门禁（rules #97，v6.37.2）
 * 创建专辑/菜单/定义大类之前必须完成参考站研究（域名发现→探测→深度采集→分析），
 * 防止"未研究直接建结构"（实际教训：2026-08-14 跳过采集直接创建专辑）。
 * 通过条件（满足其一）：
 *   ① temp/site-builder/cases/case-library.json 存在且站点数 ≥ --min-sites（默认 3）
 *   ② temp/site-builder/candidate-sites.json 存在且 verified ≥ --min-sites，
 *      且对应 collected/<domain>/structure.json 与 analysis.json 存在 ≥ --min-sites
 * 不通过 → 提示先执行：generate-keywords → 域名发现（site-probe/candidate-sites）→
 *           collect-site-images --cases（--top/--images），exit 2；
 *           --allow-skip 显式逃生（须在 plan.md 记录"跳过参考站研究，原因"）。
 * 用法：node scripts/builder/check-research-ready.js [--min-sites=N] [--allow-skip]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const SB = require('../base/runtime-context').tempPath('site-builder');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}
function hasFlag(args, name) { return args.includes('--' + name); }

function researchReady(opts) {
  const minSites = (opts && opts.minSites) || 3;
  const reasons = [];
  let ok = false;
  // ① case-library
  const cl = path.join(SB, 'cases', 'case-library.json');
  if (fs.existsSync(cl)) {
    try {
      const lib = JSON.parse(fs.readFileSync(cl, 'utf8'));
      const sites = Array.isArray(lib.sites) ? lib.sites : (lib.cases || []);
      if (sites.length >= minSites) ok = true;
      else reasons.push('case-library 站点数 ' + sites.length + ' < ' + minSites);
    } catch (_) { reasons.push('case-library.json 解析失败'); }
  } else {
    reasons.push('缺少 cases/case-library.json');
  }
  // ② candidate-sites + collected structure/analysis
  if (!ok) {
    const cs = path.join(SB, 'candidate-sites.json');
    if (fs.existsSync(cs)) {
      try {
        const cand = JSON.parse(fs.readFileSync(cs, 'utf8'));
        const list = Array.isArray(cand) ? cand : (cand.sites || []);
        const verified = list.filter((s) => s.verified).map((s) => s.domain || s.url || '');
        const withStruct = verified.filter((d) => fs.existsSync(path.join(SB, 'collected', d, 'structure.json')) && fs.existsSync(path.join(SB, 'collected', d, 'analysis.json')));
        if (withStruct.length >= minSites) ok = true;
        else reasons.push('已验证站点 ' + verified.length + '，含 structure/analysis 的 ' + withStruct.length + ' < ' + minSites);
      } catch (_) { reasons.push('candidate-sites.json 解析失败'); }
    } else {
      reasons.push('缺少 candidate-sites.json');
    }
  }
  return { ok, minSites, reasons };
}

function main() {
  const args = process.argv.slice(2);
  const minSites = parseInt(getArg(args, 'min-sites', '3'), 10) || 3;
  const allowSkip = hasFlag(args, 'allow-skip');
  const r = researchReady({ minSites });
  if (r.ok) {
    console.log(JSON.stringify({ ok: true, minSites, note: '参考站研究已完成，可创建专辑/菜单/大类' }, null, 2));
    process.exit(0);
  }
  if (allowSkip) {
    console.log(JSON.stringify({ ok: true, skipped: '研究门禁显式跳过（--allow-skip）——须在 plan.md 记录原因', reasons: r.reasons }, null, 2));
    process.exit(0);
  }
  console.error('研究先行门禁未通过（rules #97）：请先完成参考站研究（generate-keywords → 域名发现/site-probe → collect-site-images --cases），再创建专辑/菜单；或显式 --allow-skip 并在 plan.md 记录原因。');
  console.error(JSON.stringify({ ok: false, minSites, reasons: r.reasons }, null, 2));
  process.exit(2);
}

module.exports = { researchReady };
if (require.main === module) main();
