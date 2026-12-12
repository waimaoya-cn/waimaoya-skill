/* eslint-disable */
/**
 * 智能建站-品牌来源校验（rules #91 v6.27；v6.37.1 大类化）
 * Brand 品牌属性来源铁律：Brand 属性值必须来自商品 `vendor` 字段（或用户明确提供的品牌清单），
 * 禁止从标题/描述/规格/采集站素材臆造；商品无 vendor（空）时不写品牌。
 * 流程：
 *   1) 读取属性总表（--category=<key> 单类；默认 汇总表+各大类总表）+ product/list（vendor 字段）
 *   2) 逐 assignment 校验 Brand 值 == 对应商品 vendor（大小写不敏感、trim）
 *   3) 不一致/无 vendor → 剔除该 assignment 的 Brand（写回 master）+ 告警
 *   4) Brand 属性整体无有效值 → 从 master 移除 Brand 属性
 *   5) 输出报告（校验数/剔除数/保留 Brand 值分布）
 * 用法：node scripts/builder/verify-brand-source.js [<theme_id> | --scope=data] [--dry-run] [--category=<key>] [--retries=3]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}
function hasFlag(args, name) { return args.includes('--' + name); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function callApi(method, url, body, retries) {
  let lastErr = null;
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await api.request(method, url, body);
      if (r && r.code === 200) return r;
      lastErr = new Error((r && r.message) || ('HTTP ' + (r && r.status)));
    } catch (e) { lastErr = e; }
    if (i < retries) await sleep(500 * (i + 1));
  }
  throw lastErr;
}

async function fetchProducts(retries) {
  const out = [];
  let p = 1;
  while (true) {
    const r = await callApi('GET', '/api/skill/product/list?pageNum=' + p + '&pageSize=100', null, retries);
    const d = r.data || {};
    const list = d.list || [];
    out.push(...list);
    if (!d.total || out.length >= d.total || list.length === 0) break;
    p++;
  }
  return out;
}

function resolveMasterFiles(category) {
  const files = [];
  if (category) {
    const mf = require('../base/runtime-context').tempPath('site-builder', 'attribute-master.' + category + '.json');
    if (fs.existsSync(mf)) files.push(mf);
  } else {
    const mergedF = require('../base/runtime-context').tempPath('site-builder', 'attribute-master.merged.json');
    if (fs.existsSync(mergedF)) files.push(mergedF);
    try {
      const cj = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'categories.json'), 'utf8'));
      for (const cat of cj.categories || []) {
        const mf = require('../base/runtime-context').tempPath('site-builder', 'attribute-master.' + cat.key + '.json');
        if (fs.existsSync(mf)) files.push(mf);
      }
    } catch (_) {}
    if (!files.length) {
      const mf = require('../base/runtime-context').tempPath('site-builder', 'attribute-master.json');
      if (fs.existsSync(mf)) files.push(mf);
    }
  }
  return files;
}

function verifyOne(masterFile, vendorByPid) {
  const master = JSON.parse(fs.readFileSync(masterFile, 'utf8'));
  const brandAttr = (master.attributes || []).find((a) => String(a.name).toLowerCase() === 'brand');
  const removed = [];
  const keptAssignments = [];
  let checked = 0;
  const keptBrands = {};
  for (const asg of (master.assignments || [])) {
    const pid = Number(asg.productId);
    const brand = asg.attributes && asg.attributes.Brand;
    if (brand === undefined || brand === null || brand === '') {
      keptAssignments.push(asg);
      continue;
    }
    checked++;
    const vendor = vendorByPid.get(pid);
    const bStr = String(brand).trim();
    if (!vendor) {
      delete asg.attributes.Brand;
      removed.push({ productId: pid, reason: '商品无 vendor', brand: bStr });
    } else if (String(vendor).toLowerCase() !== bStr.toLowerCase()) {
      delete asg.attributes.Brand;
      removed.push({ productId: pid, reason: '与 vendor 不一致', brand: bStr, vendor });
    } else {
      asg.attributes.Brand = vendor;
      keptBrands[vendor] = (keptBrands[vendor] || 0) + 1;
    }
    keptAssignments.push(asg);
  }
  master.assignments = keptAssignments;
  let brandRemovedAttr = false;
  if (brandAttr) {
    const stillUsed = (master.assignments || []).some((a) => a.attributes && a.attributes.Brand !== undefined && a.attributes.Brand !== null && a.attributes.Brand !== '');
    if (!stillUsed) {
      master.attributes = (master.attributes || []).filter((a) => String(a.name).toLowerCase() !== 'brand');
      brandRemovedAttr = true;
    }
  }
  return { master, masterFile, checked, removed, brandRemovedAttr, keptBrands };
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = (args.find((a) => !a.startsWith('--')) || '').trim();
  const dataOnly = args.includes('--scope=data');
  if (!dataOnly && !/^\d+$/.test(themeId)) { console.error('用法: node scripts/builder/verify-brand-source.js [<theme_id> | --scope=data] [--dry-run] [--category=<key>]'); process.exit(1); }
  const dryRun = hasFlag(args, 'dry-run');
  const retries = parseInt(getArg(args, 'retries', '3'), 10) || 0;
  const category = getArg(args, 'category', '');
  const masterFiles = resolveMasterFiles(category);
  if (!masterFiles.length) { console.error('缺少属性总表（先运行 build-attribute-master.js / merge-attribute-masters.js）'); process.exit(1); }
  const products = await fetchProducts(retries);
  const vendorByPid = new Map(products.map((p) => [Number(p.id), String(p.vendor || '').trim()]));
  const results = [];
  let totalChecked = 0;
  let totalRemoved = 0;
  for (const mf of masterFiles) {
    const r = verifyOne(mf, vendorByPid);
    totalChecked += r.checked;
    totalRemoved += r.removed.length;
    if (!dryRun && (r.removed.length || r.brandRemovedAttr)) fs.writeFileSync(mf, JSON.stringify(r.master, null, 2), 'utf8');
    results.push({ masterFile: mf, checked: r.checked, removedCount: r.removed.length, removed: r.removed.slice(0, 50), brandAttrRemoved: r.brandRemovedAttr, keptBrands: r.keptBrands, masterWritten: !dryRun && (r.removed.length || r.brandRemovedAttr) });
  }
  console.log(JSON.stringify({ themeId: themeId ? Number(themeId) : null, scope: dataOnly ? 'data' : 'legacy', dryRun, masterFiles, totalChecked, totalRemoved, results }, null, 2));
  process.exit(0);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
