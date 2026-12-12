#!/usr/bin/env node
/**
 * GEO 商品级差异 / 状态工具（v7.30，支持 full/incremental/repair）
 * 用法:
 *   node scripts/geo/geo-diff.js --init   [--products=<json>] [--state=<geo-processed.json>]
 *   node scripts/geo/geo-diff.js --list --scope=<full|incremental|repair> [--ids=1,2,3] [--products=<json>] [--state=<geo-processed.json>]
 *   node scripts/geo/geo-diff.js --mark --ids=1,2 [--geo=ok|failed|pending] [--opt=ok|failed|pending] [--reason=...] [--products=<json>] [--state=<geo-processed.json>]
 * 说明:
 *   - incremental：目标 = 新增商品 或 (updated_at / source_content_hash 变化) 的商品；--ids 取并集
 *   - repair：目标 = geo-processed.json 中 geo_status/opt_status=failed 的商品；--ids 取并集
 *   - full：目标 = 全部商品；--ids 取并集
 *   - 结果同时落盘 temp/geo-workflow/geo-target-ids.json 供 data-prep / 生成任务使用
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');

function getArg(args, name, def) { const a = args.find(x => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }
function loadJson(p, fb) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return fb; } }
function hashOf(p) { return crypto.createHash('sha1').update(String(p.id) + ':' + String(p.title || '') + ':' + String(p.body_html || '')).digest('hex').slice(0, 40); }

function loadProducts(file) {
  const data = loadJson(file, { products: [] });
  const arr = Array.isArray(data) ? data : (data.products || []);
  const byId = {};
  for (const x of arr) byId[String(x.id)] = { id: x.id, title: x.title, body_html: x.body_html, updated_at: x.updated_at || '' };
  return byId;
}

function main() {
  const args = process.argv.slice(2);
  const scope = getArg(args, 'scope', 'incremental');
  const idsArg = getArg(args, 'ids', '');
  const explicitIds = idsArg ? idsArg.split(',').map(x => Number(x.trim())).filter(Boolean) : [];
  const productsFile = getArg(args, 'products', path.join(TEMP, 'products-array.json'));
  const stateFile = getArg(args, 'state', path.join(TEMP, 'geo-processed.json'));

  if (args.includes('--init')) {
    const byId = loadProducts(productsFile);
    const products = {};
    for (const [k, v] of Object.entries(byId)) {
      products[k] = { updated_at: v.updated_at, source_content_hash: hashOf(v), geo_status: 'pending', opt_status: 'pending', failed_reason: '', last_run: '' };
    }
    const out = { at: new Date().toISOString(), scope: 'full', products };
    fs.mkdirSync(path.dirname(stateFile), { recursive: true });
    fs.writeFileSync(stateFile, JSON.stringify(out, null, 2), 'utf8');
    console.log('geo-processed.json 初始化: ' + Object.keys(products).length + ' 商品');
    return;
  }

  if (args.includes('--mark')) {
    if (!explicitIds.length) { console.error('--mark 需要 --ids='); process.exit(1); }
    const byId = loadProducts(productsFile);
    const st = loadJson(stateFile, { products: {} });
    st.products = st.products || {};
    for (const id of explicitIds) {
      const k = String(id);
      const cur = byId[k] || {};
      const prev = st.products[k] || {};
      st.products[k] = {
        updated_at: cur.updated_at || prev.updated_at || '',
        source_content_hash: cur.title !== undefined ? hashOf(cur) : (prev.source_content_hash || ''),
        geo_status: getArg(args, 'geo', undefined) || prev.geo_status || 'pending',
        opt_status: getArg(args, 'opt', undefined) || prev.opt_status || 'pending',
        failed_reason: getArg(args, 'reason', '') || prev.failed_reason || '',
        last_run: new Date().toISOString()
      };
    }
    st.at = new Date().toISOString();
    fs.writeFileSync(stateFile, JSON.stringify(st, null, 2), 'utf8');
    console.log('geo-processed 已更新: ' + explicitIds.length + ' 商品');
    return;
  }

  // --list
  const byId = loadProducts(productsFile);
  const st = loadJson(stateFile, { products: {} });
  st.products = st.products || {};
  let target = [];
  if (scope === 'full') {
    target = Object.keys(byId).map(Number);
  } else if (scope === 'incremental') {
    for (const [k, v] of Object.entries(byId)) {
      const rec = st.products[k];
      if (!rec) { target.push(Number(k)); continue; }
      const curHash = hashOf(v);
      if (String(rec.updated_at || '') !== String(v.updated_at || '') || String(rec.source_content_hash || '') !== curHash) target.push(Number(k));
    }
  } else if (scope === 'repair') {
    for (const [k, rec] of Object.entries(st.products)) {
      if (rec.geo_status === 'failed' || rec.opt_status === 'failed') target.push(Number(k));
    }
  } else {
    console.error('未知 scope: ' + scope + '（full|incremental|repair）');
    process.exit(1);
  }
  const set = new Set(target);
  explicitIds.forEach(id => set.add(id));
  const list = [...set].sort((a, b) => a - b);
  fs.mkdirSync(TEMP, { recursive: true });
  fs.writeFileSync(path.join(TEMP, 'geo-target-ids.json'), JSON.stringify(list, null, 2), 'utf8');
  console.log('scope=' + scope + ' target=' + list.length + ' ids=' + list.join(','));
}

main();
