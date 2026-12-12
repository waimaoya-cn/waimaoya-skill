#!/usr/bin/env node
/**
 * 同行调研硬门禁（GEO 工作流 research-gate）
 * 校验 temp/geo-workflow/research-report.json：
 *   - 文件缺失 / category-knowledge.json 缺失          -> exit 2（阻塞）
 *   - validSiteCount >= 6（达标，v10：目标 4-8 站）                     -> exit 0
 *   - validSiteCount 4-5（降级，低置信度继续）          -> exit 0（打印 degraded）
 *   - validSiteCount < 4（严重不足）                   -> exit 2（阻塞补采）
 * 铁律 rules #22：范围含商品时 research 必须执行；未通过本门禁，商品/实体 GEO 写任务被拒。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const REPORT = require('../base/runtime-context').tempPath('geo-workflow', 'research-report.json');
const KNOWLEDGE = require('../base/runtime-context').tempPath('geo-workflow', 'category-knowledge.json');

function main() {
  if (!fs.existsSync(REPORT)) {
    console.error('research-gate 未通过：research-report.json 缺失（同行调研未完成，铁律 rules #22）');
    process.exit(2);
  }
  if (!fs.existsSync(KNOWLEDGE)) {
    console.error('research-gate 未通过：category-knowledge.json 缺失（调研成果未归纳）');
    process.exit(2);
  }
  let rep;
  try { rep = JSON.parse(fs.readFileSync(REPORT, 'utf8')); } catch (e) { console.error('research-report.json 解析失败: ' + e.message); process.exit(2); }
  // R13 数据隔离：category-knowledge 每类必须标注来源（source_sites 数组或 source 字符串），缺失即拒（防跨轮/跨店污染）
  try {
    const kn = JSON.parse(fs.readFileSync(KNOWLEDGE, 'utf8'));
    for (const [cat, entry] of Object.entries(kn)) {
      const hasSrc = (entry && Array.isArray(entry.source_sites)) || (entry && typeof entry.source === 'string' && entry.source.length > 0);
      if (!hasSrc) { console.error('research-gate 未通过：category-knowledge[' + cat + '] 缺少来源标注（source_sites 或 source），疑似历史/跨店数据污染（rules R13）'); process.exit(2); }
    }
  } catch (e) {
    if (e.code === 'ENOENT') { console.error('research-gate 未通过：category-knowledge.json 缺失'); process.exit(2); }
    console.error('research-gate 未通过：category-knowledge.json 解析失败或来源标注缺失（rules R13）: ' + e.message); process.exit(2);
  }
  const n = Number(rep.validSiteCount != null ? rep.validSiteCount : (Array.isArray(rep.validSites) ? rep.validSites.length : 0));
  const cats = rep.categories && rep.categories.length ? rep.categories.length : 0;
  if (n >= 6) {
    console.log('research-gate 通过：有效站 ' + n + '（>=6 达标，v10 目标 4-8 站），类目 ' + cats + '，置信度 ' + (rep.confidence != null ? rep.confidence : 'n/a'));
    process.exit(0);
  }
  if (n >= 4) {
    console.log('research-gate 降级通过：有效站 ' + n + '（4-5 低置信度），degraded=true；GEO 表达层标注来源不足');
    process.exit(0);
  }
  console.error('research-gate 未通过：有效站 ' + n + ' < 4，调研质量严重不足，需补采后重跑 research');
  process.exit(2);
}

main();
