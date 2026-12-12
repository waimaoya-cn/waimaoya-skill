# 商品数据 AI 优化处理（条件性子流程）

## 触发条件

- **默认不处理**：用户未明确要求商品优化 → 跳过本流程，保持商城现有商品数据不变。
- **用户明确要求才执行**（如：商品优化 / 商品 SEO 优化 / AI 重写商品内容 / 优化商品标题 / 优化商品描述 / 提升搜索排名 / 提升 AI 推荐效果）。

## 处理范围

`title`（标题）/ `body_html`（描述）/ `meta_title` / `meta_keywords` / `meta_description` / `handle`（URL）/ **`params_json`（商品属性，按 site-model.product.attributeSchema 生成并回填，供前台展示与 GEO 实体）**。非优化字段（归类/变体/价格/图片/tags 等）保持原值。

## 生成规则

- **标题**：长尾化（产品名称 + 核心属性 + 使用场景 + 用户需求），如 `Elegant Women's Stainless Steel Watch For Daily Fashion And Business`；**不夸大、不虚构、不堆砌关键词**。
- **描述**：结构化（产品介绍 / 核心卖点 / 材质信息 / 使用场景 / 适用人群 / 购买优势 / FAQ），内容真实、信息完整、便于搜索引擎与 AI 理解。
- **Meta Title**：核心产品关键词 + 产品特点 + 购买意图关键词；避免重复与无意义堆砌。
- **Meta Keyword**：核心词 + 产品相关词 + 长尾词 + 用户搜索词（如 `women watch, fashion watch, stainless steel watch, luxury women's watch`）；与商品高度相关。
- **Meta Description**：商品名称 + 主要卖点 + 产品优势 + 用户购买理由；面向用户自然表达，**不生成关键词列表**。
- **Handle**：由优化后标题生成 SEO URL（小写、连字符）；**唯一性检查**——保存前查当前商城 handle 集合，重复则追加 `-8位随机串`，保证 100% 唯一、不覆盖已有商品 URL。

## 属性体系落地

- AI 按 site-model.product.attributeSchema（当前行业属性体系，如服装：Material/Size/Color/Style/Season；工业：Material/Tolerance/Process/Application/Certification——由 AI 动态定义，禁止硬编码）为每个商品生成属性值，写入 `params_json` 并随商品更新回填。
- 目标：前台展示结构化属性、商品详情页利于用户决策、AI 建立商品实体关系（GEO）。

## SEO 策略

- **长尾关键词**：不用低价值热门词（dress/watch/jewelry），用高价值 `产品 + 属性 + 场景 + 购买需求`（如 `women summer casual dress for vacation`、`minimalist stainless steel watch for women`）。
- **搜索意图匹配**：分析用户为何搜索（价格 / 用途 / 材质 / 质量 / 适合场景 / 区别），内容覆盖这些需求。

## GEO 策略

- **商品实体信息**：明确是什么产品 / 适合什么用户 / 解决什么需求 / 有什么特点 / 如何使用。
- **AI 推荐友好内容**：产品特点 / 规格参数 / 应用场景 / 购买指南 / FAQ / 比较说明，帮助 AI 建立商品实体关系并生成推荐结果。

## 批量与并发

- 商品数量大（1000+/10000+）时**分批处理**：默认 `batch=50`、`concurrency=5`、单请求超时 30s（可 `--batch` / `--concurrency` 覆盖）。
- 失败项**重试一次**后记录原因；避免 AI 接口超时与服务器压力过高。

## 完整流程

```
用户提交商品优化需求
  ↓ 读取商城商品数据（product/list）
  ↓ AI 分析商品信息，生成优化内容
  ↓ 写入 temp/site-builder/product-optimizations.json
  ↓ node scripts/builder/apply-product-optimizations.js
      - handle 唯一性校验（冲突追加 -8位随机串）
      - 分批有限并发保存（product/info → product/update）
      - 失败重试一次
  ↓ 输出 product-optimization-report.json
```

## 结果反馈

处理数量 / 成功数量 / 失败数量（含原因）/ 各字段优化统计 / Handle 调整数量。
