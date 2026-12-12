# 其余实体 GEO 批量生成

> 商品专辑、自定义页面、博客专辑、博客文章：**只生成 GEO 数据，不更新标题/描述/meta/handle**。

## 生成

- AI 依据实体真实数据（专辑商品集合/**页面 body_html**/**文章 body_html**/专辑 body_html）+ 类别知识库（若适用）生成 GEO，**强制英文**；正文为主要事实来源，缺正文才按标题+标准结构降级并标注，产出 `temp/geo-workflow/entity-geo-tasks.json`：
  `[{ entity:"collection"|"page"|"blog-collection"|"article", <实体ID字段>, language_code:"en", ...GEO 字段 }]`
- 字段规范：
  - [collection.md](./fields/collection.md)（API：[GEO-商品专辑-保存](../../geo/product-collection-save.md)）
  - [page.md](./fields/page.md)（API：[GEO-自定义页面-保存](../../geo/page-save.md)）
  - [blog-collection.md](./fields/blog-collection.md)（API：[GEO-博客专辑-保存](../../geo/blog-collection-save.md)）
  - [blog-article.md](./fields/blog-article.md)（API：[GEO-博客文章-保存](../../geo/blog-article-save.md)）
- 保存：`node scripts/geo/geo-save-batch.js --data=temp/geo-workflow/entity-geo-tasks.json [--concurrency=5]`（增量跳过默认开启）。

## 约束

- 只调 geo/*-save；**不得调用任何商品/页面/博客的 update 接口**。
- 事实字段只读实体真实数据；允许保守推理、禁止颠倒黑白；`source_content_hash` ≤63；字段选填。
- 与商品流程异组并行（任务 DAG 中 entity-geo-write 仅依赖 research）。
- **Trust Layer**：页面 GEO 的 `entities` 增 Organization/Brand（name/type/location 来自正文）、`key_facts` 增结构化信任事实（factory-direct、质检、保修、物流、退换）；博客文章 `entities` 增 author（用真实 author 字段，如 `<店名> Team`，不虚构个人专家）；专辑 `commercial_info` 可写保修/工厂直营（有页面依据时）。全部基于 trust-data.json，无源不写。
- 实体任务可携带 `category`（可归类时），参与知识库类目一致性检查；不适用可不填。

## 硬编码禁令（v7.24 硬性）

- 专辑 / 页面 / 博客专辑 / 博客文章 GEO **必须由 AI 基于实体自身数据生成**（正文/标题/真实作者/商品集合）；禁止内置任何品牌、品类、商品词、实体 ID 或固定类目路径。
- 类型 / 主题 / 类目路径 / 实体 / 关键词一律由正文与真实数据推导；品牌实体仅在正文可确认时填写；作者实体必须与真实 author 字段一致（不虚构个人专家）。
- 历史 JS 生成器（gen-entity-v2.js 等）已标注废弃并去除硬编码，仅作存量修复参考，禁止用于新生成。
