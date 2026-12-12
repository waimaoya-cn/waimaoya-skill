/* eslint-disable */
/**
 * 智能建站-大类属性总表死值校验（rules #96，v6.37/v6.37.1）
 * 逐大类：master 属性值在本大类商品集中无商品实际携带该 tag（按合并 tag-plan 过滤本大类商品集；
 * 无 tag-plan 时回退 assignment 计数）→ 从 master 剔除并输出报告。
 * 在 build-tag-plan 之前运行（防止空值进入 tag/过滤导致点击过滤为空列表）。
 * 用法：node scripts/builder/verify-master-values.js [--dry-run]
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
  const summary = [];
  let totalRemoved = 0;
  const tagPlanFile = path.join(SB, 'tag-plan.json');
  let tagRows = null;
  if (fs.existsSync(tagPlanFile)) {
    try {
      const tp = JSON.parse(fs.readFileSync(tagPlanFile, 'utf8'));
      if (Array.isArray(tp.products) && tp.products.length) tagRows = tp.products;
    } catch (_) {}
  }
  for (const cat of cats) {
    const mf = path.join(SB, 'attribute-master.' + cat.key + '.json');
    if (!fs.existsSync(mf)) continue;
    const m = JSON.parse(fs.readFileSync(mf, 'utf8'));
    const pids = new Set((cat.productIds || []).map(Number));
    const tagCounts = {};
    let usedPlan = false;
    if (tagRows) {
      for (const row of tagRows) {
        if (!pids.has(Number(row.productId))) continue;
        for (const t of (row.tags || [])) tagCounts[t.attrName + '::' + t.value] = (tagCounts[t.attrName + '::' + t.value] || 0) + 1;
      }
      usedPlan = true;
    }
    if (!usedPlan) {
      for (const asg of m.assignments || []) {
        if (!pids.has(Number(asg.productId))) continue;
        for (const attr of m.attributes || []) {
          const v = asg.attributes && asg.attributes[attr.name];
          if (v === undefined || v === null) continue;
          const arr = Array.isArray(v) ? v : [v];
          for (const x of arr) tagCounts[attr.name + '::' + x] = (tagCounts[attr.name + '::' + x] || 0) + 1;
        }
      }
    }
    const removed = [];
    for (const attr of m.attributes || []) {
      attr.values = (attr.values || []).filter((val) => {
        const c = tagCounts[attr.name + '::' + val.value] || 0;
        if (c === 0) { removed.push(attr.name + '::' + val.value); return false; }
        val.count = c;
        return true;
      });
    }
    if (removed.length) {
      totalRemoved += removed.length;
      if (!dryRun) fs.writeFileSync(mf, JSON.stringify(m, null, 2), 'utf8');
    }
    summary.push({ category: cat.key, productCount: pids.size, attrCount: (m.attributes || []).length, countSource: usedPlan ? 'tag-plan' : 'assignments', removed });
  }
  console.log(JSON.stringify({ dryRun, ok: true, totalRemoved, summary }, null, 2));
  process.exit(0);
}
main();
