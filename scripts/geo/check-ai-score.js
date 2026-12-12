#!/usr/bin/env node
/**
 * AI 评分报告硬门禁（v1，rules R15）
 * 校验 temp/geo-workflow/ai-rubric-report.json：
 *   - 必须存在（质量评分必须由 AI 完成并落盘，JS 仅做客观合规门禁）；
 *   - byId 覆盖 product-optimizations.json 全部商品；
 *   - 每商品 desc/title/meta/length 阈值：描述 ≥90、标题 ≥80、Meta ≥85、长度 ≥8；
 *   - rationale 非空（AI 评分说明，不得为纯数字无说明）。
 * 退出码: 0=通过 | 2=未通过
 */
'use strict';
const fs = require('fs');
const path = require('path');
const SKILL = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');
const REPORT = path.join(TEMP, 'ai-rubric-report.json');
const OPTS = path.join(TEMP, 'product-optimizations.json');
const TH = { desc: 90, title: 80, meta: 85, length: 8 };

function main() {
  if (!fs.existsSync(REPORT)) { console.error('AI 评分门禁未通过：ai-rubric-report.json 缺失（rules R15：质量评分必须由 AI 完成并落盘）'); process.exit(2); }
  if (!fs.existsSync(OPTS)) { console.error('product-optimizations.json 缺失'); process.exit(2); }
  let rep, opts;
  try { rep = JSON.parse(fs.readFileSync(REPORT, 'utf8')); } catch (e) { console.error('ai-rubric-report.json 解析失败'); process.exit(2); }
  try { opts = JSON.parse(fs.readFileSync(OPTS, 'utf8')); } catch (e) { console.error('product-optimizations.json 解析失败'); process.exit(2); }
  if (!rep.byId || typeof rep.byId !== 'object') { console.error('ai-rubric-report.json 缺少 byId'); process.exit(2); }
  const ids = opts.map(o => String(o.id));
  const missing = ids.filter(id => !rep.byId[id]);
  if (missing.length) { console.error('AI 评分未覆盖商品 ' + missing.length + ' 个: ' + missing.slice(0, 10).join(',')); process.exit(2); }
  const fails = [];
  for (const id of ids) {
    const r = rep.byId[id];
    if (!r || typeof r !== 'object') { fails.push(id + ': 缺评分'); continue; }
    if (!(Number(r.desc) >= TH.desc)) fails.push(id + ': desc=' + r.desc);
    if (!(Number(r.title) >= TH.title)) fails.push(id + ': title=' + r.title);
    if (!(Number(r.meta) >= TH.meta)) fails.push(id + ': meta=' + r.meta);
    if (!(Number(r.length) >= TH.length)) fails.push(id + ': length=' + r.length);
    if (!String(r.rationale || '').trim()) fails.push(id + ': 缺评分说明');
  }
  if (fails.length) { console.error('AI 评分门禁未通过：' + fails.length + ' 项'); fails.slice(0, 15).forEach(f => console.error('  - ' + f)); process.exit(2); }
  console.log('AI 评分门禁通过：' + ids.length + ' 商品全覆盖，阈值（描述≥' + TH.desc + '/标题≥' + TH.title + '/Meta≥' + TH.meta + '/长度≥' + TH.length + '）达标');
  process.exit(0);
}
main();
