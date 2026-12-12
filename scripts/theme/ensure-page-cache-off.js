'use strict';
// 旧脚本兼容入口：保留函数名供历史调用方使用，实际只领取凭证，不再改变缓存配置。
const { ensurePreviewReady } = require('./preview-url');
async function ensurePageCacheOff() { await ensurePreviewReady(); return { ok: true, changed: false, userNoticeMarkdown: '' }; }
function printResult() {}
module.exports = { ensurePageCacheOff, printResult };
if (require.main === module) ensurePageCacheOff().catch(() => { console.error('预览凭证检查失败；未更改缓存设置。'); process.exitCode = 2; });
