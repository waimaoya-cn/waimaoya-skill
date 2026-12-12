#!/usr/bin/env node
/**
 * v7.34：商品优化内容预检诊断器（只诊断，不改文案）
 * 生成后强制先跑：AI 按 fix_hint 一轮补齐，0 失败才进正式门禁。
 * 用法: node scripts/geo/geo-opt-precheck.js --data=temp/geo-workflow/product-optimizations.json [--geo=temp/geo-workflow/geo-tasks.json] [--report=temp/geo-workflow/opt-precheck.json]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');

function getArg(args, name, def) { const a = args.find(x => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }
function stripHtml(html) {
  const ENT = { '&nbsp;': ' ', '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>' };
  let t = String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  for (const [k, v] of Object.entries(ENT)) t = t.split(k).join(v);
  return t;
}
function words(text) { return stripHtml(text).split(/\s+/).filter(Boolean).length; }
function weightHit(text) {
  const units = ['kg', 'lb', 'lbs', 'g', 'gram', 'grams'];
  const toks = String(text || '').toLowerCase().split(/[^a-z0-9]+/);
  for (let i = 1; i < toks.length; i++) {
    if (units.indexOf(toks[i]) >= 0 && /^[0-9]/.test(toks[i - 1])) return true;
  }
  return toks.indexOf('price') >= 0 || toks.indexOf('priced') >= 0;
}
function priceHit(text) {
  const syms = ['$', '€', '£', '¥', 'usd', 'eur', 'gbp', 'cny', 'rmb'];
  const t = String(text || '').toLowerCase();
  for (const s of syms) {
    let i = t.indexOf(s);
    while (i >= 0) {
      const a = t[i + s.length] || '';
      if (a >= '0' && a <= '9') return true;
    // v7.35: 裸金额（X.YY + fee/charge/cost/amount 上下文）也视为价格
    let di = t.indexOf(String.fromCharCode(46));
    while (di > 0) {
      const a = t[di - 1], b = t[di + 1], c2 = t[di + 2];
      if (a >= '0' && a <= '9' && b >= '0' && b <= '9' && c2 >= '0' && c2 <= '9') {
        if (/(fee|charge|cost|amount)/.test(t)) return true;
      }
      di = t.indexOf(String.fromCharCode(46), di + 1);
    }
      i = t.indexOf(s, i + 1);
    }
  }
  return false;
}

const dataFile = getArg(process.argv.slice(2), 'data', path.join(TEMP, 'product-optimizations.json'));
const geoFile = getArg(process.argv.slice(2), 'geo', path.join(TEMP, 'geo-tasks.json'));
const reportFile = getArg(process.argv.slice(2), 'report', path.join(TEMP, 'opt-precheck.json'));
const items = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const geo = fs.existsSync(geoFile) ? JSON.parse(fs.readFileSync(geoFile, 'utf8')) : [];
const byGeo = {};
for (const g of geo) byGeo[g.product_id] = g;

const failures = [];
for (const o of items) {
  const list = [];
  const w = words(o.body_html);
  if (w < 100) list.push({ field: 'words', msg: '词数 ' + w + ' 低于最低要求', fix_hint: '补写至目标 250–400 词（每句含商品专属信息）' });
  const body = String(o.body_html || '');
  const h2 = (body.match(/<h2[^>]*>/gi) || []).length;
  if (h2 < 3 || h2 > 6) list.push({ field: 'h2', msg: 'h2=' + h2, fix_hint: '3–6 个 <h2>，角度互不相同' });
  const li = (body.match(/<li[^>]*>/gi) || []).length;
  if (li < 5 || li > 8) list.push({ field: 'li', msg: 'li=' + li, fix_hint: '5–8 条 li，无 lb/kg/g/gram/$/SKU' });
  if (/<img|<table|<h1[^>]*>/i.test(body)) list.push({ field: 'html', msg: '含 img/table/h1', fix_hint: '移除图片/表格/h1' });
  const tplH = (body.match(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi) || []).map(m => m.replace(/<[^>]+>/g, '').trim()).find(h => /features|benefits|why choose|specifications|overview|faq/i.test(h));
  if (tplH) list.push({ field: 'h2_tpl', msg: 'h2 模板词: ' + tplH.slice(0, 40), fix_hint: '更换 h2 角度，禁用模板词' });
  const all = body + ' ' + String(o.title || '') + ' ' + String(o.meta_title || '') + ' ' + String(o.meta_description || '') + ' ' + String(o.meta_keywords || '');
  if (weightHit(all)) list.push({ field: 'weight', msg: '含重量数值或价格词', fix_hint: '删除重量数值（lb/kg/g/gram）与价格词' });
  if (priceHit(all)) list.push({ field: 'price', msg: '含价格/货币', fix_hint: '删除价格/货币' });
  const mt = String(o.meta_title || '').length;
  const md = String(o.meta_description || '').length;
  const mk = String(o.meta_keywords || '').split(',').map(x => x.trim()).filter(Boolean).length;
  if (mt < 40 || mt > 150) list.push({ field: 'meta_title', msg: mt + ' 字符', fix_hint: 'meta_title 40–150 字符' });
  if (md < 80 || md > 1000) list.push({ field: 'meta_desc', msg: md + ' 字符', fix_hint: 'meta_description 80–1000 字符' });
  if (mk < 3 || mk > 10) list.push({ field: 'meta_kw', msg: mk + ' 词', fix_hint: 'meta_keywords 3–10 词' });
  if (list.length) failures.push({ id: o.id, ok: false, failures: list });
}
const out = { at: new Date().toISOString(), total: items.length, failed: failures.length, failures };
fs.mkdirSync(path.dirname(reportFile), { recursive: true });
fs.writeFileSync(reportFile, JSON.stringify(out, null, 2), 'utf8');
console.log('geo-opt-precheck: total=' + items.length + ' 失败=' + failures.length);
failures.slice(0, 10).forEach(f => console.log('  ' + f.id + ': ' + f.failures.map(x => x.field + ' ' + x.msg).join(' | ')));
process.exit(failures.length ? 2 : 0);
