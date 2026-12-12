#!/usr/bin/env node
/**
 * GEO 工作流 - 二段式确认（铁律 + 硬门禁，v7.9）
 * --show       展示阶段一信息 + 确认点模板（供 AI 呈现给用户）
 * --make       读取用户回答 answers.json → 校验 → 生成 temp/geo-workflow/geo-confirm.json（等级缺项/越界/并发缺项 exit 4）
 * --validate   校验现有 geo-confirm.json（exit 0 通过 / 4 未通过）
 * v7.9：确认点简化为「商品标题 / 商品描述 / 商品 Meta」三部分独立配置（各 1–5 级，默认 5 完全重新生成）；
 *       handle 默认 sync（标题改动后同步更新 handle），不再强制用户选择；旧式 product_optimization_level+field_levels 兼容。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const api = require(path.join(__dirname, '..', '..', 'scripts', 'base', 'api-client'));

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TEMP_DIR = require('../base/runtime-context').tempPath('geo-workflow');
const CONFIRM_FILE = path.join(TEMP_DIR, 'geo-confirm.json');
const SITE_FILE = path.join(TEMP_DIR, 'site-data.json');

const { LEVELS, hasLevel, handleOk } = require('./confirm-shared');
const contract = require('./workflow-contract');
const FIELDS5 = ['title', 'body_html', 'meta_title', 'meta_keywords', 'meta_description'];
const DEFAULTS = {
  scope: 'all',
  title_level: 5,
  body_level: 5,
  meta_level: 5,
  handle_choice: 'sync',
  concurrency: { geo: 5, read: 10, crawler: 8, api: 5 },
  enable_geo: true,
  research_budget: 'default'
};

function getArg(args, name, def) { const a = args.find(x => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }

function confirmValid(c) { return contract.valid(c); }

async function show() {
  let geoStatus = 'unknown';
  try {
    const r = await api.request('GET', '/api/skill/geo/get-geo-status');
    if (r.code === 200) geoStatus = r.data.status ? ('已开启 (customfile_id=' + (r.data.customfile_id || 0) + ')') : '未开启';
  } catch (_) {}
  let summary = {};
  if (fs.existsSync(SITE_FILE)) {
    const s = JSON.parse(fs.readFileSync(SITE_FILE, 'utf8'));
    summary = { productTotal: s.productTotal, collectionTotal: s.collectionTotal, pageTotal: s.pageTotal, blogCollectionTotal: s.blogCollectionTotal, blogArticleTotal: s.blogArticleTotal };
  }
  const lines = [];
  lines.push('=== GEO 二段式确认单（阶段一信息，必展示） ===');
  lines.push('1. GEO 状态: ' + geoStatus);
  lines.push('2. 数据汇总: ' + JSON.stringify(summary));
  lines.push('3. 调研方案: 类别 <=20、全店 4-8 高质量同行站、每站 10 页（去重后计）、并发 crawler 4-8、预计 5-8 分钟（硬上限 10 分钟，超时强制停止降级）');
  lines.push('4. 商品优化影响: 仅商品更新 title/body_html/meta_title/meta_keywords/meta_description；handle 同步时旧 URL 失效且不创建重定向');
  lines.push('5. 信任信号覆盖矩阵: trust-data.json 六类信号（有源/absent）');
  lines.push('');
  lines.push('=== 确认点（7 项，必须逐项落盘；未选择用默认值） ===');
  lines.push('1. 处理范围: all(全站五类)/products(仅商品)/entities(仅专辑+页面+博客)/custom(指定清单) [默认 all]');
  lines.push('2. 商品标题等级（5 选项）: 1 完全不改动 / 2 不改动保持原状（空值自动填）/ 3 微调 / 4 中度优化 / 5 完全重新生成 [默认 5]');
  lines.push('3. 商品描述等级（5 选项）: 同上（作用于 body_html） [默认 5]');
  lines.push('4. 商品 Meta 等级（5 选项）: 同上（作用于 meta_title/meta_keywords/meta_description） [默认 5]');
  lines.push('5. 并发数: geo=5/read=10/crawler=8/api=5 [默认]');
  lines.push('6. GEO 未开启时是否开启: true/false [默认 true]');
  lines.push('7. 调研预算: default/自定义 [默认 default]');
  lines.push('handle（默认项，不强制选择）: 标题改动后同步更新 handle（sync，默认）——不创建 URL 重定向，旧 URL 失效；如需保留原 URL 可选 keep');
  console.log(lines.join('\n'));
}

function makeAnswers(answers, outPath) {
  const c = contract.normalize(answers);
  if (c.user_confirmed !== true) { console.error('⛔ 二段式确认硬门禁：user_confirmed 必须为 true（等待用户明确确认）'); process.exit(4); }
  if (!confirmValid(c)) { console.error('⛔ 二段式确认硬门禁：确认文件字段不完整/无效（title_level/body_level/meta_level 需 ∈1–5，并发四项需正整数），拒绝生成'); process.exit(4); }
  Object.assign(c, contract.stamp(c));
  outPath = require('../base/runtime-context').resolveRuntimePath(outPath);
  require('../base/runtime-context').assertExternalTemp(path.dirname(path.resolve(outPath)));
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  require('../base/runtime-context').atomicWriteJson(outPath, c);
  console.log('geo-confirm.json 已生成并通过校验: ' + outPath);
  console.log('handle_choice=' + c.handle_choice + ' 标题=' + c.title_level + ' 描述=' + c.body_level + ' meta=' + c.meta_level + ' 范围=' + c.scope);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--show')) { await show(); return; }
  if (args.includes('--validate')) {
    if (!fs.existsSync(CONFIRM_FILE)) { console.error('geo-confirm.json 不存在'); process.exit(4); }
    const c = JSON.parse(fs.readFileSync(CONFIRM_FILE, 'utf8'));
    contract.assertBound(c);
    console.log('geo-confirm.json 通过校验');
    return;
  }
  if (args.includes('--make')) {
    const answersPath = getArg(args, 'data', '');
    const outPath = getArg(args, 'out', CONFIRM_FILE);
    if (!answersPath || !fs.existsSync(answersPath)) { console.error('--make 需要 --data=<answers.json>'); process.exit(1); }
    const answers = JSON.parse(fs.readFileSync(answersPath, 'utf8'));
    makeAnswers(answers, outPath);
    return;
  }
  console.error('用法: geo-confirm.js --show | --make --data=<answers.json> [--out=<file>] | --validate');
  process.exit(1);
}

if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
module.exports = { confirmValid, makeAnswers };
