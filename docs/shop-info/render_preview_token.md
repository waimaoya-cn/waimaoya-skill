# 当前店铺短期渲染预览凭证

`POST /api/skill/base/get-render-preview-token`，无请求参数；沿用当前会话的 `skill-access-token`。不接受 shop_id，不更换店铺绑定。

```bash
node scripts/proxy/api-doc.js --module=shop-info
node scripts/proxy/api-doc.js --api=shop-info/render_preview_token
node scripts/theme/ensure-render-preview.js
node scripts/theme/preview-url.js --path=/ --theme-id=<真实模版ID>
```

公共脚本通过统一 api-client 调用上述接口。需要单独检查接口时，可用 `api-call.js POST /api/skill/base/get-render-preview-token`；返回含临时凭证，不复制进报告。

成功为 `code=200`，data 字段：

| 字段 | 类型 | 含义 |
|---|---|---|
| shop_id | int | 已鉴权的当前店铺 |
| public_url | string | 当前店铺 HTTPS 前台地址，不硬编码域名 |
| parameter_name | string | 预览参数名 |
| parameter_value | string | 4 小时有效的签名凭证，只供当前店铺/域名渲染预览 |
| server_time | int | 服务器 Unix 时间戳，秒 |
| expires_at | int | 到期 Unix 时间戳，秒 |
| expires_in | int | 14400 秒 |
| refresh_after | int | 13800 秒；领取后的刷新阈值 |

错误：沿用系统 code/message；无效 Skill Token 走现有鉴权错误。`RENDER_PREVIEW_NOT_CONFIGURED` 表示部署未完成预览密钥初始化：请部署人员在 WaiMaoYa 项目根目录运行 `php yii render-preview/init`，或进入项目 `task/shell` 目录运行 `sh initRenderPreview.sh`；此步骤只需手动执行一次，不加入 cron。`RENDER_PREVIEW_REQUIRES_HTTPS_SHOP` 表示店铺地址未正确配置 HTTPS。GET 请求不允许；任何错误都不能退回自动关闭缓存。

该凭证只绕过新架构模版渲染缓存，不授予草稿权限，不绕过免费套餐体验入口、停用/到期限制，不刷新公共缓存，不修改数据库。不依赖 SaaS 文件夹。

浏览器检查、过期重试、CF 随机 key 和静态资源边界见 [渲染预览流程](../theme/page-cache-gate.md)。

指定模版必须存在且属于当前店铺；参数不合法或模版不匹配时返回 `invalid_theme`，不得用默认模版替代验收。凭证配置损坏或不可读也返回配置错误，初始化命令不会覆盖既有密钥。
