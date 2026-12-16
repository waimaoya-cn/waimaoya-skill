# 智能建站（Site Builder）— 功能入口（第二层）

> **执行契约**：先按[架构](./architecture.md)判断本次范围与步骤必要性，再按[编排契约](./orchestration.md)执行。build-tasks.json是唯一依赖表、task-state.json是唯一状态；阶段视图从任务派生。已完成结果默认复用，写入未知先核实，禁止以跳过门禁/清空状态解决失败。
> **三层定位**：本文件=智能建站功能入口（路由 + 功能级铁律摘要）；第三层=阶段文档 / rules.md / lessons.md 等细节。**执行前先读本文件路由表与 [rules.md](./rules.md)；每个阶段开始前按「§6 必读清单」执行（rules #102）**；同时执行前必读 [lessons.md](./lessons.md) 对应章节。

## 0. 铁律：全量商品处理（rules #105）

- **实际处理必须覆盖商城全部商品**：全站建设中商品加 tag、商品加入专辑、商品附加属性等已授权流程覆盖全部目标商品；局部修复只处理本轮明确目标，禁止只取前几百个（禁止默认截断基线；`--product-limit` 仅作显式降级，正式建站会被门禁拦截）。
- **报告真实商品总数**：向用户报告的商品数必须是接口 `product/list` 返回的 `total`（`site-data.json` 记录 `productTotal`），禁止用已采集数量冒充总数。
- **分析样本可随机抽检 200+ 个**（`collect-site-data.js --sample-size=N`，默认 200）：仅用于关键词/行业分析，不代表全量处理。
- **大数量提示**：商品总数 **>5000**（`LARGE_PRODUCT_THRESHOLD` 可配）时，必须提示用户“商品数量非常多，商品加 tag、商品加入专辑、商品附加属性等操作耗时较长”。
- **门禁强制**：`node scripts/builder/check-product-coverage.js` 对比接口最新 `total` 与 `site-data.json` 去重商品数，基线不完整 → 退出码 2 并提示重跑全量 `collect-site-data.js`；已接入 preflight 启动检查、阶段 2b/4 与发布门禁 `check-build-gates.js`。
- **持续导入**：商品仍在导入的店铺，以采集时点最新 `total` 为基线写入 plan.md；建站期间若继续导入，刷新完整基线并比较新增/变化ID和目标字段，只修受影响归类/属性/专辑方案，已正确结果不重复写入。

## 1. 功能与范围

- 一句话：用户一句话描述行业/方向 → 自动完成 站点数据收集 → 行业搜索 → 建站框架设计 → 专辑/页面/菜单搭建 → 模版装修 → SEO/GEO 与验收。
- 触发词：**智能建站 / 帮我建站 / 搭建 XX 商城 / site-builder**。
- 范围：B2C(10)/B2B(20) 两套模板；用当前会话店铺（save-config），不支持新建店铺；无关数据标记 ignored 不参与建站（v6.12）。

## 2. 执行模型与确认（详细 → [confirmation-stages](./confirmation-stages.md)）

- **业务二段式（详细展示要求）**：第一段提交可审阅的详细方案，第二段执行用户实际确认的范围；必读 [详细确认规范](./detailed-confirmation.md)，使用 [完整报告模板](../../../prompts/site-builder-confirm.md)。普通装修的精简确认卡不能替代整站报告。
- **精细确认（默认）**：定位/视觉/结构/内容/装修/预览/插件 7 个检查点；可按用户要求先选模板、后定风格。单项选择只确认该项，不代表整站批准。
- **全自动**：方案预览确认后自动执行；对话内回复「后续步骤自行计算即可，不需确认」（及等价表述）一键转全自动（rules #94）；**发布上线仍需用户明确说「发布」**（rules #6.2/#5）。
- **装修模式锁定（v6.40，rules #104）**：全自动模式下模版装修固定=默认模式（AI 基于示例模版适度替换文字/图片/配色与局部调整，禁止宽松自由重构/严格完全不动）；方案预览与阶段 5 均按此执行，用户显式要求宽松/严格时以用户为准并记录 plan.md。
- **装修技术两步**：仅在对应具体装修范围已获用户确认或明确自动执行授权后，AI 可内部完成生成 token → confirm，无需重复询问。token 不代表业务批准，不得跳过原缓存、API、QA 或发布门禁。
- **阶段 5 页面缓存门禁**：preflight只读；真正装修提交前运行ensure-render-preview并保留theme-new自身复查。预览检查不修改商城缓存设置，失败禁止写入；不是“查看步骤”就更改商城配置。
- **完整方案确认**：执行阶段 3 展示完整方案；“唯一确认点”仅指一次确认的全自动模式，不能覆盖精细确认或用户指定的分步决策（详见 [framework](./framework.md)）。
- **阶段编号对照（v6.42）**：执行阶段 0-6（含 1.5-1.8/2b）为本工作流与 `preflight --stage` 的权威编号；confirmation-stages 的 7 个确认阶段是检查点（确认5 模版装修↔执行5、确认4 内容规划↔执行3-4、其余按内容对应），以本表为准。

> **确认后持续执行**：缺手机号/Email/公司/政策等经营资料按 [缺资料续办](./delivery-resilience.md) 完成可做子集、回执记 completed_with_gaps，收尾集中补交；不能被旧 waiting_for_data 的依赖堵住。缺权限/可靠语言/未知写入/质量问题不伪装经营资料。
> **装修复用**：由 [公共装修总纲](../../theme/workflow.md) 承担模板装修，独立执行与嵌入建站共用真实参考生图、WebP、动态菜单/卡片、三端QA。建站显式传当前 --assets，单独装修不要求建站状态。

## 3. 功能级铁律摘要（完整规则 → [rules.md](./rules.md)）
- 完整功能级铁律（#72/#92/#97/#102/#103/#93 等）统一维护在 rules.md，本段不再重复，避免多源漂移。

## 4. 阶段路由表

| 阶段 | 入口文档 | 关键脚本/门禁 |
|------|---------|--------------|
| 0 店铺类型识别与分流（云存储前置提示见 data-collection，--stage=0） | [data-collection](./data-collection.md) | collect-site-data.js |
| 0.5 范围选择/任务初始化/商品门禁（--stage=0） | [confirmation-stages](./confirmation-stages.md) | workflow-runner.js --init、site-builder-preflight.js |
| 1 初始数据整理（--stage=1） | [data-collection](./data-collection.md) | collect-site-data.js |
| 1.5-1.8 域名发现/采集计划/深度采集（--stage=2） | [domain-collection](./domain-collection.md) | site-probe.js、collect-site-images.js、check-research-ready.js |
| 2 行业网站搜索（--stage=2） | [research](./research.md) | generate-research-ia.js |
| 3 框架设计 → 详细方案预览（--stage=3） | [framework](./framework.md) + [详细确认规范](./detailed-confirmation.md) + [style-collection](./style-collection.md) | merge-menus.js、seo-plan.js |
| 2b/4 属性数据 + 建站数据执行（--stage=2b / --stage=4） | [execute](./execute.md) + [attribute-filter](./attribute-filter.md) | build-attribute-master / verify-master-values / merge-attribute-masters / build-tag-plan / apply-product-attributes --scope=data / check-stage-data / check-translations |
| 5 模版装修（--stage=5） | [decorate](./decorate.md)（+ docs/theme/rules.md） | theme-new、模板与菜单绑定、过滤、verify-theme、apply-image-spec、qa-rendered-visual；全自动→默认模式（rules #104） |
| 6 验收与上线（--stage=6） | [acceptance](./acceptance.md) | validate-links.js、check-content-strategy.js、selfcheck.js |
| SEO/GEO 贯穿（--stage=4/6） | [seo-geo](./seo-geo.md) + [geo-llms](./geo-llms.md) | seo-plan.js、generate-llms-txt.js |

> **llms.txt 全局协议**：任何方式都先读取线上现有全文，`generate-llms-txt.js` 默认保留并合并固定 10 组 identifier + `GEO` + endpoint；当前宿主 AI 按 `docs/llms.md` 宽松核验，只有直接违反商城事实或完全无关内容才可删除并留证。通过 `llms-content-policy.js` 后才用 `addons-customfile/create|update`（type=1）写入，前台 `/llms.txt` 验证 200。public_url 仅来自 `get-site-base-url`，禁止写死；禁止堆砌各实体单独 URL。

> 阶段路由参考 `node scripts/builder/site-builder-preflight.js --stage=<n>`；checks是专题脚本索引，不是无条件全部重跑的命令列表。实际任务与不适用项以build-tasks.json、构建范围和task-state为准。

> 🚨 **采集前置门禁**：1.5 → 1.7 → 1.8 构成采集链路，必须在阶段 3 framework 之前完成（研究先行 #97）；1.8 一次性产出文字分类 + 图片 + 案例库，同一批站点不重复普通采集。

## 5. 子模块导航

- 自定义页面专题：[custom-pages](./custom-pages.md) → [买家问题与首页](./buyer-questions.md) / [GMC 资料](./gmc-readiness.md) / [页面计划契约](./page-plan-contract.md)。阶段 3 做业务适用与问题分配，阶段 4 分页草稿，阶段 5 做主题一致的多布局/参考商品生图/内链与逐页 QA，阶段 6 通过 check-page-plan.js --phase=final；缺资料明确保留待办并续办。
- 自定义页面 GEO/语言硬门禁：[GEO 结构与真人采购语言](./human-centered-geo-writing.md)。问题池只作内部覆盖研究，页面先固定真人 `reader_goal` / `voice_brief` / `content_flow`；阶段 4 按采购路径写作并反向核对问题，阶段 6 逐页真人走读。

- 内容规范：[content-language.md](./content-language.md)（店铺默认语言、全字段检查）· [visual-pages.md](./visual-pages.md)（菜单落地页图文与模板适配）· custom-pages.md · blog-content.md · content-strategy.md（B2C/B2B）· geo-llms.md
- 属性体系：attribute-filter.md · image-spec.md · product-optimization.md
- 装修：decorate.md（+ docs/theme/rules.md #85/#87/#89/#90/#98/#101）
- 验收：acceptance.md · validate-links.js
- 架构/编排：architecture.md · orchestration.md（workflow-runner.js）· data-layering.md · security.md
- 教训库：lessons.md（**执行前必读**，按阶段组织）

## 6. 阶段执行前必读清单（rules #102）

每个阶段开始前按顺序完成，未完成禁止执行：
1. 读本文件 §4 路由表，确认当前阶段入口文档；
2. 读该阶段入口文档（如 execute.md / decorate.md）；
3. 读 rules.md 对应阶段规则节；
4. 读 lessons.md 对应阶段章节；
5. 运行 `node scripts/builder/site-builder-preflight.js --stage=<键>`（输出 entry/rules/lessons/keypoints/checks 阶段路由参考），按 keypoints 读取适用专题，并确认本轮任务实际门禁通过；未读输出中的必读段落禁止动手，执行摘要须引用该输出；局部任务只读适用专题，不重复整套整站方案。

## 7. 产物与临时文件

- 中间数据统一写入 `temp/site-builder/`（site-data.json / plan.md / collected/ / cases/ / tag-plan.json / llms.txt / build-version.json 等），版本与缓存分层见 [architecture](./architecture.md) / [data-layering](./data-layering.md)。
- 默认续跑、保留不可变检查点与工作稿；新任务经明确授权后归档旧工作区，不自动删除。清理/版本详见[data-layering](./data-layering.md)。

> 阶段顺序与数据/主题门禁边界见 [阶段依赖](./stage-dependencies.md)：0 → 1 → 2 → 3（方案确认）→ 2b（属性数据）→ 4（数据对象）→ 5（新主题与呈现）→ 6（全量验收）。阶段4通过不等于发布就绪。

流程质疑与修复记录：[workflow-audit](./workflow-audit.md)。
