# Data Select 类型值格式参考

> 所有 `data_select` / `collection` / `link_list` / `product` 等选择器类型的 schema→值 映射。

## 🚨 铁律

1. **`section_item_type` 的值必须与 section.liquid 的 `{% schema %}` 中该字段的 `type` 定义完全一致，不能凭语义猜测！**
2. **每次装修涉及 collection / product_collection 选择器时，必须查本文档的"常见错误"对照表确认 type 值无误后才保存。**
3. **`product_collection` 和 `product_collection_products` 是两种不同的选择器，不能互换。**
   - `product_collection`（section_item_type:product_collection）→ 选择专辑本身，用于 collection-list 的 block
   - `product_collection_products`（collection）→ 选择专辑并拉取其下商品列表，用于 featured-collection 的 settings
4. **Schema type `collection`（Shopify 兼容简写）→ `section_item_type` 值是 `product_collection_products`**，不要写成 `product_collection`！

---

## 通用值结构

所有选择器类型的值都遵循统一格式：

```json
{
  "section_item_type": "<来自 schema 的 type 定义>",
  "section_item_param": { ... },     // 具体参数，随 type 而异
  "section_item_data": ""            // 固定空字符串
}
```

---

## 类型速查表

| schema type | `section_item_type` 值 | `section_item_param` 结构 | 用途 | 获取数据列表 API |
|------------|------------------------|--------------------------|------|------------------|
| `link_list` | `"menu"` | `{ "id": 1, "editId": "", "title": "...", "handle": "" }` | 导航菜单 | `docs/menu/list.md` |
| `section_item_type:product_collection` | `"product_collection"` | `{ "id": 372, "title": "...", "handle": "..." }` | 专辑（collection） | `docs/collections/collection-list.md` |
| `collection` | `"product_collection_products"` | `{ "id": 373, "title": "...", "handle": "..." }` | 专辑商品列表（featured-collection 等） | `docs/collections/collection-list.md` |
| `section_item_type:product` | `"product"` | `{ "id": "" }` 或 `{ "id": 123 }` | 单个产品 | `docs/products/product-list.md` |
| `section_item_type:blog_collection_articles` | `"blog_collection_articles"` | `{ "id": 125, "title": "..." }` | 博客文章列表 | `docs/blog-collection/blog-collection-list.md` |
| `section_item_type:custom_review` | `"custom_review"` | 见下方 | 商品评论汇总 | `docs/product-review/review-list.md` |

### 🚨 选择器值设置铁律

每个选择器字段的值包含 `section_item_param` 结构（含 `id`、`title`、`handle` 等字段）。获取值的流程：

1. **用户直接指定** → 使用用户提供的 id/title/handle
2. **用户未指定** → 调用对应 API 获取数据列表 → 从列表中**随机选择一个**，提取其 `id`、`title`、`handle` 填入 `section_item_param`
3. **数据列表为空** → `section_item_param.id` 留空字符串 `""`，不可编造 id

---

## 详细示例

### 1. 菜单（link_list）

schema：
```json
{ "type": "link_list", "id": "main_menu", "default": "main-menu" }
```

值：
```json
"main_menu": {
  "section_item_type": "menu",
  "section_item_param": {
    "id": 1,
    "editId": "",
    "title": "Header menu",
    "handle": ""
  },
  "section_item_data": ""
}
```

> ⚠️ `section_item_type` 是 `"menu"`，不是 `"link_list"`！

---

### 2. 专辑（product_collection）

schema：
```json
{ "type": "section_item_type:product_collection", "id": "collection_1" }
```

值：
```json
"collection_1": {
  "section_item_type": "product_collection",
  "section_item_param": {
    "id": 372,
    "title": "53535243",
    "handle": "53535243"
  },
  "section_item_data": ""
}
```

---

### 3. 专辑商品列表（collection → product_collection_products）

schema：
```json
{ "type": "collection", "id": "collection" }
```

值：
```json
"collection": {
  "section_item_type": "product_collection_products",
  "section_item_param": {
    "id": 373,
    "title": "321432",
    "handle": "321432"
  },
  "section_item_data": ""
}
```

> ⚠️ schema type 是 `"collection"`，但 `section_item_type` 值是 `"product_collection_products"`！不要搞混。

---

### 4. 单个产品（product）

schema：
```json
{ "type": "section_item_type:product", "id": "product_1" }
```

值（未选择）：
```json
"product_1": {
  "section_item_type": "product",
  "section_item_param": {
    "id": ""
  },
  "section_item_data": ""
}
```

值（已选择）：
```json
"product_1": {
  "section_item_type": "product",
  "section_item_param": {
    "id": "123"
  },
  "section_item_data": ""
}
```

---

### 5. 博客文章（blog_collection_articles）

schema：
```json
{ "type": "section_item_type:blog_collection_articles", "id": "blog" }
```

值：
```json
"blog": {
  "section_item_type": "blog_collection_articles",
  "section_item_param": {
    "id": 125,
    "title": "waimaoya new2"
  },
  "section_item_data": ""
}
```

---

### 6. 商品评论汇总（custom_review）

schema：
```json
{ "type": "section_item_type:custom_review", "id": "review_data" }
```

#### 6.1 最新评论（review_type: "2"）

```json
"review_data": {
  "section_item_type": "custom_review",
  "section_item_param": {
    "review_type": "2",
    "review_ids": [],
    "review_names": []
  },
  "section_item_data": ""
}
```

#### 6.2 自定义评论（review_type: "1"）

```json
"review_data": {
  "section_item_type": "custom_review",
  "section_item_param": {
    "review_type": "1",
    "review_ids": [420, 398],
    "review_names": [
      "This product exceeded my expectations! Great quality and fast shipping.",
      "This product exceeded my expectations! Great quality and fast shipping."
    ]
  },
  "section_item_data": ""
}
```

> `review_type`: `"1"` = 自定义评论，`"2"` = 最新评论
> `review_ids` 和 `review_names` 一一对应

---

## 专辑绑定推荐命令链（featured-collection 等）

1. **列出可用专辑**（GET 分页拉全量，POST 的 pageSize 不生效只回 20 条）：
   ```bash
   # 逐页拉取直到 total，取全部专辑
   GET /api/skill/product-collection/list?pageNum=<1..N>&pageSize=100
   ```
2. **绑定**：`collection` 字段填 `section_item_param={id, title, handle}`（id 必须来自真实列表，title/handle 一并带上），**`section_item_data` 固定 `""`**（服务端按 id 拉取；填 title/数组 → 渲染空）：
   ```json
   "collection": { "section_item_type": "product_collection_products", "section_item_param": { "id": 373, "title": "321432", "handle": "321432" }, "section_item_data": "" }
   ```
3. **回读验证**：保存后重新 `get-file-content` 读取 home.json，确认 id 未被回退、`section_item_data` 为 `""`。
4. **工具**：`node scripts/theme/fill-data-selects.js <theme_id> --collection-id=<id>`（显式 id 优先；找不到即报错退出，禁止静默回退最高 ID）。

## 常见错误

| schema type | ❌ 错误的 section_item_type | ✅ 正确的 section_item_type |
|------------|---------------------------|---------------------------|
| `link_list` | `"link_list"` | `"menu"` |
| `section_item_type:product_collection` | `"product_collection_products"` | `"product_collection"` |
| `collection` | `"product_collection"` | `"product_collection_products"` |
| `section_item_type:product` | `"product_collection"` | `"product"` |
| `section_item_type:blog_collection_articles` | `"blog"` | `"blog_collection_articles"` |
| `section_item_type:custom_review` | `"review"` | `"custom_review"` |
