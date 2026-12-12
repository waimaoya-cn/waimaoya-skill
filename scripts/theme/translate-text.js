/**
 * WaiMaoYa 模版装修 — 多语言翻译（统一版）
 * 
 * 用法:
 *   # 收集 + 输出（默认）
 *   node scripts/theme/translate-text.js <theme_id>
 *   node scripts/theme/translate-text.js <theme_id> --mode=smart    # 智能（跳过已译）
 *   node scripts/theme/translate-text.js <theme_id> --mode=force    # 强制
 * 
 *   # 收集 + 应用翻译（结果来自 temp/_translate_result.json）
 *   node scripts/theme/translate-text.js <theme_id> --apply
 * 
 * 流程:
 *   ① 运行本脚本 → 获取语言列表 + 文本 → 输出结构化数据
 *   ② AI Agent 翻译 temp/_translate_texts.json
 *   ③ 运行本脚本 --apply → 写入 home.json lang_params
 */

const api = require('../base/api-client');
const fileCache = require('../base/file-cache');
const path = require('path');
const fs = require('fs');
const { assertAiTranslationArtifact, assertTranslationValue } = require('../language/ai-translation-gate');

const LANG_NAMES = {
  'cn':'Simplified Chinese','zh':'Simplified Chinese','tw':'Traditional Chinese','hk':'Traditional Chinese',
  'en':'English','ja':'Japanese','ko':'Korean','fr':'French','de':'German','es':'Spanish',
  'it':'Italian','pt':'Portuguese','ru':'Russian','ar':'Arabic','th':'Thai','vi':'Vietnamese',
  'nl':'Dutch','pl':'Polish','tr':'Turkish','id':'Indonesian','ms':'Malay','hi':'Hindi',
};
function langName(code) { return LANG_NAMES[code] || code.toUpperCase(); }

// ════════════════════════════════════════════════════════════════
// 收集 home.json 中所有 language_input 字段（三层层级全覆盖）
// ════════════════════════════════════════════════════════════════
function collectFields(home) {
  const fields = [];

  // 判断是否为 language_input 对象（有 text 字符串，lang_params 可为空对象或不存在）
  function isLangInput(val) {
    if (!val || typeof val !== 'object') return false;
    if (typeof val.text !== 'string' || !val.text) return false;
    // lang_params 可能是 []、{}、undefined、null — 都是有效的（表示未翻译）
    const lp = val.lang_params;
    return lp === undefined || lp === null || typeof lp === 'object';
  }

  // 递归扫描对象中的所有 language_input 值（depth 防无限递归）
  function scanRecursive(obj, pathPrefix, depth) {
    if (!obj || typeof obj !== 'object' || depth <= 0) return;
    for (const [fk, fv] of Object.entries(obj)) {
      if (fk.startsWith('_')) continue;
      if (isLangInput(fv)) {
        fields.push({ path: `${pathPrefix}.${fk}`, text: fv.text, existing: fv.lang_params ? { ...fv.lang_params } : {} });
      } else if (fv && typeof fv === 'object' && !Array.isArray(fv)) {
        // 不是 language_input 但是对象 → 递归进入（如 name 对象）
        scanRecursive(fv, `${pathPrefix}.${fk}`, depth - 1);
      }
    }
  }

  // 🚨 三层层级：section → block → settings，name 在每层都是平级对象
  // name 对象本身不是 language_input，但包含 text+lang_params → 需递归进入
  for (const [sk, section] of Object.entries(home.sections || {})) {
    // Layer 1: section.name（递归扫描 name 对象内的 text）
    scanRecursive(section.name, `sections.${sk}.name`, 3);
    // Layer 1: section.settings
    scanRecursive(section.settings, `sections.${sk}.settings`, 3);
    // Layer 2: blocks
    if (section.blocks) {
      for (const [bk, block] of Object.entries(section.blocks)) {
        // Layer 2: block.name（递归扫描）
        scanRecursive(block.name, `sections.${sk}.blocks.${bk}.name`, 3);
        // Layer 2: block.settings
        scanRecursive(block.settings, `sections.${sk}.blocks.${bk}.settings`, 3);
      }
    }
  }
  return fields;
}

// ════════════════════════════════════════════════════════════════
// 应用翻译结果（按 path 匹配，而非索引）
// ════════════════════════════════════════════════════════════════
function applyTranslations(home, originalTexts, translations, targetLangs) {
  // 构建 path→index 映射（来自原始 _translate_texts.json）
  const pathToOrigIdx = new Map();
  originalTexts.forEach((t, i) => pathToOrigIdx.set(t.path, i));

  // 重新收集当前 home.json 的字段
  const currentFields = collectFields(home);

  let applied = 0;
  for (const field of currentFields) {
    // 找到原始索引（跳过 _fingerprint 等元数据键）
    const origIdx = pathToOrigIdx.get(field.path);
    if (origIdx === undefined) continue;
    const trans = translations[String(origIdx)] || {};
    if (!trans || Object.keys(trans).length === 0) continue;

    // Navigate using the path
    const parts = field.path.split('.');
    let target = home;
    for (const p of parts) {
      if (!target || typeof target !== 'object') { target = null; break; }
      target = target[p];
    }
    if (!target || !target.lang_params) continue;

    // 🚨 关键修复：lang_params 是数组 [] 时，设置 named property 会被 JSON.stringify 丢弃
    // 必须先转为对象 {}，再写入翻译值
    if (Array.isArray(target.lang_params)) {
      target.lang_params = {};
    }

    for (const lang of targetLangs) {
      if (trans[lang.code]) {
        target.lang_params[lang.code] = trans[lang.code];
      }
    }
    applied++;
  }
  return applied;
}


// ════════════════════════════════════════════════════════════════
// 验证翻译质量 — 检测懒翻译（复制原文/占位符），apply 后自动执行
// ════════════════════════════════════════════════════════════════
function verifyTranslationQuality(home) {
  const issues = [];
  const PLACEHOLDERS = ['（翻訳済み）','（übersetzt）','（tradotto）','（vertaald）','（traduit）','（已翻譯）','（مترجم）'];
  function scan(obj, path) {
    if (!obj || typeof obj !== 'object') return;
    for (const [k, v] of Object.entries(obj)) {
      if (k.startsWith('_')) continue;
      if (v && typeof v === 'object' && typeof v.text === 'string' && v.text && v.lang_params && typeof v.lang_params === 'object') {
        for (const [code, tVal] of Object.entries(v.lang_params)) {
          if (typeof tVal !== 'string' || !tVal) continue;
          // 检测：翻译值=原文=懒翻译（跳过全大写商务标签、短词、人名、邮箱地址）
          if (v.text.includes('@')) continue; // 邮箱地址不需要翻译
          const isName = /^[A-Z][a-z]+\s[A-Z]\.$/.test(v.text); // e.g. "Alyssa A."
          const isShortOrLabel = v.text.length <= 10 || v.text === v.text.toUpperCase() || isName;
          if (code !== 'en' && tVal === v.text && !isShortOrLabel) issues.push(`LazyCopy: ${path}.${k}.${code}="${tVal.slice(0,20)}"`);
          // 检测：占位符
          if (PLACEHOLDERS.some(p => tVal.includes(p))) issues.push(`Placeholder: ${path}.${k}.${code}`);
        }
      } else if (v && typeof v === 'object' && !Array.isArray(v)) {
        scan(v, `${path}.${k}`);
      }
    }
  }
  scan(home, '');
  return issues;
}

// ════════════════════════════════════════════════════════════════
async function main() {
  const args = process.argv.slice(2);
  const themeId = args[0];
  if (!themeId) {
    console.log('用法:');
    console.log('  node scripts/theme/translate-text.js <theme_id> [--mode=smart|force]');
    console.log('  node scripts/theme/translate-text.js <theme_id> --apply');
    process.exit(1);
  }

  const mode = (args.find(a => a.startsWith('--mode=')) || '--mode=smart').split('=')[1];
  const isApply = args.includes('--apply');

  // ── Apply mode ──
  if (isApply) {
    const textsFile = require('../base/runtime-context').tempPath('_translate_texts.json');
    const resultFile = require('../base/runtime-context').tempPath('_translate_result.json');
    if (!fs.existsSync(textsFile)) { console.error('❌ 找不到 ' + textsFile); process.exit(1); }
    if (!fs.existsSync(resultFile)) { console.error('❌ 找不到 ' + resultFile); process.exit(1); }

    const data = JSON.parse(fs.readFileSync(textsFile, 'utf8'));
    const results = JSON.parse(fs.readFileSync(resultFile, 'utf8'));
    assertAiTranslationArtifact(results, data.targetLangs || [], path.basename(resultFile));
    const invariants = results._translation_invariants || {};
    for (let i = 0; i < data.texts.length; i++) {
      const translated = results[String(i)] || results[i] || {};
      for (const lang of data.targetLangs || []) {
        assertTranslationValue(data.texts[i].text, translated[lang.code], `${i}.${lang.code}`, invariants);
      }
    }

    console.log(`=== 模版 ${themeId} 多语言翻译 — 应用 ===`);
    console.log(`  文本: ${data.count} | 语言: ${data.targetLangs.length}\n`);

    const hr = await fileCache.getFresh(themeId, 'templates', 'home.json');
    if (!hr || !hr.content) { console.error('❌ 读取失败'); process.exit(1); }

    const home = JSON.parse(hr.content);

    // 🚨 强制 100% 覆盖率检查
    const totalCollected = data.texts.length;
    const translatedIndices = Object.keys(results).map(Number).filter(n => {
      if (isNaN(n)) return false;  // 跳过 _fingerprint 等元数据字段
      const trans = results[String(n)] || results[n] || {};
      return Object.keys(trans).length > 0;
    });
    const missingIndices = [];
    for (let i = 0; i < totalCollected; i++) {
      if (!translatedIndices.includes(i)) missingIndices.push(i);
    }
    if (missingIndices.length > 0) {
      console.error(`\n🛑 翻译覆盖率不足，拒绝保存！`);
      console.error(`   已收集: ${totalCollected} 条 | 已翻译: ${translatedIndices.length} 条 | 缺失: ${missingIndices.length} 条`);
      console.error(`   缺失索引: ${missingIndices.join(', ')}`);
      missingIndices.forEach(i => console.error(`     [${i}] ${data.texts[i].text.slice(0,80)}`));
      process.exit(1);
    }
    console.log(`  ✅ 覆盖率检查通过: ${totalCollected}/${totalCollected}`);

    const applied = applyTranslations(home, data.texts, results, data.targetLangs);

    // 🚨 翻译质量检查 — 保存前验证
    const issues = verifyTranslationQuality(home);
    if (issues.length > 0) {
      console.error(`\n🛑 翻译质量问题 (${issues.length})，拒绝保存！`);
      console.error('   以下翻译不合格（复制原文/占位符），请修复后重新生成 _translate_result.json：');
      issues.forEach(i => console.error('     ' + i));
      process.exit(1);
    }

    const sr = await api.post('/api/skill/theme-liquid/save-file-content', {
      theme_id: themeId, dir_name: 'templates', file_name: 'home.json',
      file_content: JSON.stringify(home),
    });
    console.log(`  ✅ 应用: ${applied} | 💾 保存: ${sr.code === 200 ? '成功' : '失败'}`);
    console.log('  ✅ 翻译质量检查通过');
    return;
  }

  // ── Collect mode ──
  console.log(`=== 模版 ${themeId} 多语言翻译 — 收集 ===`);
  console.log(`模式: ${mode === 'smart' ? '智能（跳过已译）' : '强制（全部）'}\n`);

  // 1. Languages
  const lr = await api.post('/api/skill/base/get-shop-languages', {});
  if (lr.code !== 200) { console.error('❌ 获取语言失败'); process.exit(1); }
  const baseLang = lr.data.shop_base_language_code || 'en';
  const targetLangs = (lr.data.shop_language_list || []).filter(l => l.code !== baseLang);
  if (targetLangs.length === 0) { console.log('✅ 无需翻译（仅 base 语言）'); return; }
  console.log(`  Base: ${baseLang} → Target: ${targetLangs.map(l=>l.code).join(', ')}`);

  // 2. Read home.json
  const hr = await fileCache.getFresh(themeId, 'templates', 'home.json');
  if (!hr || !hr.content) { console.error('❌ 读取失败'); process.exit(1); }
  const home = JSON.parse(hr.content);

  // 3. Collect fields
  const allFields = collectFields(home);
  console.log(`  ${allFields.length} 个文本字段\n`);

  // Filter
  let fields;
  if (mode === 'force') {
    fields = allFields;
  } else {
    fields = allFields.filter(f => targetLangs.some(l => !f.existing[l.code]));
  }

  if (fields.length === 0) { console.log('✅ 所有文本已翻译'); return; }

  // 4. Output
  const outFile = require('../base/runtime-context').tempPath('_translate_texts.json');
  const output = {
    themeId, mode, baseLang,
    targetLangs: targetLangs.map(l => ({ code: l.code, name: langName(l.code) })),
    count: fields.length,
    texts: fields.map(f => ({ path: f.path, text: f.text })),
  };
  fs.writeFileSync(outFile, JSON.stringify(output, null, 2), 'utf8');

  console.log(`📋 ${outFile}`);
  console.log(`   ${fields.length} 段文本, ${targetLangs.length} 种语言\n`);

  // Print text summary
  console.log('📝 文本列表:');
  fields.forEach((f, i) => {
    const short = f.text.replace(/<[^>]+>/g, '').slice(0, 60);
    console.log(`  [${i}] ${short}${f.text.length > 60 ? '...' : ''}`);
    const existing = targetLangs.filter(l => f.existing[l.code]).map(l => l.code);
    const missing = targetLangs.filter(l => !f.existing[l.code]).map(l => l.code);
    if (existing.length) console.log(`      已译: ${existing.join(',')}`);
    if (missing.length) console.log(`      待译: ${missing.join(',')}`);
  });

  // 🚨 缓存失效检测：若 _translate_result.json 存在但文本已变更，清空旧缓存
  const resultFile = require('../base/runtime-context').tempPath('_translate_result.json');
  if (fs.existsSync(resultFile)) {
    const oldResult = JSON.parse(fs.readFileSync(resultFile, 'utf8'));
    const oldKeys = Object.keys(oldResult).map(Number).sort((a,b)=>a-b);
    const newTextFingerprint = fields.map(f => f.text.substring(0, 20)).join('|');
    const oldTextFingerprint = oldResult['_fingerprint'] || '';
    if (oldTextFingerprint !== newTextFingerprint) {
      console.log('⚠️  检测到文本内容已变更，清空旧翻译缓存');
      fs.writeFileSync(resultFile, JSON.stringify({
        _fingerprint: newTextFingerprint,
        _translation_provenance: null,
        _translation_invariants: {}
      }, null, 2), 'utf8');
    } else {
      const translated = oldKeys.length - (oldResult['_fingerprint'] ? 1 : 0);
      console.log(`📦 已有翻译缓存: ${translated}/${fields.length} 项 (${oldKeys.length > 0 ? '可复用' : '需全部翻译'})`);
    }
  }

  console.log(`\n⏸️  下一步: AI 翻译 → 保存 ${resultFile}`);
  console.log(`   格式: {"_translation_provenance":{"engine":"host_ai_model","model":"<当前模型>","generated_at":"<ISO时间>","target_languages":["cn","de"]},"_translation_invariants":{},"0":{"cn":"...","de":"..."},"1":{...}}`);
  console.log(`   然后: node scripts/theme/translate-text.js ${themeId} --apply`);
}

main().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
