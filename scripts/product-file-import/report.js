#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — report.js（自动生成审查报告：统计 + 确认点 + 映射表 + 抽样声明 + 分批计划）
 * 用法: node scripts/product-file-import/report.js --summary=temp/_summary.json --issues=temp/_issues.ndjson
 *        [--mapped=temp/_mapped.ndjson] [--rules=temp/_rules.json] [--out=temp/_report.md]
 */
const fs = require('fs');
require('../base/runtime-context'); // 会话化 temp/... CLI 参数
const path = require('path');
const readline = require('readline');

function parseArgs(argv) {
  const a = { summary: null, issues: null, mapped: null, rules: null, out: null };
  for (const x of argv) {
    if (x.startsWith('--summary=')) a.summary = x.slice(10);
    else if (x.startsWith('--issues=')) a.issues = x.slice(9);
    else if (x.startsWith('--mapped=')) a.mapped = x.slice(9);
    else if (x.startsWith('--rules=')) a.rules = x.slice(8);
    else if (x.startsWith('--out=')) a.out = x.slice(6);
  }
  return a;
}
function load(p, fb) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return fb; } }
const CONFIRM_POINTS = [
  '图片 URL 处理：默认 方式二 img_url 直传（服务器下载存储，稳定）｜ 可选 直接使用 URL（外链）',
  '图片上传全局并发：默认 5（1-10）',
  '分类自动匹配专辑：默认 开启（精确匹配直接映射，包含匹配需确认）',
  'SKU 自动生成：本表 SKU 列可能为空。默认「不生成（SKU 留空）」。可选：生成（SPU-规格-序号，如 82530105829535266-红色-M-001）/ 生成（规格-序号）/ 生成（SPU-序号）/ 自定义模板',
  'Meta/描述生成：默认 开启（88.txt 数据补全）｜ 可选 关闭',
  '商品导入并发：默认 5（建议 1-20）',
  '库存缺失默认：0（可指定其他值）',
  '导入范围：小文件全部；≥500 商品分批（30/批）并建议先试导前 10-20 个',
];

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.summary || !args.issues) { console.error('用法: node scripts/product-file-import/report.js --summary=temp/_summary.json --issues=temp/_issues.ndjson [--mapped=...] [--rules=...] [--out=temp/_report.md]'); process.exit(1); }
  const summary = load(args.summary, {});
  const issues = [];
  const rl = readline.createInterface({ input: fs.createReadStream(path.resolve(args.issues), { encoding: 'utf8' }), crlfDelay: Infinity });
  await new Promise((res, rej) => {
    rl.on('line', (l) => { if (!l.trim()) return; try { issues.push(JSON.parse(l)); } catch (_) {} });
    rl.on('close', res); rl.on('error', rej);
  });
  const bySev = { '必须修复': [], '需要确认': [], '建议处理': [] };
  for (const i of issues) if (bySev[i.severity]) bySev[i.severity].push(i);
  const group = (arr) => { const m = {}; for (const i of arr) { const k = i.message.split(':')[0]; m[k] = (m[k] || 0) + 1; } return m; };
  const mapped = args.mapped ? load(args.mapped, { lines: 0 }) : null;
  const rows = args.mapped ? require('fs').readFileSync(path.resolve(args.mapped), 'utf8').trim().split('\n').filter(Boolean) : [];
  const mapSample = rows.slice(0, 5).map((x) => { try { const p = JSON.parse(x); return { _id: p._id, title: (p.title || '').slice(0, 50), price: p.variants && p.variants[0] && p.variants[0].price, variants: p.variants ? p.variants.length : 0, images: p.images ? p.images.length : 0 }; } catch (_) { return null; } }).filter(Boolean);
  const total = rows.length > 0 ? rows.length : (summary.rowCount || 0);
  const encNote = summary.encodingConfidence !== undefined && summary.encodingConfidence < 0.8 ? '（编码置信度 ' + summary.encodingConfidence + ' < 0.8，建议 --encoding 复核）' : '';
  const batchPlan = total >= 500 ? '≥500 商品：分批（30/批）导入，建议先 --pilot=10~20 试导' : '全部导入';
  const lines = [];
  lines.push('# 商品导入审查报告');
  lines.push('');
  lines.push('**来源**：' + (summary.source || '') + '｜ 格式：' + (summary.format || '') + '｜ 编码：' + (summary.encoding || '') + encNote);
  lines.push('');
  lines.push('## 统计');
  lines.push('');
  lines.push('总数据行：' + (summary.rowCount || 0) + ' ｜ 商品数：' + total + ' ｜ 必须修复：' + bySev['必须修复'].length + ' ｜ 需要确认：' + bySev['需要确认'].length + ' ｜ 建议处理：' + bySev['建议处理'].length);
  lines.push('');
  lines.push('## 确认点清单（8 项，回复「确认导入」= 接受全部默认，可逐项修改）');
  CONFIRM_POINTS.forEach((c, i) => lines.push((i + 1) + '. ' + c));
  lines.push('');
  if (bySev['必须修复'].length) { lines.push('## 必须修复（默认策略不处理，需先解决）'); Object.entries(group(bySev['必须修复'])).forEach(([k, n]) => lines.push('- ' + k + '：' + n)); lines.push(''); }
  if (bySev['需要确认'].length) { lines.push('## 需要确认（默认选项：确认导入即接受）'); Object.entries(group(bySev['需要确认'])).forEach(([k, n]) => lines.push('- ' + k + '：' + n)); lines.push(''); }
  if (bySev['建议处理'].length) { lines.push('## 建议处理'); Object.entries(group(bySev['建议处理'])).forEach(([k, n]) => lines.push('- ' + k + '：' + n)); lines.push(''); }
  if (mapSample.length) { lines.push('## 映射样本（前 ' + mapSample.length + ' 个）'); mapSample.forEach((s) => lines.push('- ' + s._id + '：' + s.title + '｜价格 ' + s.price + '｜变体 ' + s.variants + '｜图 ' + s.images)); lines.push(''); }
  lines.push('## 抽样声明');
  lines.push('机械校验 100% 全量 + 语义抽样审查（抽样率 ' + (summary.sampleRate || '0.01') + '）' + encNote + '。审查产物落盘 temp/。');
  lines.push('');
  lines.push('## 分批计划');
  lines.push(batchPlan);
  lines.push('');
  lines.push('请回复「确认导入」开始 Phase 2；或逐项修改（如 SKU 模式/并发/库存默认/导入范围）。');
  const md = lines.join('\n');
  const out = args.out ? path.resolve(args.out) : path.join(path.dirname(path.resolve(args.issues)), '_report.md');
  fs.writeFileSync(out, md, 'utf8');
  const reportHash = require('crypto').createHash('sha256').update(md).digest('hex');
  fs.writeFileSync(out + '.sha256', reportHash, 'utf8');
  console.log(md);
  console.log('\n' + JSON.stringify({ ok: true, out, reportHash, mustFix: bySev['必须修复'].length, needConfirm: bySev['需要确认'].length, suggest: bySev['建议处理'].length }));
}

main().catch((e) => { console.error('报告生成失败: ' + e.message); process.exit(1); });
