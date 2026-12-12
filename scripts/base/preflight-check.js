require('./legacy-compat').importLegacyEnvironment();
/**
 * 前置检查 — 启动前验证站点配置 + AI 生图配置
 *
 * 用法: node scripts/base/preflight-check.js
 *
 * 输出 JSON（code 200=通过，code 400=未通过）:
 * {
 *   code: 200|400,
 *   store: { configured: true, domain: "...", message: "..." },
 *   imageAI: { configured: true, provider: "...", message: "..." },
 *   message: "..."  // 通过为 "ok"，未通过为汇总提示文字
 * }
 */

const fs = require('fs');
const path = require('path');
const config = require('./site-config');

// ── 1. 站点 URL + Token ──
const domain = config.getDomain();
const storeConfigured = config.isConfigured();
let storeMsg = '';
let initRefreshed = false;

if (!storeConfigured) {
  storeMsg = '❌ 未配置店铺地址和 Token。请提供：\n   ① 店铺 URL（如 https://your-store.example/manager）\n   ② Skill API Token（WaiMaoYa 商家端后台 → AI 获取）';
} else {
  const cfg = config.getCurrentConfig();
  storeMsg = `✅ 已连接: ${cfg.url}（凭据已安全加载，不回显 Token）`;
  // 检查 init 数据是否过期
  if (!config.hasInitData() || !config.isCurrentInitDataFresh()) {
    storeMsg += '\n   🔄 店铺信息缓存缺失或已过期，自动刷新中...';
    // 同步输出→异步 refresh 在 main() 中处理
  }
}

// ── 2. AI 生图配置（所有 Provider 平等，使用用户已选择的 Provider）──
const SKILL_ROOT = path.resolve(__dirname, '..', '..');

let aiConfigured = false;
let aiMsg = '';
let aiProvider = '';
let aiCheckCode = '';

try {
  const imageClient = require(path.join(SKILL_ROOT, 'scripts', 'image-gen', 'image-client'));
  const ready = imageClient.checkConfigReady();
  aiCheckCode = ready.code || '';
  aiProvider = ready.config?.provider || '';
  aiConfigured = !!ready.ok;
  if (ready.ok) {
    aiMsg = ready.config.native
      ? '✅ 宿主模型支持原生生图（无需外部 AI API Key）'
      : '✅ 已配置: ' + ready.config.model + '（Provider: ' + aiProvider + '）';
  } else {
    aiMsg = '❌ ' + (ready.reason || 'AI 生图未配置');
    if (!aiProvider || aiMsg.includes('未选择')) {
      aiMsg += '\\n   请先选择 Provider：node scripts/image-gen/config.js use <provider>';
    }
  }
} catch (e) {
  aiMsg = `❌ AI 生图检测失败: ${e.message}`;
}

// ── 汇总 ──
// ── 汇总 ──
// v4.6: AI 生图为可选配置，不再阻断执行。仅店铺配置为必要条件。
const allPassed = storeConfigured;
const aiUnsupported = !aiConfigured && (aiCheckCode === 'TEXT_TO_IMAGE_UNSUPPORTED' || aiMsg.includes('不支持文字生图'));
const summary = allPassed
  ? (aiConfigured
      ? (aiProvider === 'native-model' ? '🎉 前置检查通过（店铺已配置，宿主原生生图可用）。' : '🎉 前置检查通过（店铺已配置，AI 生图已配置）。')
      : (aiUnsupported
          ? '✅ 前置检查通过，但当前环境不支持文字生图。'
          : '✅ 前置检查通过。提示：尚未选择 AI 生图 Provider，请先运行 node scripts/image-gen/config.js use <provider>。'))
  : '⚠️ 前置检查未通过：店铺未配置。';
const result = {
  code: allPassed ? 200 : 400,
  store: { configured: storeConfigured, domain: domain || null, message: storeMsg },
  imageAI: { configured: aiConfigured, provider: aiProvider, message: aiMsg },
  message: summary,
};

const sessionContext = config.getSessionContext();
result.runtime = {
  session: sessionContext.id,
  source: sessionContext.source,
  isolated: sessionContext.explicit,
};
if (!sessionContext.explicit) {
  result.runtime.warning = '当前 Agent 未提供会话标识，多个并发任务可能共享 default；写操作前请设置 WAI_MAO_YA_SESSION。';
}

// ── 自动刷新过期 init 数据 ──
(async () => {
  if (storeConfigured && (!config.hasInitData() || !config.isCurrentInitDataFresh())) {
    try {
      const r = await config.refreshInitData();
      if (r.ok) {
        result.store.message = result.store.message.replace(/\n.*自动刷新.*/, '');
        result.store.message += `\n   ✅ 店铺信息已自动刷新（字段: ${Object.keys(r.data).length} 个）`;
      } else {
        result.store.message += `\n   ⚠️ 刷新失败: ${r.error}`;
      }
    } catch (e) {
      result.store.message += `\n   ⚠️ 刷新失败: ${e.message}`;
    }
  }
  console.log(JSON.stringify(result, null, 2));
})();
