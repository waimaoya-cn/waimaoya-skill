#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — pipeline.js（一键编排：parse → summarize → split → map-auto → schema → apply → validate → report）
 *
 * 用法:
 *   node scripts/product-file-import/pipeline.js <数据文件> --key=<关联字段列>
 *        [--rules=temp/_rules.json] [--outdir=temp/pipeline] [--import-dry-run] [--image-root=<dir>]
 *
 * AI 介入点：确认 map-auto 的候选映射与 questions；修正 rules.json；之后可重跑或进入 Phase 2 导入。
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const DIR = __dirname;
const SKILL_ROOT = path.resolve(DIR, '..', '..');
const NODE = process.execPath;

function parseArgs(argv) {
  const a = { key: null, rules: null, outdir: null, importDryRun: false, imageRoot: null };
  const pos = [];
  for (const x of argv) {
    if (x.startsWith('--key=')) a.key = x.slice(6);
    else if (x.startsWith('--rules=')) a.rules = x.slice(8);
    else if (x.startsWith('--outdir=')) a.outdir = x.slice(9);
    else if (x.startsWith('--image-root=')) a.imageRoot = x.slice(13);
    else if (x === '--import-dry-run') a.importDryRun = true;
    else pos.push(x);
  }
  a.file = pos[0];
  return a;
}
function run(script, args, okStatuses) {
  const r = spawnSync(NODE, [path.join(DIR, script)].concat(args), { encoding: 'utf8', windowsHide: true });
  if (r.status === null) throw new Error(r.error ? r.error.message : 'spawn 失败');
  if (okStatuses && !okStatuses.includes(r.status)) throw new Error('退出码 ' + r.status + '：' + (r.stderr || '').slice(0, 200));
  return { out: (r.stdout || '').trim(), status: r.status };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file || !args.key) { console.error('用法: node scripts/product-file-import/pipeline.js <数据文件> --key=<关联字段列> [--rules=...] [--outdir=...] [--import-dry-run]'); process.exit(1); }
  const outdir = args.outdir ? path.resolve(args.outdir) : require('../base/runtime-context').tempPath('pipeline');
  fs.mkdirSync(outdir, { recursive: true });
  const base = path.basename(args.file).replace(/\.[^.]+$/, '');
  const parsed = path.join(outdir, base + '_parsed.ndjson');
  const summary = path.join(outdir, base + '_summary.json');
  const grouped = path.join(outdir, base + '_grouped.ndjson');
  const mapped = path.join(outdir, base + '_mapped.ndjson');
  const questions = path.join(outdir, base + '_questions.json');
  const enriched = path.join(outdir, base + '_enriched.ndjson');
  const products = path.join(outdir, base + '_products.ndjson');
  const issues = path.join(outdir, base + '_issues.ndjson');
  const reportMd = path.join(outdir, base + '_report.md');
  const rules = args.rules ? path.resolve(args.rules) : path.join(outdir, base + '_rules.json');
  if (!args.rules && !fs.existsSync(rules)) {
    fs.writeFileSync(rules, JSON.stringify({ defaults: { bodyHtml: 'minimal', sku: { enabled: false, mode: 'none' }, autoMeta: true, autoBodyHtml: true, collectionMatch: false, importConcurrency: 5, uploadConcurrency: 5, randomPrecision: 2 }, rules: [] }, null, 2), 'utf8');
  }

  console.log('① parse-file'); run('parse-file.js', [path.resolve(args.file), '--out=' + parsed], [0]);
  console.log('② summarize'); run('summarize.js', [parsed, '--out=' + summary], [0]);
  console.log('③ split-products --key=' + args.key); run('split-products.js', [parsed, '--key=' + args.key, '--out=' + grouped], [0]);
  console.log('④ map-auto'); run('map-auto.js', [grouped, '--out=' + mapped, '--questions=' + questions], [0]);
  console.log('⑤ schema-check'); run('schema-check.js', ['--mapped=' + mapped, '--rules=' + rules], [0]);
  console.log('⑥ apply-rules'); run('apply-rules.js', [mapped, rules, '--out=' + enriched, '--products=' + products], [0]);
  const vArgs = [enriched, '--report=' + path.join(outdir, base + '_report.json'), '--issues=' + issues];
  if (args.imageRoot) vArgs.push('--image-root=' + path.resolve(args.imageRoot));
  console.log('⑦ validate-data'); const vOut = run('validate-data.js', vArgs, [0, 1, 2]).out;
  console.log(vOut);
  const vJson = JSON.parse(vOut);
  console.log('⑧ report'); run('report.js', ['--summary=' + summary, '--issues=' + issues, '--mapped=' + mapped, '--rules=' + rules, '--out=' + reportMd], [0]);
  console.log('\n✅ Phase 1 审查完成，产物目录: ' + outdir);
  console.log('⚠️ 已停止（二段式门禁）：请将 ' + reportMd + ' 展示给用户并获得明确确认后运行：');
  console.log('  node scripts/product-file-import/make-confirm.js ' + reportMd);
  console.log('  再以 --confirm-file=<_confirm.json 路径> 执行 import-file.js 导入（未确认会被门禁拒绝）。');
  if (args.importDryRun && vJson.exitCode !== 2) {
    const impArgs = [products, '--dry-run', '--validate', '--progress=' + path.join(outdir, base + '_progress.json')];
    if (args.skipMustfix) impArgs.push('--skip-mustfix=' + issues);
    run('import-file.js', impArgs, [0, 1, 2]);
  }
  process.exit(vJson.exitCode || 0);
}
main().catch((e) => { console.error('pipeline 失败: ' + e.message); process.exit(1); });
