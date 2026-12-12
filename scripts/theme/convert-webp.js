/* eslint-disable */
/**
 * convert-webp.js — 装修图/博客封面 webp 化（rules #108，v6.61）
 *
 * 用法：
 *   node scripts/theme/convert-webp.js <theme_id> [--dry-run]
 *
 * 行为：
 *   - 只处理"网站实际使用"的图：主题 templates（home / collection.* / header /
 *     footer / product / page / blog-article / blog-collection / contact）中
 *     src 指向店铺 /diy/ 或 /media/diy/ 的图片字段，以及博客文章封面
 *     （blog-article.image）；未使用图不处理。
 *   - 非 webp 使用图 → 下载 → 等比裁剪到目标尺寸 → 转 webp（质量优先的编码校验）
 *     → 按 workflow-img.md 压缩目标（≥1600px ≤200KB、1000-1600px ≤100KB、
 *     <1000px ≤100KB）→ base-image/upload 回填 src/width/height/ratio。
 *   - 已 WebP 跳过（幂等）；包括图标在内的待修复图片统一走保真 WebP 编码。
 *   - 编码使用本机 Python+Pillow（可由 PYTHON_BIN 显式指定）。
 *
 * 退出码：0=完成 | 1=错误
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const tf = require('./theme-file');
const api = require('../base/api-client');
const {resolveImageUrl}=require('./check-product-images');
const {themeJsonFiles,blogImagePayload}=require('./image-repair-data');
let attachmentUrl='';

const SKILL_ROOT = path.resolve(__dirname, '..', '..');


function absUrl(src){return resolveImageUrl(src,attachmentUrl);}
function sizeTarget(w, h) {
  const longest = Math.max(w, h);
  return longest >= 1600 ? 200 * 1024 : 100 * 1024;
}

async function uploadRetry(file, name) {
  for (let a = 0; a < 3; a++) {
    try {
      // v6.95：本地文件 → 方式一（base64）；若为 URL 必须用方式二 img_url（docs/base-images/upload.md）
      const r = await api.request('POST', '/api/skill/base-image/upload', { image_base64encode: fs.readFileSync(file).toString('base64'), image_name: name, group_type: 'diy' });
      const p = r.data && (r.data.path || r.data.url);
      if (p) return p;
    } catch (_) {}
  }
  return null;
}

async function convertImage(src,w,h,tag){
  const taskDir=fs.mkdtempSync(require('../base/runtime-context').tempPath('webp-repair-'));
  const input=path.join(taskDir,'source'),output=path.join(taskDir,'optimized.webp');
  fs.writeFileSync(input,await require('../base/transport').download(src));
  const args=[path.join(__dirname,'optimize-webp.py'),'--input='+input,'--out='+output,'--target-kb='+Math.round(sizeTarget(w,h)/1024)];
  if(w>0&&h>0)args.push('--width='+w,'--height='+h);
  const report=JSON.parse(execFileSync(require('./optimize-webp').resolvePython(),args,{encoding:'utf8',timeout:120000,windowsHide:true}));
  const uploaded=await uploadRetry(output,tag+'.webp');
  return uploaded?{path:uploaded,size:report.output_bytes}:null;
}

async function main() {
  const args = process.argv.slice(2);
  if(args.includes("--help")){console.log("convert-webp.js <theme_id> [--dry-run] [--asset-manifest=<file>]");return;}
  const themeId = (args.find((arg) => !arg.startsWith('--')) || '').trim();
  const dryRun = args.includes('--dry-run');
  const assetManifestFile = (args.find((arg) => arg.startsWith('--asset-manifest=')) || '').slice('--asset-manifest='.length);
  const onlySources = new Set();
  if (assetManifestFile) {
    const manifest = JSON.parse(fs.readFileSync(path.resolve(assetManifestFile), 'utf8'));
    for (const asset of manifest.assets || []) if (asset.uploadedPath) onlySources.add(String(asset.uploadedPath));
    if (!onlySources.size) throw new Error('asset manifest does not contain uploadedPath entries');
  }
  if (!/^\d+$/.test(themeId)) { console.error('用法: node scripts/theme/convert-webp.js <theme_id> [--dry-run]'); process.exit(1); }

  const base=await api.request('GET','/api/skill/base/get-site-base-url');
  if(base?.code!==200||!base.data?.attachment_url)throw Error('Attachment URL unavailable');
  attachmentUrl=base.data.attachment_url;
  const files=themeJsonFiles(await api.request('GET','/api/skill/theme-liquid/get-file-tree?theme_id='+themeId));

  // 收集主题模板中的图片对象引用（只处理 src 指向店铺 /diy/ 或 /media/diy/ 的）
  const plan = []; // { file, obj, src, w, h, tag }
  const contentsByFile = new Map();
  for (const f of files) {
    let content;
    try {
      const parts = f.split('/');
      content = JSON.parse(await tf.read(Number(themeId), parts[0], parts[1]));
    } catch (e) { throw new Error("Cannot inspect "+f+": "+e.message); }
    (function walk(o) {
      if (!o || typeof o !== 'object') return;
      if (typeof o.src === 'string' && /(\/diy\/|\/media\/diy\/)/.test(o.src)) {
        const w = Number(o.width) || 0;
        const h = Number(o.height) || 0;
        const isIcon = false; // Used images, including logos/icons, must pass real WebP normalization.
        if (!/\.webp(\?|$)/i.test(o.src) && !isIcon && (!onlySources.size || onlySources.has(o.src))) {
          plan.push({ file: f, obj: o, src: o.src, w: w || 0, h: h || 0 });
        }
      }
      for (const v of Object.values(o)) walk(v);
    })(content);
    contentsByFile.set(f, content);
  }

  // 博客封面（blog-article.image）
  const blogPlan = [];
  let page = 1, total = 0, loaded = 0;
  const seenBlogs=new Set();
  do {
    const r = await api.request('POST', '/api/skill/blog-article/list', { pageNum: page, pageSize: 100 });
    if(r?.code!==200||!Array.isArray(r.data?.list)||!Number.isSafeInteger(Number(r.data.total)))throw Error('Cannot read complete blog list');
    const d = r.data;
    const list = d.list || [];
    if(page>1&&total!==Number(d.total))throw Error('Blog list changed during pagination');
    total=Number(d.total);loaded+=list.length;
    if(loaded>total||(!list.length&&loaded<total)||page>10000)throw Error('Incomplete blog pagination');
    for (const a of list) {
      if(seenBlogs.has(a.id))throw Error('Repeated blog pagination');seenBlogs.add(a.id);
      const img = a.image || '';
      const w = Number(a.width) || 0;
      const h = Number(a.height) || 0;
      if (img && /(\/diy\/|\/media\/diy\/)/.test(img) && !/\.webp(\?|$)/i.test(img) && (!onlySources.size || onlySources.has(img))) {
        blogPlan.push({ articleId: Number(a.id), title: a.title, src: img, w: w || 1280, h: h || 720 });
      }
    }
    page++;
  } while (loaded < total);

  console.log(JSON.stringify({ themeId, dryRun, scope: onlySources.size ? 'asset-manifest' : 'all-used-images', themeImages: plan.length, blogCovers: blogPlan.length }, null, 2));
  if (dryRun) { console.log('dry-run: 无任何写入/上传'); return; }

  // 主题模板图转换
  let converted = 0, failed = [];
  const byFile = new Map();
  for (const it of plan) {
    if (!it.w || !it.h) { failed.push(it.file + ' 缺尺寸（跳过）: ' + it.src.slice(-40)); continue; }
    const tag = 'waimaoya-' + ((it.src.match(/([a-f0-9]{32})/i) || [])[1] || converted) + '-' + converted;
    const res = await convertImage(absUrl(it.src), it.w, it.h, tag);
    if (res) {
      it.obj.src = res.path;
      it.obj.width = it.w;
      it.obj.height = it.h;
      it.obj.ratio = (it.w / it.h).toFixed(4);
      converted++;
      console.log(it.file + ' -> ' + res.path + ' (' + Math.round(res.size / 1024) + 'KB)');
      byFile.set(it.file, true);
    } else {
      failed.push(it.file + ' 转换失败: ' + it.src.slice(-40));
    }
  }
  for (const f of byFile.keys()) {
    const parts = f.split('/');
    const content = contentsByFile.get(f);
    if (!content) throw new Error('Missing in-memory template content for ' + f);
    await tf.write(Number(themeId), parts[0], parts[1], JSON.stringify(content));
    const saved = JSON.parse(await tf.read(Number(themeId), parts[0], parts[1]));
    if (JSON.stringify(saved).indexOf('.webp') < 0) throw new Error('WebP write verification failed for ' + f);
  }

  // 博客封面转换
  let blogConverted = 0;
  for (const it of blogPlan) {
    const tag = 'waimaoya-blog-' + ((it.src.match(/([a-f0-9]{32})/i) || [])[1] || it.articleId);
    const res = await convertImage(absUrl(it.src), it.w, it.h, tag);
    if (!res) { failed.push('blog ' + it.articleId + ' 转换失败'); continue; }
    // v6.64（rules #86/#111）：blog-article/update 为全量覆盖，必须 info 全字段回传，禁止部分字段覆盖
    const infoResponse=await api.request('POST','/api/skill/blog-article/info',{id:it.articleId});
    if(infoResponse?.code!==200)throw Error('Cannot read blog before update');
    const info=infoResponse.data;
    if(info.image!==it.src)throw Error('Blog image changed concurrently; stop before overwriting');
    const body=blogImagePayload(info,res.path,it.w,it.h);
    const update=await api.request('POST','/api/skill/blog-article/update',body);
    if(update?.code!==200)throw Error('Blog image update failed');
    const back=await api.request('POST','/api/skill/blog-article/info',{id:it.articleId});
    if(back?.code!==200||back.data?.image!==res.path)throw Error('Blog image readback mismatch');
    blogConverted++;
    console.log('blog ' + it.articleId + ' -> ' + res.path + ' (' + Math.round(res.size / 1024) + 'KB)');
  }

  console.log(JSON.stringify({ converted, blogConverted, failedCount: failed.length, failed }, null, 2));
  if (failed.length) process.exitCode = 1;
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
