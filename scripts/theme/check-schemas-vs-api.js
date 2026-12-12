/**
 * check-schemas-vs-api.js — 校验打包 schemas 与线上模版的可信性（file-tree develop_tree）
 *
 * 背景: skill 打包的 docs/theme/schemas/{identity}/*.json 是对系统原始 section.liquid 的总结。
 *       若用户对某 section 进行了二次开发（develop_tree 含该文件），打包 schemas 可能过期，
 *       此时必须走 API 获取真实文件。本工具判断哪些 section 可安全用本地 schemas、哪些需 API。
 *
 * 用法:
 *   node scripts/theme/check-schemas-vs-api.js <theme_id>
 *   # 输出:
 *   #   ✅ 可信 schemas（未二次开发）: 列表
 *   #   ⚠️ 需 API 获取（被二次开发）: 列表
 *   #   ❌ 无 schemas 覆盖（需 API）: 列表
 */

const path = require('path');
const fs = require('fs');
const fileCache = require('../base/file-cache');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');

async function main() {
  const themeId = process.argv[2];
  if (!themeId) {
    console.log('用法: node scripts/theme/check-schemas-vs-api.js <theme_id>');
    process.exit(1);
  }

  // 1. 获取 identity（B2C/B2B）
  const api = require('../base/api-client');
  const listR = await api.get('/api/skill/theme/get-shop-theme-list');
  const t = (listR.data || []).find(x => x.id === parseInt(themeId));
  const identity = t && t.identity;
  if (!identity || !['new_default_theme', 'new_default_theme_b2b'].includes(identity)) {
    console.log('❌ 模版 identity 未知或非新架构:', identity);
    process.exit(1);
  }
  console.log(`模版 ${themeId} → identity: ${identity}`);

  // 2. 获取文件树（一次 API，进程内缓存）
  const tree = await fileCache.fetchDevelopTree(themeId);
  const devTree = tree && tree.develop_tree;
  const finalTree = tree && tree.final_tree;
  const devSections = (devTree && devTree.sections) || [];
  const allSections = (finalTree && finalTree.sections) || [];
  console.log(`sections: ${allSections.length} 个（其中二次开发 ${devSections.length} 个）\n`);

  // 3. 逐 section 判断
  const trusted = [], needApi = [], noSchema = [];
  for (const sec of allSections) {
    const sectionType = sec.replace(/\.liquid$/, '');
    const schemaPath = path.join(SKILL_ROOT, 'docs', 'theme', 'schemas', identity, sectionType + '.json');
    if (!fs.existsSync(schemaPath)) {
      noSchema.push(sec);
      continue;
    }
    if (devSections.includes(sec)) {
      needApi.push(sec);
    } else {
      trusted.push(sec);
    }
  }

  console.log(`✅ 可信 schemas（未二次开发，可直接读本地）: ${trusted.length}`);
  if (trusted.length) console.log('   ' + trusted.slice(0, 15).join(', ') + (trusted.length > 15 ? ' …' : ''));
  console.log(`⚠️ 需 API 获取（被二次开发，schemas 可能过期）: ${needApi.length}`);
  if (needApi.length) console.log('   ' + needApi.join(', '));
  console.log(`❌ 无 schemas 覆盖（需 API）: ${noSchema.length}`);
  if (noSchema.length) console.log('   ' + noSchema.slice(0, 10).join(', ') + (noSchema.length > 10 ? ' …' : ''));

  // 4. 结论
  if (needApi.length === 0 && noSchema.length === 0) {
    console.log('\n✅ 结论: 全部 section 可用本地打包 schemas，零 API 读取（装修高效）');
  } else {
    console.log(`\n⚠️ 结论: ${needApi.length + noSchema.length} 个 section 需走 API（被二次开发或无 schemas），其余 ${trusted.length} 个可读本地`);
  }
}

main().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
