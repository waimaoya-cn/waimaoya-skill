/**
 * theme-status.js — 模版文件状态总览（低 Token，一次 file-tree）
 *
 * 用途: 装修/二次开发前先看"哪些文件被二次开发过"，据此决定读本地 schemas 还是 API。
 *      底层只用一次 get-file-tree（~237ms），不再逐文件 get-file-content 判断 is_system。
 *
 * 用法:
 *   node scripts/theme/theme-status.js <theme_id>
 *   # 输出:
 *   #   final_tree 各目录文件数（compact）
 *   #   develop_tree 二次开发文件清单（逐目录，含 checkout 隔离提示）
 *
 * 判断规则（语义澄清）:
 *   - is_system（官方定义）= true 系统模版文件（系统自带）；false = 用户在代码编辑器自己添加的文件。
 *     它不表示是否修改过，也不等于二次开发。判断"二次开发"以 develop_tree 为准。
 *   - develop_tree.sections 含某文件 → 该 section 已被开发模块二次开发，读 API（schemas 可能过期）
 *   - 否则 → 可用本地打包 schemas（L1）或磁盘快照（L3.5）
 *   - ⚠️ 范围说明（file-tree.md）：develop_tree 只包含二次开发（通过保存文件内容修改过）或新增的文件，
 *     且仅 Liquid 类开发文件，templates 目录不纳入。因此 home.json 等 templates/*.json 永不在 develop_tree 中，
 *     它们按运行态文件处理（ALWAYS_FRESH 走 API）；sections/snippets/assets 下的 .liquid 才用 develop_tree 判断。
 *   - checkout_tree 内文件 → 与订单结账直接相关，除非特殊需求否则不改
 */

const fileCache = require('../base/file-cache');

async function main() {
  const themeId = process.argv[2];
  if (!themeId) {
    console.log('用法: node scripts/theme/theme-status.js <theme_id>');
    process.exit(1);
  }

  const tree = await fileCache.fetchDevelopTree(themeId, { force: true });
  const finalTree = (tree && tree.final_tree) || {};
  const devTree = (tree && tree.develop_tree) || {};
  const checkoutTree = (tree && tree.checkout_tree) || {};

  const summary = {};
  let totalFinal = 0;
  let totalDev = 0;
  for (const [dir, files] of Object.entries(finalTree)) {
    totalFinal += (files || []).length;
  }
  for (const [dir, files] of Object.entries(devTree)) {
    totalDev += (files || []).length;
    summary[dir] = {
      count: (files || []).length,
      files: files || [],
    };
  }

  const out = {
    theme_id: themeId,
    final_total: totalFinal,
    dev_total: totalDev,
    developed: summary,
    checkout_note: `checkout_tree ${Object.values(checkoutTree).reduce((s, a) => s + (a || []).length, 0)} 个文件：与订单结账直接相关，除非特殊需求否则不要改动`,
  };
  console.log(JSON.stringify(out, null, 2));

  // 快速结论（便于 Agent 决策）
  if (totalDev === 0) {
    console.log('\n✅ 结论: develop_tree 为空 → 无开发模块二次开发文件，其余可优先用本地 schemas/磁盘快照');
  } else {
    const devSections = (devTree.sections || []).length;
    console.log(`\n⚠️ 结论: ${totalDev} 个文件进入开发模块二次开发（其中 sections ${devSections} 个）→ 这些文件必须走 API 实时读取；其余可用本地缓存`);
  }
  console.log('📌 注意: develop_tree 不含 templates 目录且仅 Liquid 类文件；home.json 等模板 JSON 属运行态文件，装修时始终走 API（file-cache ALWAYS_FRESH）。');
}

main().catch((e) => {
  console.error('FATAL:', e.message);
  process.exit(1);
});
