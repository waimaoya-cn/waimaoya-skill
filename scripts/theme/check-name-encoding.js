/* eslint-disable */
/**
 * 装修卡片/子卡片名称编码检查（rules #87 ⑦ 扩展，v6.17）
 *
 * 扫描 home/header/footer/settings 中 name.text 与 lang_params.*，
 * 允许自然语言问句；连续 ASCII 替换问号或 Unicode 替换/非法字符视为编码损坏。
 *
 * 用法：
 *   node scripts/theme/check-name-encoding.js <theme_id>
 *
 * 退出码：0=通过 | 1=参数错误 | 2=存在乱码
 */
'use strict';
const fs = require('fs');
const path = require('path');
const tf = require('./theme-file');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function hasEncodingCorruption(text) {
  return /\?{2,}|[\uFFFD\uFFFE\uFFFF]/u.test(text);
}

function scanName(obj, pathStr, hits) {
  if (!obj || typeof obj !== 'object') return;
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'name' && v && typeof v === 'object') {
      if (typeof v.text === 'string' && hasEncodingCorruption(v.text)) hits.push(pathStr + '.name.text = ' + JSON.stringify(v.text));
      if (v.lang_params && typeof v.lang_params === 'object') {
        for (const [lk, lv] of Object.entries(v.lang_params)) {
          if (typeof lv === 'string' && hasEncodingCorruption(lv)) hits.push(pathStr + '.name.lang_params.' + lk + ' = ' + JSON.stringify(lv));
        }
      }
    }
    if (typeof v === 'object') scanName(v, pathStr + '.' + k, hits);
  }
}

async function main() {
  const themeId = (process.argv[2] || '').trim();
  if (!/^\d+$/.test(themeId)) {
    console.error('用法: node scripts/theme/check-name-encoding.js <theme_id>');
    process.exit(1);
  }
  const files = [['templates', 'home.json'], ['sections', 'header-group.json'], ['sections', 'footer-group.json'], ['config', 'settings_data.json'], ['templates', 'collection.json']];
  // v6.38：纳入全部 collection 布局文件（temp/site-builder/category-template-files.json 中记录的实际文件名）
  try {
    const rec = JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'category-template-files.json'), 'utf8'));
    for (const v of Object.values(rec)) if (typeof v === 'string' && v.endsWith('.json')) files.push(['templates', v]);
  } catch (_) {}
  const hits = [];
  for (const [dir, file] of files) {
    const obj = JSON.parse(await tf.read(Number(themeId), dir, file));
    scanName(obj, file, hits);
  }
  if (hits.length) {
    console.log('❌ 名称字段存在乱码（' + hits.length + ' 处）:');
    hits.forEach((h) => console.log('  ' + h));
    console.log('修复: 使用 UTF-8 文件修复受损名称；name.text 保持店铺默认语言，lang_params 保持对应语言键的文本。避免经过会改变编码的管道；保留合法问句，修复后重跑本检查。');
    process.exit(2);
  }
  console.log('✅ 名称字段编码检查通过（name.text/lang_params 无乱码）');
  process.exit(0);
}

module.exports = { hasEncodingCorruption, scanName };
if (require.main === module) main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
