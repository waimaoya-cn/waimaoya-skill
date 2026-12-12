/* eslint-disable */
/**
 * B2B 专属插件默认配置：b2binquiresheet（B2B 询盘弹窗，v6.56）
 * 智能建站执行：shopType=20 且插件存在时，应用默认配置——
 *   状态开启(status=1)、商品详情页不展示(show_in_product=2)、
 *   商品专辑页不展示(show_in_collection=2)、询盘模式=弹窗(form_show_type=1)、显示位置=左(position=2)。
 * 原则：插件存在才配置；已配置且用户自定义 -> 尊重用户；未安装(10000014) -> 跳过记录；B2C -> 跳过。
 * 用法: node scripts/builder/apply-b2b-plugins.js
 * 退出码: 0=跳过/幂等/成功 | 2=应用后回读不一致
 */
'use strict';
const fs = require('fs');
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const api = require(path.join(SKILL_ROOT, 'scripts/base/api-client'));

const DEFAULT = { status: 1, show_in_product: 2, show_in_collection: 2, form_show_type: 1, position: 2 };

function same(a, b) {
  return Object.keys(DEFAULT).every((k) => Number(a[k]) === Number(DEFAULT[k]));
}
function out(o) { console.log(JSON.stringify(o, null, 2)); }

async function getShopType() {
  try {
    const sd = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'site-data.json'), 'utf8'));
    const st = Number((sd.shop && sd.shop.shopType) || sd.shopType || 0);
    if (st) return st;
  } catch (_) {}
  try {
    const r = await api.request('GET', '/api/skill/base/init');
    return Number((r.data && (r.data.shop_type || r.data.shopType)) || 0);
  } catch (_) { return 0; }
}

(async () => {
  const shopType = await getShopType();
  if (shopType !== 20) {
    out({ applied: false, shopType, reason: 'B2C/非 B2B，跳过 B2B 询盘插件默认配置' });
    process.exit(0);
  }
  let cur;
  try {
    const r = await api.request('GET', '/api/skill/addons-b2binquiresheet/get');
    if (r.code === 10000014) { out({ applied: false, shopType, reason: 'b2binquiresheet 插件未安装，跳过' }); process.exit(0); }
    if (r.code !== 200) { out({ applied: false, shopType, error: r.message }); process.exit(0); }
    cur = r.data || {};
  } catch (e) { out({ applied: false, shopType, error: String(e.message || e) }); process.exit(0); }

  if (Number(cur.status) === 1) {
    if (same(cur, DEFAULT)) { out({ applied: false, shopType, reason: '已是默认配置（幂等）', ok: true, current: cur }); process.exit(0); }
    out({ applied: false, shopType, reason: '用户已自定义 b2binquiresheet，尊重用户设置', current: cur });
    process.exit(0);
  }

  const setR = await api.request('POST', '/api/skill/addons-b2binquiresheet/set', DEFAULT);
  if (setR.code !== 200) { out({ applied: false, shopType, error: setR.message }); process.exit(2); }
  const v = await api.request('GET', '/api/skill/addons-b2binquiresheet/get');
  const got = v.data || {};
  const ok = Number(got.status) === 1 && same(got, DEFAULT);
  out({ applied: true, shopType, set: DEFAULT, readback: got, ok });
  process.exit(ok ? 0 : 2);
})().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
