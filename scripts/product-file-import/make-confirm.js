#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — make-confirm.js（生成二段式确认文件，技术门禁）
 *
 * 用法: node scripts/product-file-import/make-confirm.js <审查报告.md> [--word=确认导入]
 * 说明: 仅在用户对当前审查报告明确确认后调用；生成 temp/_confirm.json 供 import-file.js --confirm-file 校验。
 */
const fs = require('fs');
require('../base/runtime-context'); // 会话化 temp/... CLI 参数
const path = require('path');
const crypto = require('crypto');

function main() {
  const args = process.argv.slice(2);
  const report = args.find((a) => !a.startsWith('--'));
  const wordArg = args.find((a) => a.startsWith('--word='));
  const word = wordArg ? wordArg.slice(7) : '确认导入';
  if (!report) { console.error('用法: node scripts/product-file-import/make-confirm.js <审查报告.md> [--word=确认导入]'); process.exit(1); }
  const reportPath = path.resolve(report);
  if (!fs.existsSync(reportPath)) { console.error('审查报告不存在: ' + reportPath); process.exit(1); }
  const hash = crypto.createHash('sha256').update(fs.readFileSync(reportPath, 'utf8')).digest('hex');
  const out = path.join(path.dirname(reportPath), '_confirm.json');
  const confirm = { reportFile: reportPath, reportHash: hash, word, createdAt: new Date().toISOString(), source: 'user-confirm' };
  fs.writeFileSync(out, JSON.stringify(confirm, null, 2), 'utf8');
  console.log(JSON.stringify({ ok: true, out, reportHash: hash, word }, null, 2));
}
main();
