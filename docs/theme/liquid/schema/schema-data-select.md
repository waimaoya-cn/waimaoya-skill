# Schema 类型 4 — 业务数据选择器

这些类型用于选择店铺中的实际业务数据（菜单、商品、专辑等）。

> ⚠️ **`section_item_type:blog_collection` 这个 schema type 不存在。**

## link_list — 菜单选择器

```json
{ "type": "link_list", "id": "main_menu", "label": {...}, "default": "main-menu" }
```

`schema type` 用 `link_list`——WaiMaoYa 使用 `link_list`，不用 `section_item_type:menu`。

## section_item_type:product — 单个商品选择器

```json
{ "type": "section_item_type:product", "id": "product_1", "label": {...} }
```

选择单个商品。

## section_item_type:product_collection — 专辑选择器

```json
{ "type": "section_item_type:product_collection", "id": "collection_1", "label": {...} }
```

选择一个专辑，获取该专辑的数据。

## collection — 专辑产品列表（Shopify 兼容）

```json
{ "type": "collection", "id": "collection", "label": {...} }
```

选择一个专辑，获取其中的产品列表。`collection` 为兼容 Shopify 的简写，实际对应的 `section_item_type` 值是 `product_collection_products`。

## section_item_type:custom_page / page — 自定义页面选择器

```json
{ "type": "page", "id": "page", "label": {...} }
```

选择已创建的自定义页面。`page` 为兼容 Shopify 的简写。

## section_item_type:blog_collection_articles — 博客文章列表

```json
{ "type": "section_item_type:blog_collection_articles", "id": "blog", "label": {...} }
```

选择一个博客专辑，获取其文章列表。

## section_item_type:custom_review — 评论选择器

```json
{ "type": "section_item_type:custom_review", "id": "review_data" }
```

选择评论数据。

值有两种类型：
- `review_type: "1"` — 自定义评论（需指定 `review_ids` 和 `review_names`）
- `review_type: "2"` — 最新评论

详细值格式见 [schema-values.md](./schema-values.md) 业务选择器第 6 项。
