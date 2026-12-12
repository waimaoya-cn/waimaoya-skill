#!/usr/bin/env node
/**
 * 商品优化工作流 - 独立确认单（v7.29）
 * --show       展示确认点模板（供 AI 呈现给用户）
 * --make       读取 answers.json → 校验 → 生成 temp/geo-workflow/optimize-confirm.json
 * --validate   校验现有 optimize-confirm.json（exit 0 通过 / 4 未通过）
 *
 * 字段：scope(custom|products)、product_ids[]（custom 必填）、title_level/body_level/meta_level ∈1–5、
 *       handle_choice sync|keep（默认 sync）、user_confirmed=true。
 * 等级/handle 校验复用 confirm-shared.js（与 geo-confirm.js 同源，防漂移）。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { hasLevel, handleOk } = require('./confirm-shared');
const contract = require('./workflow-contract');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TEMP_DIR = require('../base/runtime-context').tempPath('geo-workflow');
const CONFIRM_FILE = path.join(TEMP_DIR, 'optimize-confirm.json');

const DEFAULTS = {
  title_level: 5,
  body_level: 5,
  meta_level: 5,
  handle_choice: 'sync'
};

function getArg(args, name, def) { const a = args.find(x => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }

function confirmValid(c) {
  if (!c || typeof c !== 'object') return false;
  if (c.user_confirmed !== true) return false;
  if (!['custom', 'products'].includes(c.scope)) return false;
  if (!(hasLevel(c.title_level) && hasLevel(c.body_level) && hasLevel(c.meta_level))) return false;
  if (!handleOk(c.handle_choice)) return false;
  return contract.valid(c, true);
}

function show() {
  console.log([
    '=== 商品优化工作流确认单（独立入口，v7.29） ===',
    '1. 处理范围: products(全部商品) / custom(指定商品清单，需 product_ids) [默认 custom]',
    '2. 商品标题等级（5 选项）: 1 完全不改动 / 2 不改动保持原状（空值自动填）/ 3 微调 / 4 中度优化 / 5 完全重新生成 [默认 5]',
    '3. 商品描述等级（5 选项）: 同上（作用于 body_html） [默认 5]',
    '4. 商品 Meta 等级（5 选项）: 同上（作用于 meta_title/meta_keywords/meta_description） [默认 5]',
    'handle（默认项，不强制选择）: 标题改动后同步更新 handle（sync，默认）——不创建 URL 重定向，旧 URL 失效；如需保留原 URL 可选 keep',
    '前置校验: 所选商品必须已有商品 GEO 数据（geo-tasks.json），缺失商品将跳过并提示',
    '输出: product-optimizations.json / product-optimization-report.json / ai-rubric-report.json / optimize-verify-report.json'
  ].join('\n'));
}

function makeAnswers(answers, outPath) {
  const c = Object.assign({}, answers);
  for (const k of Object.keys(DEFAULTS)) if (c[k] === undefined) c[k] = DEFAULTS[k];
  if (!c.handle_choice) c.handle_choice = 'sync';
  if (c.user_confirmed !== true) { console.error('⛔ 商品优化确认硬门禁：user_confirmed 必须为 true'); process.exit(4); }
  if (!confirmValid(c)) { console.error('⛔ 商品优化确认硬门禁：字段不完整/无效（等级需 ∈1–5、custom 需 product_ids、handle 需 sync|keep）'); process.exit(4); }
  Object.assign(c, contract.stamp(c));
  outPath = require('../base/runtime-context').resolveRuntimePath(outPath);
  require('../base/runtime-context').assertExternalTemp(path.dirname(path.resolve(outPath)));
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  require('../base/runtime-context').atomicWriteJson(outPath, c);
  console.log('optimize-confirm.json 已生成并通过校验: ' + outPath);
  console.log('handle_choice=' + c.handle_choice + ' 标题=' + c.title_level + ' 描述=' + c.body_level + ' meta=' + c.meta_level + ' 范围=' + c.scope + (c.scope === 'custom' ? ' 商品数=' + (c.product_ids || []).length : ''));
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--show')) { show(); return; }
  if (args.includes('--validate')) {
    if (!fs.existsSync(CONFIRM_FILE)) { console.error('optimize-confirm.json 不存在'); process.exit(4); }
    const c = JSON.parse(fs.readFileSync(CONFIRM_FILE, 'utf8'));
    contract.assertBound(c, true);
    console.log('optimize-confirm.json 通过校验');
    return;
  }
  const dataFile = getArg(args, 'data', '');
  if (args.includes('--make')) {
    if (!dataFile || !fs.existsSync(dataFile)) { console.error('--make 需要 --data=<answers.json>'); process.exit(4); }
    let answers;
    try { answers = JSON.parse(fs.readFileSync(dataFile, 'utf8')); } catch (e) { console.error('answers.json 解析失败: ' + e.message); process.exit(4); }
    const outPath = getArg(args, 'out', CONFIRM_FILE);
    makeAnswers(answers, outPath);
    return;
  }
  console.error('用法: optimize-confirm.js --show | --make --data=<answers.json> [--out=<file>] | --validate');
  process.exit(1);
}

if (require.main === module) { try { main(); } catch(e) { console.error(e.message); process.exitCode=4; } }
module.exports = { confirmValid, makeAnswers };
