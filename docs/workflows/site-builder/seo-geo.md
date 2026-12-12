# SEO / GEO 优化指南（贯穿智能建站）

> 本指南是智能建站各阶段的**贯穿优化要求**：从关键词、内容、结构、技术、AI 可理解性五个层面，让站点在不投广告的情况下获得搜索引擎流量，并提升被 AI 搜索引擎/大模型推荐与引用的概率。
> 配套脚本：`node scripts/builder/seo-plan.js`（生成长尾关键词 + 页面级 SEO 方案 + 差异化检查，输出 `temp/site-builder/seo-plan.json`）。

## 一、SEO 核心原则

### 1. 长尾关键词部署与实用性分析

- **部署**：在首页/专辑/自定义页面/商品描述中自然部署行业长尾关键词（如“portable power station for camping”而非仅“power station”）。
- **来源**：行业搜索（research.md）+ 商品标题/属性组合（seo-plan.js 生成）+ 用户行业描述。
- **实用性分析**：每组长尾词评估：搜索意图（信息/对比/购买）、与页面主题相关性、竞争难度（长度越长通常越易排名）、转化价值（B2B 侧重“wholesale/supplier/factory”，B2C 侧重“best/for camping/cheap”）。
> 注：长尾词“实用性分析”为**启发式规则**（基于意图/相关性/竞争难度/转化价值），无第三方搜索量数据接入；部署后通过 sitemap + 持续监测校验。
- **落点**：专辑 meta_title/meta_description、自定义页面 meta 三件套、首页 siteseo。

### 2. 页面相关性

- 页面标题（meta_title）与页面内容强相关；菜单名称与落地页标题相关。
- 专辑页：meta 与专辑内商品描述一致；自定义页面：正文覆盖标题承诺的问题。
- 🚨 铁律 D.6：SEO 三要素（title/description/keywords）**禁止追加网站名称**（site_name 可能与 SEO 语言不一致），只描述业务内容。

### 3. 页面差异化

- 不同页面（尤其同行业多个专辑/多个内页）的标题、描述、正文**不得高度相似**。
- 每个专辑聚焦一个细分主题（品类/场景/价格带），用不同长尾词区分。
- 运行 seo-plan.js 后按 `similar` 标记调整标题与描述。

### 4. 网站业务数据部署

- 将网站业务数据（商品、规格、价格、卖点、服务、工厂/公司实力、案例）合理分布到各页面：商品详情承载商品数据，专辑承载品类数据，自定义页面承载公司/服务/行业数据。
- 避免业务数据堆在首页：首页只放核心定位与入口，详情落到对应内页。

## 二、GEO 优化框架（12 维度）

### 1. 网站实体（Entity）

- 网站是什么、服务谁、核心优势：在首页 hero 与“关于我们”明确陈述；品牌名、标语、主营品类在首页/页脚/关于页统一。
- 页面间实体关系：专辑归属品类、商品归属专辑、页面归属站点——通过菜单与面包屑清晰表达。

### 2. 内容语义优化

- 从“堆关键词”升级为“主题化内容”：每个页面回答一个主题的完整问题链。
- 覆盖行业语义：在正文使用行业术语、场景、参数、认证等上下文信息，增强专业深度。
- 消除低质量重复内容：同文案不跨页复用（见差异化）。

### 3. 用户搜索意图优化

- 覆盖五类意图：信息型（“what is…”）、对比型（“A vs B”）、选择型（“best … for…”）、方案型（“how to…”）、购买型（“buy/price”）。
- 每个专辑/内页对应一类主导意图；FAQ 覆盖问题型意图。

### 4. 内容结构优化

- 采用“问题 → 直接答案 → 详细解释 → 案例/数据 → 相关内容”结构，便于 AI 摘取答案。
- 标题层级（H1/H2/H3）清晰；每页一个 H1。

### 5. 结构化数据（Schema）

- 目标：Organization（关于页）、Product（商品详情）、FAQ（FAQ 页/FAQ 内容）、Article（博客）、Breadcrumb（面包屑）。
- WaiMaoYa 落地：优先使用模板自带的 JSON-LD；商品结构化数据依赖商品字段完整性（标题/价格/库存/图）；FAQ 用商品常见问答插件（prodfaq）承载。
- **通道策略**：结构化数据优先用 goseo（`addons-goseo/get` → `set` 将 logo_status/sitelinks_search_box/product_review 置 1）；goseo 未开通用 `addons-scripttag/save` 注入 Organization/Product/FAQ JSON-LD（见 [scripttag](../../scripttag.md)）；主题 JS/CSS 仍须走 `file-content-save`（theme rules F.35），scripttag 仅用于第三方/结构化数据代码。
- **面包屑**：专辑/商品/文章页规划 Breadcrumb 结构化数据（模版自带或 scripttag 补充），与站点内互链协同。

### 6. 网站知识库

- 建立知识中心：FAQ、指南、教程、行业文章、使用说明（自定义页面或博客）。
- 至少覆盖：行业介绍、产品选择指南、使用/保养、常见问题。

### 7. 可信度（Trust）

- 关于我们页包含：公司介绍、工厂/资质/认证、真实案例、服务承诺。
- 页脚放服务条款/隐私/发货/退款政策（挂菜单）。
- 商品页含真实评论/评分（商品评论插件）。

### 8. 页面级 GEO

- 每个页面明确：主题、核心问题、目标用户、关键答案、相关实体。
- 页面主题单一、目标明确、信息完整，避免一页多主题。
- **每页主搜索意图**：明确该页主导意图（信息 / 对比 / 选择 / 方案 / 购买），meta 与正文围绕该意图组织；FAQ 页覆盖问句型意图。

### 9. 图片与多媒体

- 商品图 alt 使用含关键词的描述（如“portable power station 300W camping battery”）；图片文件名语义化。
- 专辑/页面图片 alt 与主题关联；不使用纯装饰无描述图。

### 10. 技术层

- 站点地图由**系统自动生成**（禁止调用 `addons-sitemap/generate`），仅用 `addons-sitemap/get-sitemap-info` 校验；异步生成，未就绪时稍后重查。
- 页面可被 AI crawler 抓取：不使用 JS 渲染关键内容；robots 允许；首页/内页链接可达（菜单全链接）。
- **robots.txt 落地**：用 `addons-customfile/create` 创建 `robots.txt`（type=1，允许 AI crawler）；建站完成后 `GET /api/skill/base/reflush-shop-cache` 刷新缓存（见 [customfile](../../customfile.md) / [刷新缓存](../../shop-info/reflush_cache.md)）。

### 11. AI 专用内容入口

- 提供机器友好内容：清晰 H 结构、FAQ、简洁摘要（meta_description 即 AI 摘要来源）。
- 建立内容索引：sitemap + 站点内互链（菜单/面包屑/相关推荐）。
- **内部链接策略**：专辑 ↔ 商品 ↔ 文章互链（专辑页推荐商品、文章链回专辑、商品页链相关 FAQ/指南），锚文本用自然长尾词；每页至少 1 个指向站内其他页面的上下文链接。
- **GEO llms.txt**：遵循 `docs/llms.md`。先读取线上现有全文，增量保留用户内容并强制合并 10 组 identifier + `GEO` + `/capi/geo/*` 记录；当前宿主 AI 宽松核验并通过 `llms-content-policy.js` 后，经 `addons-customfile/create|update` 落地（type=1）。站点域名只用 `get-site-base-url` 的 `data.public_url`，禁止写死；robots.txt Allow `/llms.txt`。

### 12. 持续 GEO 分析

- 建站后检查：AI 是否能从首页/关于页/FAQ 快速回答“网站是什么/卖什么/优势”。
- 形成闭环：分析 → 发现问题 → 优化内容 → 重新检测（每次建站更新时重跑 seo-plan.js）。

## 三、建站阶段落地对照表

| 阶段 | SEO/GEO 动作 | 对应文档/接口 |
|------|-------------|--------------|
| 1 数据整理 | 提取行业关键词 + 长尾词池 | seo-plan.js / keywords.json |
| 2 行业搜索 | 收集行业语义/FAQ/栏目模式 | research.md |
| 3 框架设计 | 每页主题单一、差异化、长尾词分配、SEO 拟稿 | framework.md / seo-plan.json |
| 4 建站执行 | 写 meta 三件套（page/collection）、FAQ、知识中心、sitemap 生成 | execute.md |
| 5 装修 | alt/图片描述、H 结构、信任页（关于/条款/隐私） | decorate.md |
| 校验 | 页面相关性/差异化复查、链接校验、AI 可读性抽查 | execute.md / validate-links.js |
| 验收上线 | 链接/SEO/robots/sitemap/llms.txt/运营就绪复查 + 缓存刷新 + 多语言提示 | acceptance.md / verify-site.js |

## 首页网站SEO插件必做（v4.16）

seo-plan.js只生成默认语言绑定的AI撰写任务（requires_host_ai_draft），不能直接提交。宿主AI依据实际商品、业务和首页内容生成seo_title/seo_description/seo_keywords；缺公司名称仍可用已核实品类/用途，不编品牌或factory/交期。查询addons-siteseo文档，get取data.seo，set提交扁平三字段，不包seo层、不传url；提交前比较当前值，完成后get回读并真实加载首页head核对。插件不可用保留权限缺口，不用其他插件冒充siteseo；继续其他独立任务。构建门禁check-delivery-review同时查默认语言、插件真实三项与AI审核哈希、真实head证据。字段不变则留no-op回读，不重复写。
