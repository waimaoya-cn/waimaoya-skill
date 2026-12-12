/**
 * 创建商品专辑 + 可选 AI 生成 banner 图片 + 可选自动填充 SEO/描述
 * + 支持直接传入本地图片
 *
 * 用法:
 *   node scripts/collection/create.js <JSON_BODY>
 *   node scripts/collection/create.js <JSON_BODY> --gen-image           # 生成 PC 图
 *   node scripts/collection/create.js <JSON_BODY> --gen-image --gen-h5  # 生成 PC+H5
 *   node scripts/collection/create.js <JSON_BODY> --pc-image=<file>     # 上传本地 PC 图
 *   node scripts/collection/create.js <JSON_BODY> --pc-image=<file> --h5-image=<file>
 *   node scripts/collection/create.js <JSON_BODY> --seo                 # 自动填充 SEO
 *
 * --gen-image      生成 PC 图 (默认 1600×400 ~100KB)
 * --gen-h5         同时生成 H5/手机图 (默认 800×600 ~100KB)
 * --pc-image=<f>   本地 PC 图片路径 (上传后填入 image)
 * --h5-image=<f>   本地 H5 图片路径 (上传后填入 image_h5)
 * --seo            自动填充 body_html / meta_title / meta_keywords / meta_description
 *
 * PC 图尺寸/体积:  --pc-width= --pc-height= --pc-kb=
 * H5 图尺寸/体积:  --h5-width= --h5-height= --h5-kb=
 */

const path = require('path');
const fs = require('fs');
const api = require('../base/api-client');
const { ensureTempDir } = require('../base/exec-helper');
const TEMP_DIR = ensureTempDir();
const { genImage } = require('../image-gen/image-client');

// ============================================================
// 参数解析
// ============================================================
const args = {
  genImage: false,
  genH5: false,
  seo: false,
  pcImage: '',
  h5Image: '',
  pcWidth: 1600,  pcHeight: 400,  pcKb: 100,
  h5Width: 800,   h5Height: 600,  h5Kb: 100,
  bodyStr: '',
};

const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--gen-image') args.genImage = true;
  else if (a === '--gen-h5') args.genH5 = true;
  else if (a === '--seo') args.seo = true;
  else if (a === '--data') args.dataFile = argv[++i];
  else if (a.startsWith('--pc-image=')) args.pcImage = a.split('=').slice(1).join('=');
  else if (a.startsWith('--h5-image=')) args.h5Image = a.split('=').slice(1).join('=');
  else if (a.startsWith('--pc-width=')) args.pcWidth = parseInt(a.split('=')[1]) || 1600;
  else if (a.startsWith('--pc-height=')) args.pcHeight = parseInt(a.split('=')[1]) || 400;
  else if (a.startsWith('--pc-kb=')) args.pcKb = parseInt(a.split('=')[1]) || 100;
  else if (a.startsWith('--h5-width=')) args.h5Width = parseInt(a.split('=')[1]) || 800;
  else if (a.startsWith('--h5-height=')) args.h5Height = parseInt(a.split('=')[1]) || 600;
  else if (a.startsWith('--h5-kb=')) args.h5Kb = parseInt(a.split('=')[1]) || 100;
  else args.bodyStr = a;
}

if (!args.bodyStr && !args.dataFile) {
  console.error(JSON.stringify({ code: -1, message: '用法: node scripts/collection/create.js <JSON_BODY> [选项] 或 --data <json文件> [选项]' }));
  process.exit(1);
}

let body;
try {
  body = args.dataFile
    ? JSON.parse(fs.readFileSync(args.dataFile, 'utf8').replace(/^\uFEFF/, ''))
    : JSON.parse(args.bodyStr);
} catch (e) {
  console.error(JSON.stringify({ code: -1, message: `JSON 解析失败: ${e.message}` }));
  process.exit(1);
}

if (!body.title)  { console.error(JSON.stringify({ code: -1, message: '缺少必填字段 title' })); process.exit(1); }
if (!body.type)   { console.error(JSON.stringify({ code: -1, message: '缺少必填字段 type (1=手动 2=自动)' })); process.exit(1); }

// ============================================================
// SEO 自动生成 (长尾关键词发散)
// ============================================================
function generateSEO(title) {
  const t = title.trim();
  const tl = t.toLowerCase();
  // v7.20：长尾关键词由专辑标题自身词项派生，不内置任何品类/商品关键词（适配任意店铺品类）
  const stop = new Set(["the","a","an","and","or","for","of","to","in","on","with","by","new","best","shop","online","store","collection","series"]);
  const words = [...new Set(tl.split(/[^a-z0-9]+/).filter(w => w.length > 2 && !stop.has(w)))].slice(0, 8);
  const longTail = words.length
    ? words.join(", ") + ", online shopping, trending products, premium collection"
    : "premium collection, new arrivals, best sellers, online shopping, trending products";

  return {
    body_html: `<p>Discover our premium ${t} collection — handpicked for cross-border e-commerce shoppers seeking quality and style. Browse a curated selection of ${tl} products designed for modern lifestyles, all ready to ship worldwide with fast delivery and secure checkout.</p>`,
    meta_title: `${t} - Shop ${t} Online | Best Deals & Fast Shipping`,
    meta_keywords: `${tl}, ${longTail}, cross-border e-commerce, buy online, international shipping, online store`,
    meta_description: `Shop the latest ${t} collection online. Premium quality ${tl} at great prices with worldwide shipping & secure checkout. Find the best ${t} for your needs — fast delivery guaranteed.`,
  };
}

// ============================================================
// Banner prompt 发散
// ============================================================
function expandBannerPrompt(title) {
  // v7.23：去品类氛围分支——统一通用高端电商横幅氛围，不内置任何品类/商品关键词
  const base = 'cross-border e-commerce independent store, product category page, top banner image';
  const scene = 'professional e-commerce category banner, clean layout, modern web design aesthetic, soft lighting, high-end commercial photography style';
  const atmosphere = 'elegant product showcase, clean modern aesthetic, professional e-commerce photography';
  return `${base}, ${title}, ${atmosphere}, ${scene}, no text, no watermarks, no logos, no typography`;

}

function estimateQuality(targetKb) {
  if (targetKb <= 30) return 40;
  if (targetKb <= 50) return 55;
  if (targetKb <= 70) return 65;
  if (targetKb <= 100) return 75;
  if (targetKb <= 150) return 80;
  return 85;
}

async function uploadImage(filePath) {
  const buf = fs.readFileSync(filePath);
  const b64 = buf.toString('base64');
  const ext = path.extname(filePath).replace('.', '') || 'webp';
  // v6.95：本地文件 → 方式一（base64）；若为 URL 必须用方式二 img_url（docs/base-images/upload.md）
  const result = await api.post('/api/skill/base-image/upload', {
    image_base64encode: b64,
    image_name: `collection_banner_${Date.now()}.${ext}`,
    group_type: 'category',
  });
  if (result.code === 200) return { path: result.data.path, width: result.data.width, height: result.data.height };
  throw new Error(`图片上传失败: ${result.message}`);
}

async function generateAndUpload(options) {
  const { prompt, width, height, targetKb, outFile, label } = options;
  const quality = estimateQuality(targetKb);

  console.log(`🖼️  生成${label}图... (${width}×${height} target ~${targetKb}KB quality=${quality})`);

  let imgPath = await genImage({ prompt, width, height, quality, out: outFile });
  let stat = fs.statSync(imgPath);
  console.log(`   ✅ 图片: ${imgPath} (${(stat.size / 1024).toFixed(1)}KB)`);

  if (stat.size / 1024 > targetKb * 1.3 && quality > 20) {
    const retryQ = Math.max(20, quality - 20);
    const retryOut = outFile.replace('.webp', '_v2.webp');
    imgPath = await genImage({ prompt, width, height, quality: retryQ, out: retryOut });
    stat = fs.statSync(imgPath);
    console.log(`   🔄 Retry: (${(stat.size / 1024).toFixed(1)}KB)`);
  }

  console.log('📤 上传...');
  const uploaded = await uploadImage(imgPath);
  console.log(`   ✅ ${uploaded.path}`);
  return { path: uploaded.path, width: uploaded.width, height: uploaded.height };
}

// ============================================================
// 主流程
// ============================================================
(async () => {
  try {
    // --- SEO ---
    if (args.seo) {
      const seo = generateSEO(body.title);
      const filled = [];
      if (!body.body_html) { body.body_html = seo.body_html; filled.push('body_html'); }
      if (!body.meta_title) { body.meta_title = seo.meta_title; filled.push('meta_title'); }
      if (!body.meta_keywords) { body.meta_keywords = seo.meta_keywords; filled.push('meta_keywords'); }
      if (!body.meta_description) { body.meta_description = seo.meta_description; filled.push('meta_description'); }
      if (filled.length) console.log('📝 SEO 自动填充:', filled.join(', '));
      else console.log('📝 SEO: 字段均已传入，跳过');
    }

    // --- 本地图片上传 ---
    if (args.pcImage) {
      console.log('📤 上传本地 PC 图:', args.pcImage);
      const uploaded = await uploadImage(args.pcImage);
      body.image = uploaded.path;
      body.width = uploaded.width;
      body.height = uploaded.height;
      body.ratio = (uploaded.width / uploaded.height).toFixed(4);
      console.log(`   ✅ PC图: ${uploaded.path} (${uploaded.width}×${uploaded.height})`);
    }
    if (args.h5Image) {
      // 如果 H5 图和 PC 是同一张，复用一个 URL 避免重复上传
      if (args.h5Image === args.pcImage && body.image) {
        body.image_h5 = body.image;
        body.width_h5 = body.width;
        body.height_h5 = body.height;
        body.ratio_h5 = body.ratio;
        console.log('   ℹ️  H5 复用 PC 图');
      } else {
        console.log('📤 上传本地 H5 图:', args.h5Image);
        const uploaded = await uploadImage(args.h5Image);
        body.image_h5 = uploaded.path;
        body.width_h5 = uploaded.width;
        body.height_h5 = uploaded.height;
        body.ratio_h5 = (uploaded.width / uploaded.height).toFixed(4);
        console.log(`   ✅ H5图: ${uploaded.path} (${uploaded.width}×${uploaded.height})`);
      }
    }

    // --- AI 图片生成 (跳过已有本地图的) ---
    if (args.genImage) {
      const prompt = expandBannerPrompt(body.title);
      const outBase = path.join(TEMP_DIR, `collection_${body.title.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_').substring(0, 20)}`);

      // PC 图 (仅当未通过 --pc-image 提供时生成)
      if (!body.image) {
        const pc = await generateAndUpload({
          prompt, width: args.pcWidth, height: args.pcHeight, targetKb: args.pcKb,
          outFile: outBase + '_pc.webp', label: 'PC',
        });
        body.image = pc.path;
        body.width = pc.width;
        body.height = pc.height;
        body.ratio = (pc.width / pc.height).toFixed(4);
      }

      // H5 图
      if (args.genH5 && !body.image_h5) {
        const h5 = await generateAndUpload({
          prompt, width: args.h5Width, height: args.h5Height, targetKb: args.h5Kb,
          outFile: outBase + '_h5.webp', label: 'H5',
        });
        body.image_h5 = h5.path;
        body.width_h5 = h5.width;
        body.height_h5 = h5.height;
        body.ratio_h5 = (h5.width / h5.height).toFixed(4);
      }
    }

    // --- 创建专辑 ---
    console.log('\n📋 创建专辑...');
    console.log(`   标题: ${body.title}`);
    console.log(`   类型: ${body.type === 1 ? '手动' : '自动'}`);
    if (body.image) console.log(`   PC图: ${body.image}`);
    if (body.image_h5) console.log(`   H5图: ${body.image_h5}`);

    const result = await api.post('/api/skill/product-collection/create', body);

    if (result.code === 200) {
      console.log(`\n✅ 专辑创建成功 (ID: ${result.data.id})`);
      console.log(`   标题: ${result.data.title}`);
      console.log(`   handle: ${result.data.handle}`);
      console.log(`   类型: ${result.data.type === 1 ? '手动' : '自动'}`);
      if (result.data.image) console.log(`   PC图: ${result.data.image}`);
      if (result.data.image_h5) console.log(`   H5图: ${result.data.image_h5}`);
      console.log(JSON.stringify({ code: 200, data: { id: result.data.id, title: result.data.title, handle: result.data.handle } }));
    } else {
      console.log(JSON.stringify(result));
    }
  } catch (e) {
    console.error(JSON.stringify({ code: -1, message: e.message }));
    process.exit(1);
  }
})();
