/**
 * Product Description DIY — 扫描装修卡片中的图片字段
 *
 * 扫描 description_json 中所有 src="" 的 image_picker 字段。
 * 使用 block-image-fields.js 映射表驱动，不靠命名猜测。
 *
 * 用法:
 *   node scripts/products/scan-images.js <desc_file>
 *   node scripts/products/scan-images.js <desc_file> --json  # JSON输出
 *
 * 输出: 表格形式列出所有空图片字段（section/block/key/目标尺寸/API尺寸/裁切比例）
 */

const fs = require('fs');
const { getBlockImageFields, getSectionImageFields } = require('../theme/block-image-fields');
const { getRecommendedSize } = require('../theme/image-sizes');

const API_SIZES = [
  { label: '1024x1024',  w: 1024, h: 1024 },
  { label: '1536x1024',  w: 1536, h: 1024 },
  { label: '1024x1536',  w: 1024, h: 1536 },
  { label: '2048x2048',  w: 2048, h: 2048 },
  { label: '2048x1152',  w: 2048, h: 1152 },
];
const DEFAULT_SIZE = [800, 600];

function selectApiSize(tw, th) {
  let best = null, bestArea = Infinity;
  for (const s of API_SIZES) {
    if (s.w >= tw && s.h >= th && s.w * s.h < bestArea) { best = s; bestArea = s.w * s.h; }
  }
  return best || API_SIZES[API_SIZES.length - 1];
}

function getTargetSize(identity, sectionType, blockType, fieldName) {
  const size = getRecommendedSize(identity, sectionType, blockType, fieldName);
  return size || { w: DEFAULT_SIZE[0], h: DEFAULT_SIZE[1] };
}

function main() {
  const args = process.argv.slice(2);
  if (args.length < 1) { console.log('用法: node scripts/products/scan-images.js <desc_file> [--json]'); process.exit(1); }
  const filePath = args[0];
  const jsonOut = args.includes('--json');
  const identity = args.find(a => a.startsWith('--identity='))?.split('=')[1] || 'new_default_theme';

  const desc = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const blockFields = getBlockImageFields(identity);
  const sectionFields = getSectionImageFields(identity);

  const results = [];
  for (const [sectionKey, section] of Object.entries(desc.sections || {})) {
    const st = section.type || '?';
    // Section-level image fields
    const secImgFields = sectionFields[st] || [];
    for (const fn of secImgFields) {
      const fv = section.settings?.[fn];
      if (fv && typeof fv === 'object' && 'src' in fv && !fv.src)
        results.push({ sectionKey, sectionType: st, blockKey: '—', blockType: '—', fieldName: fn });
    }
    // Block-level image fields
    const blockMap = blockFields[st] || {};
    for (const [blockKey, block] of Object.entries(section.blocks || {})) {
      const bt = block.type || '?';
      const imgFields = blockMap[bt] || [];
      for (const fn of imgFields) {
        const fv = block.settings?.[fn];
        if (fv && typeof fv === 'object' && 'src' in fv && !fv.src)
          results.push({ sectionKey, sectionType: st, blockKey, blockType: bt, fieldName: fn });
      }
    }
  }

  if (jsonOut) { console.log(JSON.stringify(results, null, 2)); return; }

  if (results.length === 0) { console.log('✅ 没有空图片字段'); return; }

  console.log(`\n📸 ${results.length} 空图片字段:\n`);
  // Table output
  const rows = results.map((r, i) => {
    const size = getTargetSize(identity, r.sectionType, r.blockType, r.fieldName);
    const api = selectApiSize(size.w, size.h);
    const cropPct = ((1 - (size.w * size.h) / (api.w * api.h)) * 100).toFixed(0);
    return {
      No: i + 1,
      Section: r.sectionType,
      Block: r.blockType,
      Field: r.fieldName,
      Target: `${size.w}×${size.h}`,
      API: `${api.label}`,
      Crop: `${cropPct}%`,
    };
  });

  // Print as simple table
  const cols = ['No', 'Section', 'Block', 'Field', 'Target', 'API', 'Crop'];
  const widths = {};
  cols.forEach(c => { widths[c] = c.length; rows.forEach(r => { widths[c] = Math.max(widths[c], String(r[c]).length); }); });
  const header = cols.map(c => c.padEnd(widths[c])).join(' | ');
  console.log(' ' + header);
  console.log(' ' + '-'.repeat(header.length));
  rows.forEach(r => console.log(' ' + cols.map(c => String(r[c]).padEnd(widths[c])).join(' | ')));
  console.log('');
  
  const totalPx = results.reduce((s, r) => { const sz = getTargetSize(identity, r.sectionType, r.blockType, r.fieldName); return s + sz.w * sz.h; }, 0);
  console.log(`  Total: ${results.length} images, ${(totalPx / 1e6).toFixed(1)}M target pixels`);
}

main();
