# 模版装修 — 可装修页面类型列表

`GET /api/skill/theme-liquid/get-page-type-select`

获取 DIY 主题装修中可编辑的页面类型列表。返回数据按系统分区组织，每项包含页面 `code`、显示名称、预览 URL，以及可选的自定义布局子列表（`childs`）。

## 请求参数 (Query)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `theme_identity` | string | 是 | 主题标识，如 `new_default_theme` |
| `theme_id` | string | 是 | 主题 ID |

## 请求示例

```bash
node scripts/proxy/api-call.js GET "/api/skill/theme-liquid/get-page-type-select?theme_identity=new_default_theme&theme_id=832"
```

## 响应

### 成功 (code=200)

`data` 为**二维数组**，外层为分组，内层为页面项：

```json
{
  "code": 200,
  "data": [
    [
      { "code": "home", "text": "首页", "url": "https://..." },
      {
        "code": "product", "text": "商品详情页", "url": "...",
        "childs": ["product", "product.custom-layout-1", "product.grid-1-column"]
      },
      {
        "code": "collection", "text": "商品专辑页", "url": "...",
        "childs": ["collection", "collection.filter-left-sidebar", "collection.grid-2-columns"]
      },
      { "code": "list-collections", "text": "专辑列表页", "url": "..." }
    ],
    [
      { "code": "cart", "text": "购物车", "url": "..." },
      { "code": "checkout", "text": "订单结账页", "url": "..." }
    ],
    [
      { "code": "page", "text": "自定义页", "childs": ["page", "page.about-us", "page.faqs"] },
      { "code": "blog_collection", "text": "博客专辑", "childs": ["blog_collection", "blog_collection.grid"] },
      { "code": "blog_article", "text": "博客文章", "childs": ["blog_article", "blog_article.left-menu"] },
      { "code": "contacts", "text": "Contact" }
    ],
    [
      { "code": "search", "text": "搜索页面" },
      { "code": "not_found", "text": "404页" }
    ]
  ],
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `data` | Array[Array] | 页面类型分组列表，外层每项为一个分组 |
| `code` | string | 页面类型编码，用作 `page_type` 参数 |
| `text` | string | 页面类型显示名称 |
| `url` | string | 页面预览链接 |
| `childs` | string[] | 可选，该页面的自定义布局模板列表。第一个元素为默认布局（等于 `code`），后续为 `code.模板名` 格式 |

## 页面分组概览

### 第一组：主要页面

| code | 名称 | 有自定义布局 |
|------|------|:---:|
| `home` | 首页 | |
| `product` | 商品详情页 | ✓ |
| `collection` | 商品专辑页 | ✓ |
| `list-collections` | 专辑列表页 | |

### 第二组：购物流程

| code | 名称 | 有自定义布局 |
|------|------|:---:|
| `cart` | 购物车 | |
| `checkout` | 订单结账页 | |

### 第三组：内容页面

| code | 名称 | 有自定义布局 |
|------|------|:---:|
| `page` | 自定义页 | ✓ |
| `blog_collection` | 博客专辑 | ✓ |
| `blog_article` | 博客文章 | ✓ |
| `contacts` | Contact | |

### 第四组：其他页面

| code | 名称 | 有自定义布局 |
|------|------|:---:|
| `search` | 搜索页面 | |
| `not_found` | 404页 | |

## 注意事项

1. `code` 即为 [get-add-sections](./get-add-sections.md) 的 `page_type` 参数值
2. `childs` 第一项始终等于 `code`，表示默认布局。后续项为可选子模板，格式 `页面类型.模板名`
3. `childs` 对应 `templates/` 目录下的 `.json` 文件（如 `product.grid-1-column.json`）
4. 分组与 DIY 编辑器中的区域选择对应
