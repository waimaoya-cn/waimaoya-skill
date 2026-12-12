/* eslint-disable */
/**
 * relocate-remote-images.js — 把模版中的三方域名图片迁移到店铺本地存储（v6.101）
 *
 * 规则：主题内所有图片（image 对象 src / image_by_url 等 URL 字段 / custom_css 的 url(...)）
 * 必须是店铺本地存储路径；三方域名图（外部素材域名 / cdn.shopify.com 等）
 * 必须下载后重新上传到本地再使用；SVG 转 PNG 后上传。链接类 URL（社交/视频/命名空间）不动。
 *
 * 用法:
 *   node scripts/theme/relocate-remote-images.js <theme_id> [--files=all|home] [--allow-host=<host>]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const api = require('../base/api-client');
const tf = require('./theme-file');
const { uploadImage } = require('../base/upload-image');

const FILES = [
  ['templates', 'home.json'], ['templates', 'collection.json'], ['templates', 'product.json'],
  ['templates', 'page.json'], ['templates', 'contacts.json'],
  ['templates', 'blog_article.json'], ['templates', 'blog_collection.json'],
  ['sections', 'header-group.json'], ['sections', 'footer-group.json'],
];

const args = process.argv.slice(2);
const themeId = args.find((a) => !a.startsWith('--'));
const filesMode = (args.find((a) => a.startsWith('--files=')) || '').split('=')[1] || 'all';
let allowHost = (args.find((a) => a.startsWith('--allow-host=')) || '').split('=')[1] || '';
if (!themeId) { console.error('用法: node scripts/theme/relocate-remote-images.js <theme_id> [--files=all|home]'); process.exit(1); }

let ATTACH_HOST = allowHost;
async function getAttachmentHost() {
  if (ATTACH_HOST) return ATTACH_HOST;
  try {
    const r = await api.request('GET', '/api/skill/base/get-site-base-url');
    if (r && r.code === 200 && r.data && r.data.attachment_url) {
      try { ATTACH_HOST = new URL(r.data.attachment_url).hostname; } catch (_) {}
    }
  } catch (_) {}
  return ATTACH_HOST || '';
}

const IMG_EXT_RE = /\.(png|jpe?g|webp|gif|avif|svg)([?#]|$)/i;
function hostOf(u) { try { return new URL(u).hostname; } catch (_) { return ''; } }
function isRemoteImgUrl(u) { return typeof u === 'string' && /^https?:\/\//i.test(u) && IMG_EXT_RE.test(u) && !(ATTACH_HOST && hostOf(u) === ATTACH_HOST); }
function extOf(u) { try { const m = /\.([A-Za-z0-9]+)([?#]|$)/.exec(new URL(u).pathname); return m ? m[1].toLowerCase() : ''; } catch (_) { return ''; } }

function svgToPng(svgText, size) {
  let Resvg = null;
  try { Resvg = require('@resvg/resvg-js').Resvg; } catch (_) { throw new Error('@resvg/resvg-js 不可用（平台二进制缺失，请在 skill 根目录 npm install）——SVG 未本地化，保留原 URL'); }
  const resvg = new Resvg(svgText, { fitTo: { mode: 'width', value: size || 512 }, background: 'rgba(0,0,0,0)' });
  return Buffer.from(resvg.render().asPng());
}

async function download(url, timeoutMs = 20000) {
  const r = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), redirect: 'follow' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 50) throw new Error('too small');
  return buf;
}

async function relocateUrl(url, cache, log) {
  if (!isRemoteImgUrl(url)) return url;
  if (cache.has(url)) return cache.get(url).path;
  const tmpBase = path.join(os.tmpdir(), 'reloc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));
  try {
    const ext = extOf(url);
    const file = tmpBase + '.' + (ext === 'svg' ? 'png' : (ext || 'png'));
    let buf = await download(url);
    if (ext === 'svg') buf = svgToPng(buf.toString('utf8'), 512);
    fs.writeFileSync(file, buf);
    const up = await uploadImage({ src: file, groupType: 'diy' });
    const info = { path: up.path, width: up.width, height: up.height, ratio: up.ratio };
    cache.set(url, info);
    log.push({ url, path: up.path });
    return up.path;
  } catch (e) {
    console.warn('  ⚠️ 迁移失败: ' + url.slice(0, 90) + ' — ' + e.message.slice(0, 80));
    return url;
  } finally {
    for (const p of [tmpBase, tmpBase + '.png', tmpBase + '.webp', tmpBase + '.jpg']) { try { fs.unlinkSync(p); } catch (_) {} }
  }
}

function applyDims(o, info) {
  if (info && info.width) o.width = info.width;
  if (info && info.height) o.height = info.height;
  if (info && info.ratio) o.ratio = String(info.ratio);
}

async function walk(o, cache, log) {
  if (!o || typeof o !== 'object') return;
  if (typeof o.src === 'string' && isRemoteImgUrl(o.src)) {
    const np = await relocateUrl(o.src, cache, log);
    if (np !== o.src) { o.src = np; applyDims(o, cache.get(np)); }
    return;
  }
  if (Array.isArray(o)) { for (const v of o) await walk(v, cache, log); return; }
  for (const [k, v] of Object.entries(o)) {
    if (typeof v === 'string') {
      if (isRemoteImgUrl(v.trim())) {
        const np = await relocateUrl(v.trim(), cache, log);
        if (np !== v.trim()) o[k] = np;
      } else if (v.indexOf('url(') >= 0 && /https?:\/\//.test(v)) {
        const urls = [];
        v.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (m, q, inner) => { urls.push({ q, inner }); return m; });
        let out = v;
        for (const { q, inner } of urls) {
          if (isRemoteImgUrl(inner)) {
            const np = await relocateUrl(inner, cache, log);
            out = out.split('url(' + q + inner + q + ')').join('url(' + q + np + q + ')');
          }
        }
        o[k] = out;
      }
    } else if (v && typeof v === 'object') {
      await walk(v, cache, log);
    }
  }
}

(async () => {
  const attach = await getAttachmentHost();
  console.log('attachment host: ' + (attach || '(未获取，将迁移全部 http(s) 图片)'));
  const cache = new Map();
  let total = 0;
  for (const [d, f] of FILES) {
    if (filesMode === 'home' && !(d === 'templates' && f === 'home.json')) continue;
    try {
      const raw = await tf.read(themeId, d, f);
      const obj = JSON.parse(raw);
      const log = [];
      await walk(obj, cache, log);
      if (log.length) { await tf.write(themeId, d, f, JSON.stringify(obj, null, 2)); total += log.length; }
      console.log((log.length ? '✅ ' : '⏺ ') + d + '/' + f + ' -> 迁移 ' + log.length + ' 张');
      log.forEach((x) => console.log('    ' + x.url.slice(0, 80) + ' → ' + x.path));
    } catch (e) { console.error('❌ ' + d + '/' + f + ': ' + e.message.slice(0, 100)); }
  }
  console.log('\n完成: 共迁移 ' + total + ' 张（去重后 ' + cache.size + ' 个唯一 URL）');
})().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
