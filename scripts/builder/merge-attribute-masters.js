/* eslint-disable */
/**
 * 智能建站-汇总商品属性表（rules #91/#96，v6.37）
 * 读取 categories.json + 全部 attribute-master.<key>.json，
 * 按属性名精确（sentence-case）合并同名属性、值按文本精确并集去重，
 * 产出 temp/site-builder/attribute-master.merged.json（汇总商品属性表）。
 * tag 与商品附加属性均以本汇总表为唯一创建/打标来源：
 *   - build-tag-plan.js --master=attribute-master.merged.json 生成合并 tag-plan
 *   - apply-product-attributes.js（合并模式）基于汇总表创建 prodattr 属性/子项与 tag，
 *     逐商品 product/update 回填 tags + productattr_info
 * 各值保留任一大类 master 已有的 tagId/itemId（无则空，由 apply 回填）。
 * 用法：node scripts/builder/merge-attribute-masters.js [--dry-run]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const SB = require('../base/runtime-context').tempPath('site-builder');

function main() {
  const dryRun = process.argv.includes('--dry-run');
  const cj = JSON.parse(fs.readFileSync(path.join(SB, 'categories.json'), 'utf8'));
  const cats = cj.categories || [];
  if (!cats.length) { console.error('categories.json 无大类'); process.exit(1); }
  const attrs = [];
  const attrIdx = new Map();
  const assignments = [];
  const assignIdx = new Map();
  const reports = [];
  for (const cat of cats) {
    const mf = path.join(SB, 'attribute-master.' + cat.key + '.json');
    if (!fs.existsSync(mf)) { reports.push('skip(no master): ' + cat.key); continue; }
    const m = JSON.parse(fs.readFileSync(mf, 'utf8'));
    for (const a of m.attributes || []) {
      let merged = attrIdx.get(a.name);
      if (!merged) { merged = { name: a.name, values: [] }; attrIdx.set(a.name, merged); attrs.push(merged); }
      const valIdx = new Map(merged.values.map((v) => [v.value, v]));
      for (const v of a.values || []) {
        let mv = valIdx.get(v.value);
        if (!mv) {
          mv = { value: v.value, count: 0, tagTitle: v.tagTitle || v.value, itemId: v.itemId || '', tagId: v.tagId || '' };
          valIdx.set(v.value, mv);
          merged.values.push(mv);
        }
        if (!mv.tagTitle && v.tagTitle) mv.tagTitle = v.tagTitle;
        if (!mv.itemId && v.itemId) mv.itemId = v.itemId;
        if (!mv.tagId && v.tagId) mv.tagId = v.tagId;
      }
    }
    for (const asg of m.assignments || []) {
      const pid = Number(asg.productId);
      let ma = assignIdx.get(pid);
      if (!ma) { ma = { productId: pid, title: asg.title || '', attributes: {} }; assignIdx.set(pid, ma); assignments.push(ma); }
      const attrs2 = asg.attributes || {};
      for (const [k, v] of Object.entries(attrs2)) {
        const cur = ma.attributes[k];
        if (cur === undefined) { ma.attributes[k] = v; continue; }
        const arrCur = Array.isArray(cur) ? cur : [cur];
        const arrV = Array.isArray(v) ? v : [v];
        const mergedVals = [];
        for (const x of arrCur.concat(arrV)) if (!mergedVals.includes(x)) mergedVals.push(x);
        ma.attributes[k] = mergedVals.length > 1 ? mergedVals : mergedVals[0];
      }
    }
  }
  // v6.37.1：值计数改为「去重商品数」（跨大类商品只计一次），避免并集计数虚高
  const pidSets = new Map();
  for (const ma of assignments) {
    for (const [k, val] of Object.entries(ma.attributes || {})) {
      const arr = Array.isArray(val) ? val : [val];
      for (const x of arr) {
        const key = k + '::' + x;
        if (!pidSets.has(key)) pidSets.set(key, new Set());
        pidSets.get(key).add(Number(ma.productId));
      }
    }
  }
  for (const a of attrs) for (const v of a.values) { const s = pidSets.get(a.name + '::' + v.value); if (s) v.count = s.size; }
  const out = { generatedAt: new Date().toISOString(), mergedFrom: cats.map((c) => c.key), attributes: attrs, assignments, reports };
  const of = path.join(SB, 'attribute-master.merged.json');
  if (!dryRun) fs.writeFileSync(of, JSON.stringify(out, null, 2), 'utf8');
  console.log(JSON.stringify({
    dryRun, ok: true,
    attributes: attrs.map((a) => a.name + '(' + a.values.length + ')'),
    assignments: assignments.length,
    out: of,
    reports,
  }, null, 2));
}
main();
