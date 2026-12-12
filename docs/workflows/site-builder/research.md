# 阶段 2：行业网站搜索（B2C / B2B）
> 必读（v6.53）：本阶段只需读本节必读段落 + `preflight --stage` 输出的 keypoints；禁止通读无关文档（rules #102）。

## 目标

用阶段 1 的行业关键词，**按采集计划确认的数量 N（10/15/20，默认 15，最低 10）收集强相关跨境独立站商城**，提取可复用的建站素材；`candidate-sites.json` 的 Top N 为 research 主数据源，关键词搜索为补足数量与验证行业语义的补充池（见 [domain-collection](./domain-collection.md)）。

## 搜索策略

1. **长尾 Query 并行搜索**（阶段内并行）：用 keywords.json 的 `searchQueries`（4-8 词，含行业专业词 + 产品属性 + 购买意图 + 用户需求）分组并行搜索；**禁止搜热门/品牌/平台词**（如单搜 watch/dress/jewelry——结果被 Amazon/Temu/大品牌占领，无参考价值）。
2. **结果过滤**：按 keywords.json 的 `excludeSites` 排除 amazon/ebay/wikipedia/youtube/facebook 等平台与百科/社交；优先保留**品牌官网 / 厂家网站 / 行业网站 / 专业商城 / 供应商网站**（特征：含 Products / Collections / About Us / FAQ / Blog / Catalog / Contact）。
3. 数量：**按确认数量 N（10/15/20）执行，最低不低于 10**；不足时从候选池补充或扩展搜索（B2B 侧重 manufacturer/factory，B2C 侧重 brand / store / online store）。

## 提取内容（每站，写入 research-raw.json）

AI 逐站结构化写入 `temp/site-builder/research-raw.json`（供 generate-research-ia.js 归纳）：

```json
{ "sites": [
  { "url": "...", "name": "...", "type": "brand|manufacturer|industry|niche-store|supplier",
    "menus": ["Home","Dresses","Accessories"], "menus_2nd": {"Dresses": ["Maxi","Mini"]},
    "pages": ["About Us","Size Guide","FAQ"], "collections": ["Dresses","Tops",{"name":"Bras & Lingerie","dimension":"category"}],
    "homepage": {"hero": "...", "sections": ["slider","collection-list"]},
    "seo": {"title_pattern": "Category | Brand", "keywords": ["women dress"], "has_schema": true, "has_faq": true, "has_blog": true},
    "geo": {"strengths": ["faq","guides","comparisons","industry-knowledge"]} }
]}
```

- **SEO 采集**：title / meta description / H1-H2 / URL 结构 / 关键词布局 / Schema / FAQ / Blog。
- **商品分析**：分类体系 / 标题结构 / 卖点描述 / 属性展示 / 规格参数 / 图片展示 / 购买流程。
- **GEO 分析**：FAQ 页 / 专业文章 / 选购指南 / 对比内容 / 案例 / 行业知识——归纳“该站为何容易被 AI 推荐”。
- **敏感信息剔除**：邮箱、电话、公司名称、地址等一律去除，不得进入站点数据。
- **collections 维度标注**：`collections` 数组元素支持字符串或 `{name, dimension}`（dimension 由 AI 按行业判断：如 material/strength/application/category/style 等），供 generate-research-ia.js 聚合行业专辑维度。

## 案例采集增强（用户规则 v4.9）

用户提供了 1 个或多个目标网址（或希望采集行业案例）时，在常规搜索之外执行**案例采集**，产出行业案例库供 framework 参考：

1. **域名扩展**：用户只给 1-2 个种子域名 → Agent 用 web search 按种子站品牌/行业/商业模式特征搜索相似站，补充至约 10 个；候选清单写 `temp/site-builder/cases/candidate-sites.json`（`source: seed|expanded` + 一行相关性说明）。
2. **案例采集**：`node scripts/builder/collect-site-images.js --sites="<扩展后站点列表>" --cases`（完整规范见 [case-collection](./case-collection.md)）；**不采集商品页/分类页**；输出每站 `site-case.json` + `analysis-src.json`，汇总 `temp/site-builder/cases/case-library.json`。
3. **AI 结构化解读**：Agent 按 analysis-src.json 逐站补齐 site-case.json 分析字段（industry/positioning/designStyle/coreFeatures/pageStructure/reusableSections/waimaoyaFit/recommendedPageStructure），汇总 case-library.json 的行业设计模式（配色/布局/模块频次）。
4. **衔接**：case-library 偏视觉/结构/模块参考，research-ia 偏 SEO/专辑/页面；framework 阶段两者并用（菜单/专辑/页面以 research-ia 为准，模板结构与配色参考 case-library）。
## 归纳输出

```bash
node scripts/builder/generate-research-ia.js
# 读取 research-raw.json → 输出 temp/site-builder/research-ia.json
#   menuTree（行业类目树）/ collectionDims（专辑维度）/ pageTypes（行业页面）
#   contentTopics（内容机会）/ seoPatterns（关键词布局+GEO 优势）/ sourceConfidence
```

research-ia.json 直接供阶段 3 使用：菜单映射、专辑维度校验、页面清单、SEO 长尾落点（seo-plan.js --research）。若搜索失败或不足确认数量 N：降级为行业知识生成，`sourceConfidence` 标注 low/medium。

> 用于阶段 3 的框架设计与页面文案生成。若搜索失败或不足确认数量 N：**降级**为按已有站点素材 + 行业知识生成，并在方案预览中标注“搜索来源不足”。
