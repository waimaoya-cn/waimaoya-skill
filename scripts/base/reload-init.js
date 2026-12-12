/**
 * 重新拉取 /api/skill/base/init 并覆盖 init-data.json
 *
 * 用法: node scripts/base/reload-init.js
 * 说明: v4 起复用 site-config.refreshInitData()（单一实现，TLS 默认校验），不再维护重复请求代码。
 */

const config = require('../base/site-config');

const siteConfig = config.getCurrentConfig();
if (!siteConfig || !siteConfig.url || !siteConfig.token) {
    console.log(JSON.stringify({ code: -1, message: '未配置站点信息，请先提交 URL 和 Access Token' }));
    process.exit(1);
}

(async () => {
    try {
        const r = await config.refreshInitData();
        if (r.ok) {
            console.log(JSON.stringify({
                success: true,
                domain: config.getDomain(),
                fields: Object.keys(r.data),
                message: 'init 数据已更新，包含字段: ' + Object.keys(r.data).join(', ')
            }));
        } else {
            console.log(JSON.stringify({ success: false, message: r.error }));
        }
    } catch (e) {
        console.log(JSON.stringify({ success: false, message: e.message }));
    }
})();
