/**
 * Product Description DIY — 文本填充工具
 *
 * 扫描 description_json 中所有可填充的文本字段（settings 和 blocks 中的 text/heading/subheading 等）。
 * 支持从 JSON 数据文件读取填充内容，或通过命令行直接传参。
 *
 * 用法:
 *   # 从数据文件填充
 *   node scripts/products/fill-text.js <desc_file> --data=<data.json> [--out=<output>]
 *
 *   # 直接传参（简单场景）
 *   node scripts/products/fill-text.js <desc_file> --title="产品标题" --subtitle="副标题" --desc="描述内容"
 *
 * data.json 格式:
 *   {
 *     "title": "Robot Vacuum X1",
 *     "subtitle": "Smart Cleaning, Effortless Living",
 *     "description": "Advanced LIDAR navigation...",
 *     "features": ["Auto-docking", "3000Pa suction", "App control"],
 *     "featureDescs": ["Returns to base automatically", "Powerful deep cleaning", "Schedule from anywhere"],
 *     "specs": { "Battery": "5200mAh", "Runtime": "150min", "Noise": "55dB" },
 *     "faq": [{ "q": "How long does it last?", "a": "Up to 150 minutes on a full charge." }]
 *   }
 *
 * 自动匹配规则（按 section/block type 和字段名）:
 *   rich-text + heading   → title / subtitle
 *   rich-text + text      → description
 *   icon-box + iconbox    → features / featureDescs
 *   specifications + spec → specs (label→value pairs)
 *   collapsible-tabs + item → faq (header→q, content→a)
 */

const fs = require('fs');

// ═══════════════════════════════════════════════════════════════
// 可填充的文本字段名（供 findTextFields 默认过滤使用）
// ═══════════════════════════════════════════════════════════════
const _TEXT_FIELD_NAMES = new Set([
  'heading', 'subheading', 'title', 'sub_title', 'text', 'description',
  'content', 'header', 'heading_text', 'subtitle', 'label', 'value',
  'params_text', 'button_label'
]);

// findTextFields is available as a utility for custom scanning needs

function findTextFields(desc, predicate) {
  const results = [];
  for (const [sk, section] of Object.entries(desc.sections || {})) {
    // Section-level text fields
    for (const [fn, fv] of Object.entries(section.settings || {})) {
      if (fv && typeof fv === 'object' && 'text' in fv && predicate(section.type, '__section__', fn))
        results.push({ sectionKey: sk, sectionType: section.type, blockKey: '__section__', fieldName: fn, current: fv.text });
    }
    // Block-level text fields
    for (const [bk, block] of Object.entries(section.blocks || {})) {
      for (const [fn, fv] of Object.entries(block.settings || {})) {
        if (fv && typeof fv === 'object' && 'text' in fv && predicate(section.type, block.type, fn))
          results.push({ sectionKey: sk, sectionType: section.type, blockKey: bk, blockType: block.type, fieldName: fn, current: fv.text });
      }
    }
  }
  return results;
}

// ═══════════════════════════════════════════════════════════════
// 自动填充策略
// ═══════════════════════════════════════════════════════════════
function autoFill(desc, data) {
  let filled = 0;

  // 辅助：设置文本
  function setText(section, blockKey, fieldName, text) {
    const target = blockKey === '__section__' ? section.settings : section.blocks[blockKey].settings;
    if (target[fieldName] && 'text' in target[fieldName]) {
      target[fieldName].text = text;
      target[fieldName].lang_params = target[fieldName].lang_params || {};
      filled++;
      return true;
    }
    return false;
  }

  for (const [sk, section] of Object.entries(desc.sections || {})) {
    const st = section.type;

    // rich-text: heading→title, text→description
    if (st === 'rich-text' && section.blocks) {
      for (const [bk, block] of Object.entries(section.blocks)) {
        if (block.type === 'heading' && data.title) setText(section, bk, 'heading', data.title);
        if (block.type === 'subheading' && data.subtitle) setText(section, bk, 'subheading', data.subtitle);
        if (block.type === 'text' && data.description) setText(section, bk, 'text', data.description);
      }
    }

    // image-with-text: title→title, text→description
    if (st === 'image-with-text') {
      if (data.title) setText(section, '__section__', 'title', data.title);
      if (data.description) setText(section, '__section__', 'text', data.description);
    }

    // image-with-text-1: items→features
    if (st === 'image-with-text-1' && section.blocks && data.features) {
      const blks = Object.entries(section.blocks).filter(([,b]) => b.type === 'item');
      blks.forEach(([bk], i) => {
        if (data.features[i]) {
          setText(section, bk, 'title', data.features[i]);
          if (data.featureDescs && data.featureDescs[i]) setText(section, bk, 'subtitle', data.featureDescs[i]);
        }
      });
    }

    // icon-box: iconbox items→features
    if (st === 'icon-box' && section.blocks && data.features) {
      const blks = Object.entries(section.blocks).filter(([,b]) => b.type === 'iconbox');
      blks.forEach(([bk], i) => {
        if (data.features[i]) setText(section, bk, 'description', data.features[i]);
      });
    }

    // specifications: spec items→specs
    if (st === 'specifications' && section.blocks && data.specs) {
      const entries = Object.entries(data.specs);
      const blks = Object.entries(section.blocks).filter(([,b]) => b.type === 'spec');
      blks.forEach(([bk], i) => {
        if (entries[i]) {
          setText(section, bk, 'label', entries[i][0]);
          setText(section, bk, 'value', entries[i][1]);
        }
      });
    }

    // collapsible-tabs: item→faq
    if (st === 'collapsible-tabs' && section.blocks && data.faq) {
      const blks = Object.entries(section.blocks).filter(([,b]) => b.type === 'item');
      blks.forEach(([bk], i) => {
        if (data.faq[i]) {
          setText(section, bk, 'header', data.faq[i].q);
          setText(section, bk, 'content', data.faq[i].a);
        }
      });
    }

    // compare-highlight: item→compare items
    if (st === 'compare-highlight' && section.blocks && data.compare) {
      const blks = Object.entries(section.blocks).filter(([,b]) => b.type === 'item');
      blks.forEach(([bk], i) => {
        if (data.compare[i]) {
          setText(section, bk, 'title', data.compare[i].name || '');
          if (data.compare[i].params) setText(section, bk, 'params_text', data.compare[i].params);
        }
      });
    }

    // custom-content: image_card→title/subtitle, text→text
    if (st === 'custom-content' && section.blocks && data.title) {
      // Fill section-level heading
      if (data.title) setText(section, '__section__', 'heading', data.title);
      if (data.description) setText(section, '__section__', 'description', data.description);
      // Fill block-level text
      for (const [bk, block] of Object.entries(section.blocks)) {
        if (block.type === 'text' && data.description) setText(section, bk, 'text', data.description);
        if (block.type === 'image_card' && data.title) setText(section, bk, 'title', data.title);
      }
    }

    // hotspots-image: section heading + hotpot text
    if (st === 'hotspots-image' && section.blocks && data.features) {
      const blks = Object.entries(section.blocks).filter(([,b]) => b.type === 'hotspot');
      blks.forEach(([bk], i) => {
        if (data.features[i]) { setText(section, bk, 'heading', data.features[i]); }
        if (data.featureDescs && data.featureDescs[i]) setText(section, bk, 'text', data.featureDescs[i]);
      });
    }

    // collection-tabs: heading→title, collection items→features
    if (st === 'collection-tabs' && section.blocks) {
      if (data.title) setText(section, '__section__', 'heading', data.title);
      const blks = Object.entries(section.blocks).filter(([,b]) => b.type === 'collection');
      blks.forEach(([bk], i) => {
        if (data.features && data.features[i]) { setText(section, bk, 'heading', data.features[i]); }
        if (data.featureDescs && data.featureDescs[i]) setText(section, bk, 'text', data.featureDescs[i]);
      });
    }
  }

  return filled;
}

// ═══════════════════════════════════════════════════════════════
// CLI
// ═══════════════════════════════════════════════════════════════
function main() {
  const args = process.argv.slice(2);
  if (args.length < 1) {
    console.log('用法: node scripts/products/fill-text.js <desc_file> [--data=<json>] [--out=<output>] [--title=...]');
    console.log('  --data:      JSON data file (see script header for format)');
    console.log('  --title=:    Product title');
    console.log('  --subtitle=: Product subtitle');
    console.log('  --desc=:     Product description');
    console.log('  --clear-images: Clear all image src fields (for reuse mode)');
    console.log('  --out=:      Output file (default: overwrite input)');
    console.log('  --dry-run:   Show what would be filled, do not write');
    process.exit(1);
  }

  const filePath = args[0];
  const outPath = args.find(a => a.startsWith('--out='))?.split('=')[1] || filePath;
  const dryRun = args.includes('--dry-run');
  const clearImages = args.includes('--clear-images');
  const dataFile = args.find(a => a.startsWith('--data='))?.split('=')[1];

  let data = {};
  if (dataFile) { data = JSON.parse(fs.readFileSync(dataFile, 'utf8')); }
  // Also accept inline params
  for (const key of ['title', 'subtitle', 'desc']) {
    const val = args.find(a => a.startsWith(`--${key}=`))?.split('=')[1];
    if (val) {
      if (key === 'desc') data.description = val;
      else data[key] = val;
    }
  }

  const desc = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const n = autoFill(desc, data);
  console.log(`[fill-text] Filled ${n} text fields`);

  // Clear all image src for reuse mode
  let clearedImg = 0;
  if (clearImages) {
    for (const [sk, section] of Object.entries(desc.sections || {})) {
      for (const [fn, fv] of Object.entries(section.settings || {})) {
        if (fv && typeof fv === 'object' && 'src' in fv && fv.src) { fv.src = ''; clearedImg++; }
      }
      for (const [bk, block] of Object.entries(section.blocks || {})) {
        for (const [fn, fv] of Object.entries(block.settings || {})) {
          if (fv && typeof fv === 'object' && 'src' in fv && fv.src) { fv.src = ''; clearedImg++; }
        }
      }
    }
    console.log(`[fill-text] Cleared ${clearedImg} image src fields`);
  }

  if (!dryRun) {
    fs.writeFileSync(outPath, JSON.stringify(desc, null, 2));
    console.log(`[fill-text] Saved → ${outPath}`);
  } else {
    console.log('[fill-text] --dry-run, no file written');
  }
}

main();
