# 业务流程路由（Workflow Index）

> 收到用户业务意图时，先查本表定位流程文档，再按文档步骤链执行；不要只调用单个 API 就结束。
> 查询工具：`node scripts/proxy/api-doc.js --intent=<意图>` 可快速定位模块/API。

## 核心业务流程

| 业务场景 | 步骤链 | 入口文档 |
|---------|--------|---------|
| 创建商品 | 商品数据判断 → 直接 HTML 描述（默认）→ 商品创建 → SKU/变体 → 库存 → 图片 → SEO → 发布；仅用户明确指定时进入商品描述装修 | [商品管理](../products.md) · [商品DIY（显式例外）](../products/workflow-product-diy.md) · [商品文件导入](../products/workflow-product-file-import.md) |
| 批量创建/更新专辑 | Phase1 汇总确认 → Phase2 batch-collection 执行 → Phase3 刷新缓存 | [专辑批量](../collections/workflow-collection-batch.md) |
| 菜单构建 | 菜单树创建/更新 → 子项 URL 选择 → 多语言 | [菜单构建](../menu/workflow-build.md) · [菜单修补](../menu/workflow-patch.md) |
| 主题装修 | 两段式确认 → theme-new → 填文/生图/翻译 → verify → 刷新缓存 | [主题装修](../theme.md) · [图片处理](../theme/workflow-img.md) · [流程](../theme/workflow.md) |
| 创建自定义页面 | 直接生成语义化 HTML（默认）→ `description_json_status=2` → 提交页面；仅用户明确指定时进入页面装修 | [页面管理](../page.md) · [页面装修（显式例外）](../page/workflow-page-diy.md) |
| 商品/专辑/页面/博客翻译 | 统计范围 → 确认 → 分片翻译 → 并发保存 → 刷新缓存 | [多语言](../language.md) 下 5 个 workflow |
| 邮件模版批量翻译 | collect → extract → translate → apply → validate → save | [邮件翻译](../notice/workflow-translate.md) |
| 物流批量设置 | 物流方案 → 多区域 Zone 冲突检查 → 创建 → 运费规则 | [物流设置](../shipping/workflow-setup.md) |
| 订单发货 | 查询待发货 → 发货 → 填物流单号 → 验证 | [订单发货](../order/workflow-ship.md) |
| 网站数据初始化 | 基础信息 → 邮件 → 多语言 → 多货币 → B2B → SEO | [数据初始化](../workflow-shop-data-settings.md) |
| 多货币配置 | 获取配置 → 全量货币池 → 实时汇率 → 保存 | [货币流程](../system-settings/workflow-currency.md) |
| CSV 导入商品 | 格式检测 → 确认 → 模板快速通道执行（并发/重试/失败归档） | [商品文件导入](../products/workflow-product-file-import.md) |
| 商品文件导入 | 文件+文字指令 → 分层审查 → 确认 → 分批创建 → 报告/失败重导 | [商品文件导入](../products/workflow-product-file-import.md) |
| 智能建站 | 店铺类型识别 → 数据收集 → 行业搜索 → 框架设计/方案预览 → 专辑/页面/菜单搭建 → 装修 → SEO/校验 | [智能建站](./site-builder/index.md) |
| GEO优化 | GEO 前置开启 → 二段式确认 → 数据准备/快照 → 类别级调研（B2C/B2B 分流）→ 商品 GEO 并发生成保存 → 调用 商品优化工作流 → 其余实体 GEO → 验收/回滚 | [GEO工作流](./geo/index.md)（支持 --scope=full\|incremental\|repair） |
| 商品优化（基于GEO） | 商品 GEO 覆盖校验 → 独立确认（optimize-confirm）→ AI 生成标题/描述/Meta → 门禁+AI评分 → apply → verify-optimize | [商品优化工作流](./geo/optimize-workflow.md) |


## 确认门禁（按功能入口路由）

| 触发词 | 入口 | 阻断点 |
|-------|------|--------|
| 装修 / 模版 / 主题 / home / decorate | docs/theme.md | 三段式确认（0 能力检查 → 1 收集 → 2 确认单），等「确认/继续/执行」 |
| 二次开发 / 开发 / 改代码 / 新卡片 / 改结构 / 加功能 / 自定义模版 | docs/theme/dev.md | 修改前快照 + 小步修改 + 校验回读；JS/CSS 用 file-content-save 建 assets 文件（rules F.35） |
| 复刻网站 / 克隆 / 1:1 复刻 / reverse engineering | docs/theme/workflow-ree.md | 先输出蓝图（含每区块 fidelity 判定）供用户评审 → approved 后生成 |
| 批量专辑 / collection | docs/collections/workflow-collection-batch.md | Phase 1 汇总表，等确认 |
| 翻译 / translate | docs/language/ | 统计范围与模式，先确认 |
| 导入商品 / 文件导入 / 表格导入商品 / Excel导入 / CSV导入 / 上传商品 / 文件夹导商品 | docs/products/workflow-product-file-import.md | 二段式确认（审查报告 + 完整映射表 + 确认点清单 + 抽样声明） |
| 页面内容装修 | docs/diy-layout.md 或 theme.md §5.7 | 输出确认卡片，等确认 |
| GEO优化 / GEO数据 / 生成GEO / 全站GEO / 商品GEO / GEO生成 | [GEO工作流](./geo/index.md) | 二段式确认单必展示；标题/描述/Meta 三部分各自 5 级配置（默认 5）；handle 默认同步（sync） |
| 商品优化 / 基于GEO优化商品 / 商品GEO优化 / 优化商品标题描述 | [商品优化工作流](./geo/optimize-workflow.md) | 独立确认单（optimize-confirm.json，user_confirmed=true；缺 GEO 商品跳过并提示） |
| 智能建站 / 帮我建站 / 搭建XX商城 / site-builder | docs/workflows/site-builder/index.md | 方案预览 → 用户明确确认范围 → 范围内执行；复用已确认的装修方案，不重复询问。缺失业务资料登记待补并继续独立步骤；授权缺失、结果未知和发布不得由 AI 自行确认，扩展范围需重新确认 |

> 只有亲口「确认/继续/执行」才算确认；隐含表态不算。完整自检清单见 docs/rules.md。

## 商品创建完整流程（示例）

> 创建商品不是单个 API：按以下顺序组装，缺一不可。

1. **店铺类型判断**：`preflight-check` / `base/init` 获取 `shop_type`（10=B2C / 20=B2B）→ 确定 `theme_identity`
2. **上传图片**：`POST /api/skill/base-image/upload` → 得到 `path`（本地图→方式一 base64；**在线 URL 图→方式二 `img_url` 直传，禁止先下载后上传**）
3. **创建商品**：`POST /api/skill/product/create`（body_root: product/images/variants/options/tags/collection_ids…）
4. **SKU/变体**：`variants[]`（option1/2/3、price、qty、weight、sku、image）
5. **库存设置**：`POST /api/skill/product/update-stock-qty`（`product_id` + `variant_stocks[]`）
6. **发布/状态**：`POST /api/skill/product/update-status`
7. **刷新缓存**：`GET /api/skill/base/reflush-shop-cache`

> 参数一律以 `node scripts/proxy/api-doc.js --api=products/create` 查询为准，调用前可加 `--validate` 做必填/类型检查。
