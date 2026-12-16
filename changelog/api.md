# WaiMaoYa Skill 更新日志：API 与框架（api）

> v4.1/4.2/4.3：意图路由、参数校验、Token 优化、API 文档标准化。
> 说明：第一层 SKILL.md 不再承载更新日志（v6.39 三层结构，rules #103）；历史条目按模块拆分至此。

- **v4.10.10 (2026-09-03)**：对照开发者提供的 8 份订单/发票/召回邮件 API 文档更新。待处理列表新增 `recalled_at_begin` / `recalled_at_end`，统一成功下单时间与创建/支付时间的区别；同步订单详情、发票 Liquid 变量、邮件变量及 3 个 schema。纠正订单详情仅支持 `order_number` 和发货前检查 `data.can_fulfill` 的示例。修复 api-doc 查询被空 `params` 遮蔽 GET 参数的问题，并新增离线回归测试；不更改订单写接口与权限门禁。

- **v6.95 (2026-08-25)**：图片上传两种方式改造（新 API）——① `docs/base-images/upload.md` 更新为两种方式：本地图片=方式一（`image_base64encode`+`image_name`）、在线图片 URL=方式二（`img_url` 直传，服务器下载存储）；**铁律：URL 一律方式二，禁止先下载到本地再 base64 上传（慢）**；② `group_type` 枚举扩展为 8 项（新增 `blog_article`/`customer_upload`/`file_upload`）；③ 新增统一助手 `scripts/base/upload-image.js`（URL 自动方式二、本地自动方式一）；④ 5 个“下载后上传”脚本改方式二（import-shopify-csv / import-waimaoya-csv / review-csv-import / product-file-import / ree-generate），7 个本地上传脚本加约束注释；⑤ 同步 base-image.md / list.md / workflows/index.md / workflow-product-file-import.md / ree-architecture.md / execute.md / rules.md #108 / lessons.md；⑥ 重新打包。
- **v6.47 (2026-08-18)**：商品创建/更新 API 文档补字段长度——按数据库表结构（waimaoya_shop_product / product_image / product_video / product_options / product_variant / product_variant_image / product_image_merge）为 product-create.md / product-update.md 的 product/images/videos/options/variants/variants子项images/merge_images 7 张参数表新增「长度/上限」列（仅加长度、不改类型；varchar 标 ≤N 字符，TEXT/LONGTEXT 标无固定上限；未提供表结构的 tags/glasses/productattr_info 及非字符串字段保持现状）。

- **v4.3 (2026-08-10)**：全库 API 文档标准化与框架加固——补入 16 个插件模块（禁售/搜索/召回/自定义表单/安全徽标/货币弹窗/webhook/限时促销/日本结账/会员/保险/发票/在线聊天/FB/Google/微信登录）；所有 API 文档统一为标准格式（请求参数/返回示例/返回字段/注意/请求示例，字段反引号），文档内链接一律 `docs/模块/文件.md`；清理重复文档与编号叠加；schema 注释链接规范化；98 模块入口齐全。

- **v4.2 (2026-08-09)**：Token 优化——api-call 输出去掉 `_raw` 重复段；新增 `--capabilities` 功能总览（JSON）；SKILL.md 再次瘦身（按需加载原则显式化）。

- **v4.1 (2026-08-09)**：意图路由 / 参数校验 / 索引 / 工作流路由；schema 对齐官方 API 文档。
