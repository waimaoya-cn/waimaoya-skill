'use strict';
const { ensurePreviewReady } = require('./preview-url');
// 装修前仅确认当前店铺能领取凭证，不执行 cache-set，也不修改整页或局部缓存开关。
async function ensureRenderPreview(apiClient, options = {}, dependencies = {}) {
  // 新主题装修始终要求预览能力，不能因为店铺当前还是 Vue 就跳过新主题的验收准备。
  // 页面/商品内容提交则可检查当前已发布架构，避免给旧 Vue 商城增加无关的 Liquid 密钥要求。
  if (options.allowLegacyVue) {
    const api = apiClient || require('../base/api-client');
    const response = await api.request('GET', '/api/skill/base/init');
    const identity = response && response.data && response.data.shop_theme_identity;
    if (!response || response.code !== 200 || typeof identity !== 'string' || !identity) {
      throw new Error('无法确认当前商城模版，不能把接口错误当作旧 Vue 流程继续。');
    }
    // 只跳过已确认的两个系统 Vue 模版；未知或自定义模版仍由预览接口检查，不按名字猜测架构。
    if (['default_theme', 'platform_theme'].includes(identity)) {
      return { ok: true, changed: false, applicable: false, architecture: 'legacy_vue' };
    }
  }
  await (dependencies.ensurePreviewReady || ensurePreviewReady)();
  return { ok: true, changed: false, applicable: true };
}
// 保留已有调用方的输出接口；无配置变更，因此无需输出“已关闭缓存”等提示。
function printResult() {}
module.exports = { ensureRenderPreview, printResult };
if (require.main === module) ensureRenderPreview().catch(() => {
  console.error('预览凭证检查失败；请检查服务端配置。没有关闭店铺缓存。');
  process.exitCode = 2;
});
