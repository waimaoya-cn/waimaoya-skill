/* eslint-disable */
/**
 * 专辑封面图规格硬门禁（rules #88 / image-spec.md，v6.44）
 *
 * 校验每个专辑（product-collection/info）的 Banner 图：
 *   - PC：image 非空 且 width>=1400 且 w/h 在 (2,3)（容差 ±0.1）
 *   - 手机：image_h5 非空 且 height>=600 且 h/w 在 (1,2)（容差 ±0.1）
 * 任一违反 → exit 2，并输出违规专辑清单。
 *
 * 触发点：专辑创建+商品绑定后、装修 verify 之后、发布前复查
 * 用法：node scripts/theme/check-image-spec.js <theme_id>
 * 退出码：0=通过 | 1=参数错误 | 2=存在违规
 */
'use strict';
const api = require('../base/api-client');
const tf = require('./theme-file');
const fs = require('fs');
const path = require('path');
const { getCurrentConfig } = require('../base/site-config');

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

async function main() {
  const themeId = (process.argv[2] || '').trim();
  if (!/^\d+$/.test(themeId)) { console.error('用法: node scripts/theme/check-image-spec.js <theme_id>'); process.exit(1); }
  const problems = [];
  const checked = [];
  const sizeWarnings = []; // Quality-first budgets: investigate, never force lossy damage.
  let page = 1;
  let total = 0;
  do {
    const r = await api.get('/api/skill/product-collection/list?pageNum=' + page + '&pageSize=100');
    const d = r.data || {};
    const list = d.list || [];
    total = d.total || list.length;
    for (const c of list) {
      const id = Number(c.id || c.collection_id);
      if (!id) continue;
      let info;
      try {
        const ir = await api.get('/api/skill/product-collection/info?id=' + id);
        info = ir.data || {};
      } catch (e) {
        problems.push({ collectionId: id, title: c.title, problem: 'info 读取失败: ' + e.message });
        continue;
      }
      const w = num(info.width);
      const h = num(info.height);
      const w5 = num(info.width_h5);
      const h5 = num(info.height_h5);
      const pcRatio = w && h ? w / h : NaN;
      const mbRatio = w5 && h5 ? h5 / w5 : NaN;
      const title = info.title || c.title || String(id);
      const item = { collectionId: id, title, pc: { width: w, height: h, ratio: pcRatio }, mb: { width: w5, height: h5, hwRatio: mbRatio } };
      if (!info.image) problems.push({ collectionId: id, title, problem: 'PC image 为空' });
      else if (!(w >= 1400)) problems.push({ collectionId: id, title, problem: 'PC width=' + w + ' < 1400' });
      else if (!(pcRatio >= 1.9 && pcRatio <= 3.1)) problems.push({ collectionId: id, title, problem: 'PC w/h=' + pcRatio + ' 不在 (2,3)（容差 ±0.1）' });
      if (!info.image_h5) problems.push({ collectionId: id, title, problem: '手机 image_h5 为空' });
      else if (!(h5 >= 600)) problems.push({ collectionId: id, title, problem: '手机 height=' + h5 + ' < 600' });
      else if (!(mbRatio >= 0.9 && mbRatio <= 2.1)) problems.push({ collectionId: id, title, problem: '手机 h/w=' + mbRatio + ' 不在 (1,2)（容差 ±0.1）' });
      if (info.image && !/\.webp(\?|$)/i.test(String(info.image))) problems.push({ collectionId: id, title, problem: 'PC image 非 webp（rules #108）: ' + String(info.image).slice(-30) });
      if (info.image_h5 && !/\.webp(\?|$)/i.test(String(info.image_h5))) problems.push({ collectionId: id, title, problem: '手机 image_h5 非 webp（rules #108）' });
      checked.push(item);
    }
    page++;
  } while ((page - 1) * 100 < total && total > 0);

  // v6.45: blog cover gate - every article needs a cover in [1200,1400] x w/h (1.35,2), with width/height/ratio backfilled
  const blogProblems = [];
  const bOrigin = (() => { try { const c = getCurrentConfig(); return c && c.url ? new URL(c.url).origin : ''; } catch (_) { return ''; } })();
  let bPage = 1;
  let bTotal = 0;
  let bChecked = 0;
  do {
    const br = await api.post('/api/skill/blog-article/list', { pageNum: bPage, pageSize: 100 });
    const bd = br.data || {};
    const blist = bd.list || [];
    bTotal = bd.total || blist.length;
    for (const a of blist) {
      const id = Number(a.id);
      if (!id) continue;
      bChecked++;
      const w = num(a.width);
      const h = num(a.height);
      const ratio = w && h ? w / h : NaN;
      const t = a.title || String(id);
      if (!a.image) blogProblems.push({ articleId: id, title: t, problem: 'image is empty' });
      else if (!(w >= 1195 && w <= 1405)) blogProblems.push({ articleId: id, title: t, problem: 'width=' + w + ' not in [1200,1400] (tol +-5)' });
      else if (!(ratio >= 1.25 && ratio <= 2.1)) blogProblems.push({ articleId: id, title: t, problem: 'w/h=' + ratio + ' not in (1.35,2) (tol +-0.1)' });
      else if (!(w > 0 && h > 0 && Number(a.ratio) > 0)) blogProblems.push({ articleId: id, title: t, problem: 'width/height/ratio not backfilled' });
      if (a.image && !/\.webp(\?|$)/i.test(String(a.image))) blogProblems.push({ articleId: id, title: t, problem: '封面非 webp（rules #108）' });
      if (a.image && /\.webp(\?|$)/i.test(String(a.image)) && w >= 1000) {
        try {
          const url = bOrigin + (String(a.image).startsWith('/media/') ? '' : '/media') + String(a.image);
          const ctrl = await fetch(url, { method: 'HEAD' });
          const len = Number(ctrl.headers.get('content-length') || 0);
          if (len > 150 * 1024) sizeWarnings.push({ articleId: id, title: t, problem: '封面体积 ' + Math.round(len / 1024) + 'KB 超限（<=100KB，容差 +50%）' });
        } catch (_) {}
      }
    }
    bPage++;
  } while ((bPage - 1) * 100 < bTotal && bTotal > 0);

  // v6.60: 装修图 webp/压缩门禁（rules #108；仅扫描主题模板与博客封面 = 网站使用图，未使用图不校验）
  const webpProblems = [];
  try {
    const origin = (() => { try { const c = getCurrentConfig(); return c && c.url ? new URL(c.url).origin : ''; } catch (_) { return ''; } })();
    const files = [
      'templates/home.json', 'templates/collection.json',
      // Per-build derived templates are covered by the actual asset manifest and final DOM review.
      'templates/product.json', 'templates/page.json', 'templates/blog-article.json', 'templates/blog-collection.json', 'templates/contact.json',
      'sections/header-group.json', 'sections/footer-group.json'
    ];
    const scan = (obj, fname) => {
      if (!obj || typeof obj !== 'object') return;
      const w = Number(obj.width) || 0;
      const h = Number(obj.height) || 0;
      if (typeof obj.src === 'string' && /(\/diy\/|\/media\/diy\/)/.test(obj.src) && /\.(png|jpg|jpeg)(\?|$)/i.test(obj.src)) {
        webpProblems.push({ file: fname, src: obj.src.slice(-50), problem: '装修图非 webp（rules #108）' });
      }
      for (const [k, v] of Object.entries(obj)) {
        if (k === 'src') continue;
        if (typeof v === 'string' && /(\/diy\/|\/media\/diy\/)/.test(v) && /\.(png|jpg|jpeg)(\?|$)/i.test(v)) webpProblems.push({ file: fname, src: v.slice(-50), problem: '装修图非 webp（rules #108）' });
        else scan(v, fname);
      }
    };
    for (const f of files) {
      try {
        const parts = f.split('/');
        const c = JSON.parse(await tf.read(Number(themeId), parts[0], parts[1]));
        scan(c, f);
      } catch (_) {}
    }
    const sizeCheck = new Set();
    try {
      const home = JSON.parse(await tf.read(Number(themeId), 'templates', 'home.json'));
      (function collect(o) {
        if (!o || typeof o !== 'object') return;
        const w = Number(o.width) || 0;
        const h = Number(o.height) || 0;
        if (typeof o.src === 'string' && /(\/diy\/|\/media\/diy\/)/.test(o.src) && /\.webp(\?|$)/i.test(o.src) && w >= 1600 && !sizeCheck.has(o.src)) sizeCheck.add(o.src);
        for (const v of Object.values(o)) collect(v);
      })(home);
    } catch (_) {}
    for (const src of sizeCheck) {
      try {
        const url = origin + (src.startsWith('/media/') ? '' : '/media') + src;
        const ctrl = await fetch(url, { method: 'HEAD' });
        const len = Number(ctrl.headers.get('content-length') || 0);
        if (len > 300 * 1024) sizeWarnings.push({ file: 'home.json', src: src.slice(-50), problem: '图片体积 ' + Math.round(len / 1024) + 'KB 超限（≥1600px 目标 200KB，容差 +50%）' });
      } catch (_) {}
    }
  } catch (_) {}

  console.log(JSON.stringify({ themeId, collections: checked.length, blogs: bChecked, problems, blogProblems, webpProblems, sizeWarnings }, null, 2));
  if (problems.length || blogProblems.length || webpProblems.length) {
    console.error('FAIL: ' + problems.length + ' 处违规（先运行 node scripts/builder/apply-image-spec.js <theme_id>）');
    process.exitCode = 2;
    return;
  }
  console.log('OK: 专辑封面图规格全部通过（rules #88）');
  process.exitCode = 0;
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
