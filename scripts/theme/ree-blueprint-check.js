/**
 * ree-blueprint-check.js — Theme Blueprint 校验器
 *
 * 校验（无 npm 依赖，手写规则）:
 *   1. 基础结构：meta / pages / status
 *   2. target_theme 合法（new_default_theme / new_default_theme_b2b）
 *   3. 每个 section：id 唯一、type 存在于 section-taxonomy.json（或 "__new__" 需声明新开发）、
 *      purpose 在受控枚举内、source.selector 非空、content_map.mode 合法、fidelity 必填
 *   4. content_map.mode=manual 且未填 from → 警告（生成时跳过不猜测）
 *   5. fidelity 门禁：custom_required 必须走 __new__ / custom-content（附 dev_spec）
 *   6. --require-approved：status 非 approved → 拒绝（生成门禁）
 *
 * 用法:
 *   node scripts/theme/ree-blueprint-check.js <blueprint.json> [--require-approved]
 *   退出码: 0 通过 / 1 有错误
 */

const fs = require('fs');
const path = require('path');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TAXONOMY_FILE = path.join(SKILL_ROOT, 'docs', 'theme', 'section-taxonomy.json');

const VALID_THEMES = ['new_default_theme', 'new_default_theme_b2b'];
const VALID_PURPOSES = [
  'brand_introduction', 'product_showcase', 'collection_navigation', 'conversion',
  'trust', 'education', 'comparison', 'social_proof', 'faq', 'newsletter', 'contact',
  'business_capability', 'certification', 'project_case', 'footer_navigation',
  'story', 'lifestyle', 'content',
];
const VALID_MODES = ['auto', 'download', 'manual', 'value'];
const VALID_FIDELITY = ['match', 'approximate', 'custom_required'];
const VALID_GOALS = ['1:1', 'approximate', 'style'];
const VALID_INTERACTIONS = [
  'carousel_drag', 'carousel_autoplay', 'header_collapse', 'scroll_reveal',
  'hover_effect', 'mega_menu', 'countdown', 'tab_switch', 'sticky',
];

function main() {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  const requireApproved = args.includes('--require-approved');
  if (!file) {
    console.log('用法: node scripts/theme/ree-blueprint-check.js <blueprint.json> [--require-approved]');
    process.exit(1);
  }
  let bp;
  try {
    bp = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    console.error(`❌ 蓝图 JSON 解析失败: ${e.message}`);
    process.exit(1);
  }

  const errors = [];
  const warnings = [];

  // 1. 基础结构
  if (!bp.meta || typeof bp.meta !== 'object') errors.push('meta 缺失');
  else {
    if (!bp.meta.source_url) errors.push('meta.source_url 缺失');
    if (!bp.meta.status) errors.push('meta.status 缺失');
    else if (!['draft', 'reviewed', 'approved'].includes(bp.meta.status)) errors.push(`meta.status 非法: ${bp.meta.status}`);
    if (!VALID_THEMES.includes(bp.meta.target_theme)) errors.push(`meta.target_theme 非法: ${bp.meta.target_theme}`);
    if (!bp.meta.fidelity_goal) errors.push(`meta.fidelity_goal 缺失（1:1/approximate/style，复刻目标等级必填）`);
    else if (!VALID_GOALS.includes(bp.meta.fidelity_goal)) errors.push(`meta.fidelity_goal 非法: ${bp.meta.fidelity_goal}`);
    if (requireApproved && bp.meta.status !== 'approved') errors.push(`生成门禁：status=${bp.meta.status}，必须 approved`);
  }
  if (!bp.pages || typeof bp.pages !== 'object') errors.push('pages 缺失');

  // 2. section 校验
  const taxonomy = JSON.parse(fs.readFileSync(TAXONOMY_FILE, 'utf8'));
  const knownTypes = new Set();
  for (const cat of Object.values(taxonomy.categories)) {
    for (const t of Object.keys(cat.sections)) knownTypes.add(t);
  }
  const seenIds = new Set();
  if (bp.pages) {
    for (const [pageKey, page] of Object.entries(bp.pages)) {
      if (!Array.isArray(page.sections)) {
        errors.push(`pages.${pageKey}.sections 应为数组`);
        continue;
      }
      page.sections.forEach((sec, i) => {
        const loc = `pages.${pageKey}.sections[${i}]`;
        if (!sec.id) errors.push(`${loc} 缺 id`);
        else if (seenIds.has(sec.id)) errors.push(`${loc} id 重复: ${sec.id}`);
        else seenIds.add(sec.id);
        if (!sec.type) errors.push(`${loc} 缺 type`);
        else if (sec.type !== '__new__' && !knownTypes.has(sec.type)) errors.push(`${loc} type 不存在于 section-taxonomy: ${sec.type}`);
        if (!sec.purpose) errors.push(`${loc} 缺 purpose`);
        else if (!VALID_PURPOSES.includes(sec.purpose)) errors.push(`${loc} purpose 非法: ${sec.purpose}`);
        if (!sec.source || !sec.source.selector) errors.push(`${loc} 缺 source.selector`);
        // 保真门禁：fidelity 必填；custom_required 必须走 __new__/custom-content
        if (!sec.fidelity) errors.push(`${loc} 缺 fidelity（match/approximate/custom_required）——蓝图评审必填项`);
        else if (!VALID_FIDELITY.includes(sec.fidelity)) errors.push(`${loc} fidelity 非法: ${sec.fidelity}`);
        else if (sec.fidelity === 'custom_required' && sec.type !== '__new__' && sec.type !== 'custom-content') {
          errors.push(`${loc} fidelity=custom_required 但 type=${sec.type}，必须声明 __new__ 或 custom-content 才能 1:1`);
        }
        // 视觉保真规格：1:1 契约核心，每个区块必填
        if (!sec.visual_spec || typeof sec.visual_spec !== 'object') {
          errors.push(`${loc} 缺 visual_spec（layout/acceptance 必填，见 ree-blueprint.md）`);
        } else {
          if (!sec.visual_spec.layout) errors.push(`${loc}.visual_spec 缺 layout（原站布局结构描述）`);
          if (!Array.isArray(sec.visual_spec.acceptance) || !sec.visual_spec.acceptance.length) errors.push(`${loc}.visual_spec 缺 acceptance（1:1 验收点清单）`);
          if (sec.fidelity === 'approximate' && !Array.isArray(sec.visual_spec.accepted_deviation)) warnings.push(`${loc} fidelity=approximate 建议填 visual_spec.accepted_deviation（可接受偏差清单，评审给用户看）`);
          if (sec.fidelity === 'approximate' && bp.meta.fidelity_goal === '1:1' && (!Array.isArray(sec.visual_spec.accepted_deviation) || !sec.visual_spec.accepted_deviation.length)) errors.push(`${loc} fidelity_goal=1:1 下 approximate 区块必须填 visual_spec.accepted_deviation 并经用户逐区块批准`);
        }
        if (sec.type === '__new__' && !sec.dev_spec) errors.push(`${loc} type=__new__ 必须提供 dev_spec（新卡片文件/描述，见 component-development.md）`);
        if (sec.visual_spec && sec.visual_spec.behavior && sec.interaction && !sec.interaction.length) warnings.push(`${loc} visual_spec.behavior 描述动效但 interaction 为空`);
        if (sec.interaction) {
          for (const it of sec.interaction) {
            if (!VALID_INTERACTIONS.includes(it)) errors.push(`${loc}.interaction 非法: ${it}`);
          }
        }
        if (sec.content_map) {
          for (const [field, m] of Object.entries(sec.content_map)) {
            if (!VALID_MODES.includes(m.mode)) errors.push(`${loc}.content_map.${field} mode 非法: ${m.mode}`);
            if (m.mode === 'manual' && !m.from) warnings.push(`${loc}.content_map.${field} 为 manual 且未填 from → 生成时跳过（不猜测）`);
            if (m.mode === 'value' && m.value === undefined) errors.push(`${loc}.content_map.${field} 为 value 但缺 value 字段`);
            if (m.mode === 'download' && !m.from) errors.push(`${loc}.content_map.${field} 为 download 但缺 from（必须指向源站具体图片选择器，禁止按图片清单顺序猜）`);
          }
        }
      });
    }
  }

  if (errors.length) {
    console.error(`❌ 蓝图校验失败（${errors.length} 个错误）：`);
    errors.forEach((e) => console.error('  ' + e));
    if (warnings.length) {
      console.warn(`\n⚠️ 警告（${warnings.length}）：`);
      warnings.forEach((w) => console.warn('  ' + w));
    }
    process.exit(1);
  }
  if (warnings.length) {
    console.warn(`✅ 蓝图结构通过，${warnings.length} 个警告：`);
    warnings.forEach((w) => console.warn('  ' + w));
  } else {
    console.log('✅ 蓝图校验通过');
  }
  console.log(`  status: ${bp.meta.status} | pages: ${Object.keys(bp.pages).length} | sections: ${seenIds.size}`);
}

main();
