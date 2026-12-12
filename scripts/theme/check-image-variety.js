/* eslint-disable */
/**
 * check-image-variety.js — 首页配图多样性硬门禁（rules #115，v6.68）
 *
 * 用法：node scripts/theme/check-image-variety.js <theme_id>
 *
 * 规则：首页（home.json）中非图标图片（宽>=300 且高>=300）的 src 全页唯一；
 *      同一张图出现 >1 次 → exit 2（重复图会显得页面单薄）。
 * 退出码：0=通过 | 1=参数错误 | 2=存在重复
 */
'use strict';
const tf = require('./theme-file');

async function main() {
  const themeId = (process.argv[2] || '').trim();
  if (!/^\d+$/.test(themeId)) { console.error('用法: node scripts/theme/check-image-variety.js <theme_id>'); process.exit(1); }
  const home = JSON.parse(await tf.read(Number(themeId), 'templates', 'home.json'));
  const seen = {};
  const slots = [];
  (function walk(o, p) {
    if (!o || typeof o !== 'object') return;
    if (typeof o.src === 'string' && /(\/diy\/|\/media\/diy\/)/.test(o.src)) {
      const w = Number(o.width) || 0;
      const h = Number(o.height) || 0;
      if (w >= 300 && h >= 300) {
        const key = o.src.split('?')[0];
        if (!seen[key]) seen[key] = [];
        seen[key].push(p);
        slots.push(p);
      }
    } else if (typeof o.image_by_url === 'string' && /(\/diy\/|\/media\/diy\/)/.test(o.image_by_url)) {
      // image_by_url 为双字段备选：仅当同对象无 src 时计入（避免同一图重复计数）
      const w = Number(o.width) || 0;
      const h = Number(o.height) || 0;
      const key = o.image_by_url.split('?')[0].replace(/^https?:\/\/[^/]+/, '');
      if ((w >= 300 && h >= 300) || (!w && !h)) {
        if (!seen[key]) seen[key] = [];
        seen[key].push(p + '.image_by_url');
        slots.push(p);
      }
    }
    for (const [k, v] of Object.entries(o)) {
      if (k === 'src' || k === 'image_by_url') continue;
      walk(v, p + '.' + k);
    }
  })(home, 'home');
  const dups = Object.entries(seen).filter(([, arr]) => arr.length > 1);
  const out = {
    themeId,
    nonIconSlots: slots.length,
    uniqueImages: Object.keys(seen).length,
    duplicates: dups.map(([src, arr]) => ({ src: src.slice(-42), count: arr.length, at: arr })),
    ok: dups.length === 0
  };
  console.log(JSON.stringify(out, null, 2));
  process.exitCode = out.ok ? 0 : 2;
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
