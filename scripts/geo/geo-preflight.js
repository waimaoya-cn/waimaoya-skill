#!/usr/bin/env node
/**
 * GEO 前置检查：get-geo-status → 未开启且带 --enable 时 enable-geo
 * 用法: node scripts/geo/geo-preflight.js [--enable]
 * 输出: JSON { status, customfile_id, enabled_this_run }
 */
'use strict';
const path = require('path');
const api = require(path.join(__dirname, '..', '..', 'scripts', 'base', 'api-client'));

async function main() {
  const args = process.argv.slice(2);
  const enable = args.includes('--enable');
  const r = await api.request('GET', '/api/skill/geo/get-geo-status');
  if (r.code !== 200) { console.error('get-geo-status 失败: ' + (r.message || r.code)); process.exit(1); }
  const status = !!r.data.status;
  const customfileId = r.data.customfile_id || 0;
  let enabledThisRun = false;
  if (!status) {
    if (enable) {
      const confirmation = require('./workflow-contract').readConfirm();
      if (confirmation.enable_geo !== true) throw new Error('用户未确认开启 GEO');
      const e = await api.request('GET', '/api/skill/geo/enable-geo');
      if (e.code !== 200) { console.error('enable-geo 失败: ' + (e.message || e.code)); process.exit(1); }
      enabledThisRun = true;
      console.log('已开启 GEO（本次执行）');
    } else {
      console.log('⚠️ GEO 未开启；二段式确认单必须包含"开启 GEO"项，用户确认后以 --enable 执行');
    }
  } else {
    console.log('GEO 已开启');
  }
  console.log(JSON.stringify({ status: status || enabledThisRun, customfile_id: status ? customfileId : 0, enabled_this_run: enabledThisRun }, null, 2));
}

main().catch(e => { console.error('geo-preflight 异常: ' + (e.message || e)); process.exit(1); });
