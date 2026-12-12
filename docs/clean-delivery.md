# 清洁交付与协议兼容

## 本地文件和服务端协议分开处理

本包统一使用 WaiMaoYa 品牌。文档里的 ID、联系人、邮箱和业务记录均为示例，不是当前绑定店铺的数据；示例联系方式不能自动写入真实订单或客户资料。

普通回复使用业务名称和字段摘要，不直接粘贴服务端 JSON、内部存储标识和自由文本错误。显式原始 API 调试保留协议结构，可能包含服务端原始标识；不得为了改变展示名称而改写这些数据。

搜索表名称必须使用列表接口返回的 `name` 字段，调用方不得自行拼接名称。`COLLECTION_NAME_FROM_LIST` 只是文档占位符。Bucket、Endpoint、Token、请求路径和返回值都按真实服务端协议使用，不能用示例替换。

## 打包主题字段

主题 JSON 中的 `__THEME_*__` 为中性协议占位符。读取打包 Schema 时使用 `scripts/base/runtime-protocol.js` 的 `readRuntimeJson()`；不要直接拿文件里的占位字段名与线上字段比较。

Schema 文件名也可能使用本地别名。按服务端 section type 查找文件时使用 `schemaFileStem()`，遍历文件生成运行时映射时使用 `runtimeSchemaStem()`，不要把本地别名作为新的服务端 section type。

`sample-store.js` 在外部运行目录中还原样例的主题字段。`api-client.js` 在发送之前通过 `delivery-payload.js` 还原中性占位符；成功响应和服务端真实值不做品牌替换。所有 API 仍保留 V6 的注册、参数、内容模式、翻译、安全确认和网络门禁。

开发主题代码时，占位符必须通过已有 API 客户端提交后才能在服务端执行；不要把包含未还原占位符的代码直接复制到浏览器控制台或绕过客户端上传。

## 样例资源

`__SITE_ATTACHMENT_BASE__/原始路径` 在提交前优先通过 `GET /api/skill/base/get-site-base-url` 的 `attachment_url` 解析；不可用时使用当前站点初始化数据的 `base_image_url`。不能获取有效地址时停止上传。

该机制保留路径、文件名和查询参数，不迁移旧文件、不指向一个没有文件的新 CDN。当前站点返回的完整资源 URL 不重复拼接。修改站点 CDN 后，还需要确保目标存储上实际存在对应文件。

模板批量应用在第一个模板文件写入前解析整批资源。图片校验按当前附件域名和样例路径判断，不依赖写死的历史 CDN。

## 预览与旧配置

`preview-url.js` 仅在内存中恢复服务端所需的签名参数和 HTML 标记，继续校验真实浏览器的 active 状态、随机 key、过期时间和绑定。预览凭证不得进入长期报告；不得以关闭商城缓存替代预览验收。

公开配置变量统一使用 `WAI_MAO_YA_*`。`legacy-compat.js` 兼容旧环境变量，旧持久目录可以按既有规则读取；新安装默认使用 WaiMaoYa 数据目录，仍不允许跨会话继承默认店铺。

## 重新生成与验证

知识库生成器通过 `public-content.js` 清理输出；主题 Schema 导出器通过 `externalizeRuntimeValues()` 外置协议字段。已维护的系统介绍不会被旧源文档覆盖。生成后仍需重新扫描，不能认为任意外部输入都自动安全。

```text
npm run check
npm test
node scripts/proxy/api-doc.js --capabilities
node scripts/proxy/waimaoya-doc-search.js --list
```

本地自检和离线模拟不等于真实店铺端到端验收。需要当前可测试站点、凭据和明确的操作范围才能执行线上验证。
