# 数据准备

## 目标

读取范围内实体的真实数据，产出统一数据集与画像，并生成商品优化前快照。

## 商品数据（唯一会被优化更新的实体）

1. `product/list` 分页全量拉取（pageSize=100），记录 id/handle/title。
2. `product/info?id=<id>` **并发读取（默认 10，可调）**详情：title、body_html、meta_title、meta_keywords、meta_description、handle、属性、规格变体、tags、品牌、分类。
3. 产出 `temp/geo-workflow/site-data.json`（含 productTotal 真实总数，rules #105 口径）。
3.5 另产出 `temp/geo-workflow/products-array.json`（商品原始数组），供质量门禁 `geo-quality.js --products` 使用（脚本已兼容 site-data.json 对象结构，数组更稳定）。
3.6 **源快照全量门禁**：立即运行 `node scripts/geo/geo-source-coverage-verify.js`，逐页读取当前线上商品 ID，并与 `products-array.json` 的唯一 ID 集合及 `site-data.json.productTotal` 比对。缺失、陈旧、重复或总数不一致任一出现即停止；禁止进入确认、调研或生成阶段。
4. 商品画像：行业/品类分布、字段完整度（标题/描述/meta 缺失统计）、代表样本。
5. **快照**：`geo-backup.js --snapshot --data=<ids.json> --out=temp/geo-workflow/product-backup-<ts>.json`（5 字段 + handle，供回滚）；旧快照保留最新一份即可，可清理。

## 其余实体（只生成 GEO，不更新字段）

- 专辑：`product-collection/list` + info；页面：`page/list` + info；博客专辑：`blog-collection/list` + info；博客文章：`blog-article/list` + info。
- **正文必须读取（v6.16 修正）**：页面 `page/info` 取 `body_html`；博客文章 `blog-article/info` 取 `body_html`（+ `summary_html`）；专辑 `product-collection/info` 取 `body_html`；博客专辑 info 有正文一并记录。正文是实体 GEO 的主要事实来源，仅当 API 返回为空时才按标题+标准结构降级，并在报告标注。
- 记录 id/title/handle/body_html/描述（GEO 生成需要真实内容依据），并入 site-data.json。

## 商品图

- **非必要不读取**；必须理解图才能生成 GEO 时，每商品最多 2 张（AI 视觉成本高、耗时长）。

## 完整生成输入

运行 `geo-gen-input.js`，按 product-knowledge.md 读取完整正文、全部选项/真实变体和结构字段，生成证据包与来源定位；不再截断 600 字符。来源冲突和关键缺失单独列出，不能靠行业知识填值。

## 产出

- `temp/geo-workflow/site-data.json`
- `temp/geo-workflow/product-backup-<ts>.json`
- `temp/geo-workflow/source-coverage-report.json`（必须 `pass=true`）
- 数据缺口清单（哪些商品缺描述/meta/属性）——供调研与 GEO 生成时增强。
