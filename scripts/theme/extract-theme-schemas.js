require('../base/legacy-compat').importLegacyEnvironment();
/**
 * extract-theme-schemas.js — 从 section.liquid 提取完整 schema 总结（单一权威源）
 *
 * 用途: docs/theme/schemas/{identity}/*.json 是对每个 section.liquid 中
 *       {% schema %} 部分的结构化总结（name/settings/blocks/presets）。
 *       本生成器保证总结与 liquid 同步，避免手工维护漂移。
 *
 * 用法:
 *   # 生成 B2C mirox（默认）
 *   Windows: set WAI_MAO_YA_THEME_SECTIONS=<你的主题 sections 目录>
 *   macOS/Linux: export WAI_MAO_YA_THEME_SECTIONS=<你的主题 sections 目录>
 *   node scripts/theme/extract-theme-schemas.js --identity=new_default_theme
 *
 *   # 生成 B2B birox
 *   Windows: set WAI_MAO_YA_THEME_SECTIONS=<你的主题 sections 目录>
 *   macOS/Linux: export WAI_MAO_YA_THEME_SECTIONS=<你的主题 sections 目录>
 *   node scripts/theme/extract-theme-schemas.js --identity=new_default_theme_b2b
 *
 *   # 只统计不写文件
 *   node scripts/theme/extract-theme-schemas.js --identity=... --dry-run
 *
 * 输出:
 *   docs/theme/schemas/{identity}/{section}.json — 每个有 schema 的 section 的完整总结
 *   docs/theme/schemas/{identity}/_sections.json — 全部 section 清单（含无 schema 的）
 */

const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const identity = (args.find(a => a.startsWith('--identity=')) || '').split('=')[1] || 'new_default_theme';
const dryRun = args.includes('--dry-run');

const SECTIONS_DIR = process.env.WAI_MAO_YA_THEME_SECTIONS || '';
const OUT_DIR = path.join(__dirname, '..', '..', 'docs', 'theme', 'schemas', identity);

if (!fs.existsSync(SECTIONS_DIR)) {
  console.error('❌ Theme sections directory not found.');
  console.error('   Set WAI_MAO_YA_THEME_SECTIONS env var to your theme sections/ folder.');
  console.error('   Example: set WAI_MAO_YA_THEME_SECTIONS=<你的主题 sections 目录>（Windows: set ...；macOS/Linux: export ...）');
  process.exit(1);
}

function extractSchema(content) {
  const m = content.match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/);
  if (!m) return null;
  try {
    return JSON.parse(m[1].trim());
  } catch (e) {
    return { __parse_error__: e.message };
  }
}

function main() {
  const files = fs.readdirSync(SECTIONS_DIR)
    .filter(f => f.endsWith('.liquid'))
    .sort();

  const allSections = [];       // 全部 section（含无 schema）
  const schemaSections = {};    // section -> schema 总结
  let parsed = 0, noSchema = 0, errors = 0;

  for (const file of files) {
    const sectionType = file.replace(/\.liquid$/i, '');
    allSections.push(sectionType);

    const content = fs.readFileSync(path.join(SECTIONS_DIR, file), 'utf8');
    const schema = extractSchema(content);
    if (!schema) { noSchema++; continue; }
    if (schema.__parse_error__) {
      errors++;
      console.error(`  ⚠️ Parse error: ${file}: ${schema.__parse_error__}`);
      continue;
    }
    schemaSections[sectionType] = schema;
    parsed++;
  }

  console.log(`=== extract-theme-schemas.js → ${identity} ===`);
  console.log(`liquid: ${files.length} | 有 schema: ${parsed} | 无 schema: ${noSchema} | 解析失败: ${errors}`);

  if (dryRun) {
    console.log(`(dry-run) 将生成 ${parsed} 个 schema 总结 JSON + _sections.json（${allSections.length} 项）到 ${OUT_DIR}`);
    const missing = Object.keys(schemaSections).filter(s => !fs.existsSync(path.join(OUT_DIR, s + '.json')));
    console.log(`其中新增（现有缺失）: ${missing.length} 个: ${missing.join(', ')}`);
    return;
  }

  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  // 写每个 section 的 schema 总结
  let written = 0;
  for (const [sectionType, schema] of Object.entries(schemaSections)) {
    const fp = path.join(OUT_DIR, require('../base/runtime-protocol').schemaFileStem(sectionType) + '.json');
    require('../base/public-content').writePublicFile(fp, JSON.stringify(schema), 'utf8');
    written++;
  }

  // 写全部 section 清单
  require('../base/public-content').writePublicFile(path.join(OUT_DIR, '_sections.json'), JSON.stringify(allSections), 'utf8');

  // 清理: 删除输出目录中不再存在于 liquid 的旧 JSON（排除 _ 前缀元数据文件，如 _sections.json/_image_sizes.json）
  let removed = 0;
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (f.startsWith('_')) continue; // 保留元数据文件（_sections.json / _image_sizes.json 等手工维护数据）
    if (!f.endsWith('.json')) continue;
    const type = require('../base/runtime-protocol').runtimeSchemaStem(f.replace(/\.json$/, ''));
    if (!allSections.includes(type)) {
      fs.unlinkSync(path.join(OUT_DIR, f));
      removed++;
      console.log(`  🗑 移除失效文件: ${f}`);
    }
  }

  console.log(`✅ 生成 ${written} 个 schema 总结 + _sections.json（${allSections.length} 项）`);
  console.log(`  目录: ${OUT_DIR}`);
  if (removed) console.log(`  清理失效文件: ${removed}`);
}

main();
