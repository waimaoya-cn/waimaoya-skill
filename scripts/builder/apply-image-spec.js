/* eslint-disable */
/**
 * 图片规格编排（rules #88，v6.15，333.txt）
 *
 * 生成并回填符合规格的图片：
 *   - 专辑页 Banner：PC 横版 min width 1400、w/h 2-3（默认 2.5 -> 1400x560）；手机竖版 min height 600、h/w 1-2（默认 1.25 -> 480x600）
 *   - 专辑列表卡（首页 collection-list）：按卡片配置比例（如 4/3 -> 800x600）
 *   - 博客封面：16/9（1000x562，满足 800-1200 且 w/h 1.2-2）
 * 图片来源：只使用 decoration-assets.json 的已审核素材；商品装修图先参考生图，再做尺寸适配。
 * 缓存：temp/site-builder/img-spec/cache.json（源图 hash + 规格 key），重跑不重复生成。
 *
 * 用法：
 *   node scripts/builder/apply-image-spec.js <theme_id> [--collections=448,449,...] [--blog=576,577,...]
 *
 * 退出码：0=成功 | 1=参数错误 | 2=失败
 */
'use strict';
require('../base/legacy-compat').importLegacyEnvironment();

const { spawnSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');
const tf = require('../theme/theme-file');
const D = require('../theme/decoration-policy');
const { getCurrentConfig } = require('../base/site-config');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const CACHE_FILE = require('../base/runtime-context').tempPath('site-builder', 'img-spec', 'cache.json');
// v6.30.1：算法版本盐——脚本算法升级后旧缓存自动失效，避免复用坏图
const SPEC_ALGO_VERSION = 'v416-reviewed';
const WORK_DIR = require('../base/runtime-context').tempPath('site-builder', 'img-spec');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

function readCache() {
  try { return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')); } catch (_) { return {}; }
}

function writeCache(cache) {
  fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), 'utf8');
}

function md5(s) {
  return crypto.createHash('md5').update(String(s)).digest('hex').slice(0, 16);
}

async function extendImage(_unused, srcFile, spec) {
  // Compatibility name only: sizing now precedes final visual approval. No re-encoding here.
  const report = JSON.parse(fs.readFileSync(srcFile + '.json', 'utf8'));
  if (report.format !== 'WEBP' || report.width !== spec.w || report.height !== spec.h) throw Error('Prepare an independently reviewed WebP at ' + spec.w + 'x' + spec.h + ': ' + spec.kind);
  const key = md5(SPEC_ALGO_VERSION + '|' + report.output_sha256 + '|' + spec.kind);
  const cache = readCache();
  return {key, cached: !!cache[key]?.url, file: srcFile, url: cache[key]?.url || ''};
}

async function uploadImage(file, groupType) {
  const b64 = fs.readFileSync(file).toString('base64');
  // v6.95：本地文件 → 方式一（base64）；若为 URL 必须用方式二 img_url（docs/base-images/upload.md）
  const r = await api.request('POST', '/api/skill/base-image/upload', { image_base64encode: b64, image_name: 'spec.webp', group_type: groupType });
  if (r.code !== 200 || !r.data) throw new Error('上传失败: ' + JSON.stringify(r).slice(0, 160));
  return (r.data.image_base_url || '').replace(/^http:\/\//, 'http://') + r.data.path;
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = (args.find((a) => !a.startsWith('--')) || '').trim();
  if (!/^\d+$/.test(themeId)) {
    console.error('用法: node scripts/builder/apply-image-spec.js <theme_id> [--collections=] [--blog=]');
    process.exit(1);
  }
  const py = null; // Encoded/decoded and reviewed before this write phase.
  fs.mkdirSync(WORK_DIR, { recursive: true });

  process.env.WAI_MAO_YA_ACTIVE_WORKFLOW = 'site-builder';
  const report = { themeId, collections: [], blogCovers: [], errors: [] };
  const cache = readCache();

  const assetBase = require('../base/runtime-context').tempPath('site-builder');
  const assets = D.readAssets(assetBase, themeId);
  const approved = slot => D.approvedAsset(assets, slot, assetBase);

  // 专辑（v6.30：默认从当前店铺专辑列表动态获取，禁止复用上一站硬编码 ID）
  let collIds = (getArg(args, 'collections', '') || '').split(',').map((s) => parseInt(s, 10)).filter(Boolean);
  if (!collIds.length) {
    try {
      const cr = await api.request('GET', '/api/skill/product-collection/list?pageSize=50');
      const cl = (cr.data && (cr.data.list || cr.data.records)) || [];
      collIds = cl.map((c) => c.id).filter(Boolean);
    } catch (_) {}
  }
  console.log('apply-image-spec targets: collections=' + collIds.join(','));
  const home = JSON.parse(await tf.read(Number(themeId), 'templates', 'home.json'));
  const collListKey = Object.keys(home.sections || {}).find((k) => (home.sections[k].type || '') === 'collection-list') || 'collection-list-s97HzIsBPV';
  const collList = home.sections[collListKey];
  const blockByColl = {};
  for (const [bid, b] of Object.entries((collList && collList.blocks) || {})) {
    const cid = b.settings && b.settings.collection && b.settings.collection.section_item_param && b.settings.collection.section_item_param.id;
    if (cid) blockByColl[String(cid)] = bid;
  }
  for (const cid of collIds) {
    try {
      // Reference generation and review must precede sizing. No product-original fallback.
      const pc = await extendImage(py, approved('collection:'+cid+':banner-pc'), { kind: 'banner-pc', ratio: 2.5, w: 1400, h: 560, orient: 'landscape' });
      const mb = await extendImage(py, approved('collection:'+cid+':banner-mb'), { kind: 'banner-mb', ratio: 1.25, w: 480, h: 600, orient: 'portrait' });
      const card = await extendImage(py, approved('collection:'+cid+':card'), { kind: 'card', ratio: 4 / 3, w: 800, h: 600, orient: 'landscape' });
      // 上传
      const pcUrl = pc.url || await uploadImage(pc.file, 'category');
      const mbUrl = mb.url || await uploadImage(mb.file, 'category');
      const cardUrl = card.url || await uploadImage(card.file, 'category');
      cache[pc.key] = { url: pcUrl, file: pc.file };
      cache[mb.key] = { url: mbUrl, file: mb.file };
      cache[card.key] = { url: cardUrl, file: card.file };
      // 专辑信息 -> 全量更新 image/image_h5
      const infoR = await api.request('GET', '/api/skill/product-collection/info?id=' + cid);
      const c = infoR.data || {};
      // v6.44: product-collection/update is full-overwrite; echo all fields, only change images
      const upd = Object.assign({}, c, {
        image: pcUrl, width: 1400, height: 560, ratio: 2.5,
        image_h5: mbUrl, width_h5: 480, height_h5: 600, ratio_h5: 0.8,
      });
      for (const k of ['products', 'productIds', 'list', 'pageNum', 'pageSize']) delete upd[k];
      const upR = await api.request('POST', '/api/skill/product-collection/update', upd);
      if (upR.code !== 200) report.errors.push('collection ' + cid + ' update: ' + upR.message);
      // 首页列表卡 item_image
      const bid = blockByColl[String(cid)];
      if (bid && collList.blocks[bid]) {
        collList.blocks[bid].settings.item_image = { src: cardUrl, alt: { text: '', lang_params: [] }, width: '', height: '', ratio: '', type: '' };
      }
      report.collections.push({ cid, pcUrl, mbUrl, cardUrl, cardBlock: bid || '' });
      console.log('collection', cid, 'done');
    } catch (e) {
      report.errors.push('collection ' + cid + ': ' + e.message);
    }
  }
  await tf.write(Number(themeId), 'templates', 'home.json', JSON.stringify(home));

  // 博客封面（v6.30：默认从当前站点博客文章动态获取）
  let blogIds = (getArg(args, 'blog', '') || '').split(',').map((s) => parseInt(s, 10)).filter(Boolean);
  if (!blogIds.length) {
    try {
      const br = await api.request('POST', '/api/skill/blog-article/list?pageSize=50');
      blogIds = ((br.data && (br.data.list || br.data.records)) || []).map((a) => a.id).filter(Boolean);
    } catch (_) {}
  }
  console.log('apply-image-spec targets: blog=' + blogIds.join(','));
  for (const aid of blogIds) {
    try {
      const infoR = await api.request('POST', '/api/skill/blog-article/info?id=' + aid);
      const d = infoR.data || {};
      const srcCover = approved('blog:'+aid+':cover');
      const cover = await extendImage(py, srcCover, { kind: 'blog-cover', ratio: 16 / 9, w: 1280, h: 720, orient: 'landscape' });
      const coverUrl = cover.url || await uploadImage(cover.file, 'common');
      cache[cover.key] = { url: coverUrl, file: cover.file };
      // v6.45: blog-article/update is full-overwrite - echo all fields, only change cover + dims
      const body = Object.assign({}, d, {
        image: coverUrl, image_show_type: d.image_show_type || 1,
        width: 1280, height: 720, ratio: 1.78,
      });
      for (const k of ['shop_id', 'user_id', 'created_at', 'updated_at', 'remote_id']) delete body[k];
      const upR = await api.request('POST', '/api/skill/blog-article/update', body);
      if (upR.code !== 200) report.errors.push('blog ' + aid + ' update: ' + upR.message);
      report.blogCovers.push({ aid, coverUrl });
      console.log('blog', aid, 'cover done');
    } catch (e) {
      report.errors.push('blog ' + aid + ': ' + e.message);
    }
  }

  writeCache(cache);
  report.ok = report.errors.length === 0;
  const out = path.join(WORK_DIR, 'apply-image-spec-report.json');
  fs.writeFileSync(out, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({ ok: report.ok, collections: report.collections.length, blogCovers: report.blogCovers.length, errors: report.errors, reportFile: out }, null, 2));
  process.exit(report.ok ? 0 : 2);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
