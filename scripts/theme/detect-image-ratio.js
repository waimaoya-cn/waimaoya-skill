/**
 * 检测实际商品图片的宽高比，推荐全局 pcard_image_ratio 设置
 * 
 * 策略：
 *   1. 随机取 N 张商品主图
 *   2. 下载并检测真实宽高
 *   3. 统计最接近的预设比例
 *   4. 推荐该比例
 */
const https = require('https');
const http = require('http');
const api = require('../base/api-client');

// 预设比例与数值对应
const RATIO_MAP = {
  'original': null,   // 原始比例
  '1/1': 1.0,
  '3/4': 0.75,
  '4/3': 1.333,
  '16/9': 1.778,
  '9/16': 0.5625,
  '2/1': 2.0,
  '1/2': 0.5,
};

async function getImageSize(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    // 只下载前 32KB 的头部，足够获取 JPEG/PNG/WebP 尺寸
    const req = client.get(url, { headers: { 'Range': 'bytes=0-32767' } }, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        // 尝试从不同格式解析尺寸
        const size = detectSize(buf);
        resolve(size);
      });
    });
    req.on('error', reject);
    req.setTimeout(10000, () => { req.destroy(); resolve(null); });
  });
}

function detectSize(buf) {
  // JPEG: SOF0 marker (FF C0 xx xx xx HH HH WW WW)
  for (let i = 0; i < buf.length - 9; i++) {
    if (buf[i] === 0xFF && (buf[i+1] === 0xC0 || buf[i+1] === 0xC2)) {
      const h = buf.readUInt16BE(i + 5);
      const w = buf.readUInt16BE(i + 7);
      return { width: w, height: h };
    }
  }
  // PNG: IHDR
  if (buf.toString('ascii', 1, 4) === 'PNG') {
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    return { width: w, height: h };
  }
  // WebP: VP8
  const riffIdx = buf.indexOf('RIFF');
  const webpIdx = buf.indexOf('WEBPVP8');
  if (riffIdx >= 0 && webpIdx > riffIdx) {
    const vp8Type = buf.toString('ascii', webpIdx + 4, webpIdx + 8);
    if (vp8Type === 'VP8 ') {
      // Lossy WebP: 10 bytes after VP8
      const w = buf.readUInt16LE(webpIdx + 14);
      const h = buf.readUInt16LE(webpIdx + 16);
      return { width: w & 0x3FFF, height: h & 0x3FFF };
    } else if (vp8Type === 'VP8L') {
      // Lossless WebP: 5 bytes after VP8L
      const b0 = buf[webpIdx + 9];
      const b1 = buf[webpIdx + 10];
      const b2 = buf[webpIdx + 11];
      const b3 = buf[webpIdx + 12];
      const w = 1 + (((b1 & 0x3F) << 8) | b0);
      const h = 1 + (((b3 & 0x0F) << 10) | (b2 << 2) | ((b1 & 0xC0) >> 6));
      return { width: w, height: h };
    }
  }
  return null;
}

function closestRatio(actualRatio) {
  let best = '1/1';
  let bestDiff = Infinity;
  for (const [key, val] of Object.entries(RATIO_MAP)) {
    if (key === 'original' || val === null) continue;
    const diff = Math.abs(actualRatio - val);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = key;
    }
  }
  return { key: best, diff: bestDiff };
}

async function main() {
  console.log('=== 商品图片宽高比检测 ===\n');

  // 获取商品列表
  const r = await api.get('/api/skill/product/list?pageNum=1&pageSize=20&status=1');
  if (r.code !== 200) { console.log('获取商品失败'); return; }

  const products = r.data.list || [];
  const imageUrls = products
    .map(p => {
      const img = p.featured_media || (p.images && p.images[0]);
      return img?.src || null;
    })
    .filter(Boolean);

  console.log(`共 ${products.length} 个商品, ${imageUrls.length} 张图片\n`);

  const ratios = [];
  let detected = 0, failed = 0;

  for (let i = 0; i < Math.min(imageUrls.length, 10); i++) {
    const url = imageUrls[i];
    process.stdout.write(`[${i+1}] ${url.substring(url.lastIndexOf('/')+1).substring(0,40)}... `);
    const size = await getImageSize(url);
    if (size && size.width > 0 && size.height > 0) {
      const ratio = size.width / size.height;
      ratios.push(ratio);
      const c = closestRatio(ratio);
      detected++;
      console.log(`${size.width}×${size.height} ratio=${ratio.toFixed(3)} → ${c.key}`);
    } else {
      failed++;
      console.log('检测失败');
    }
  }

  console.log(`\n成功: ${detected}, 失败: ${failed}`);

  if (ratios.length === 0) {
    console.log('无法检测任何图片尺寸，建议使用默认值 1/1');
    return;
  }

  // 统计
  const avgRatio = ratios.reduce((s, r) => s + r, 0) / ratios.length;
  const medRatio = ratios.sort((a, b) => a - b)[Math.floor(ratios.length / 2)];

  console.log(`\n平均宽高比: ${avgRatio.toFixed(3)} (w/h)`);
  console.log(`中位数宽高比: ${medRatio.toFixed(3)}`);

  const avgClosest = closestRatio(avgRatio);
  const medClosest = closestRatio(medRatio);

  console.log(`\n推荐全局 pcard_image_ratio: "${avgClosest.key}" (最接近平均比例)`);
  console.log(`或: "${medClosest.key}" (最接近中位数比例)`);

  // 分布统计
  console.log('\n比例分布:');
  const dist = {};
  for (const r of ratios) {
    const c = closestRatio(r);
    dist[c.key] = (dist[c.key] || 0) + 1;
  }
  for (const [k, v] of Object.entries(dist).sort((a,b) => b[1]-a[1])) {
    console.log(`  ${k}: ${v}/${ratios.length} (${(v/ratios.length*100).toFixed(0)}%)`);
  }

  const bestKey = Object.entries(dist).sort((a,b) => b[1]-a[1])[0][0];
  console.log(`\n✅ 最佳选择: "${bestKey}"`);
}

main().catch(e => console.error(e));
